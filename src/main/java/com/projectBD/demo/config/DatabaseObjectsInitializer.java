package com.projectBD.demo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

@Component
public class DatabaseObjectsInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseObjectsInitializer.class);
    private final DataSource dataSource;

    public DatabaseObjectsInitializer(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement()) {
            statement.executeUpdate("ALTER TABLE FICHAS_TEMPLATE MODIFY ficha_arquivo MEDIUMBLOB NOT NULL");
            statement.executeUpdate("ALTER TABLE SISTEMA_PERSONAGEM MODIFY ficha_arquivo MEDIUMBLOB NULL");
            statement.executeUpdate("ALTER TABLE SISTEMA_NPC MODIFY ficha_arquivo MEDIUMBLOB NULL");
            statement.executeUpdate("ALTER TABLE SISTEMA_MONSTRO MODIFY ficha_arquivo MEDIUMBLOB NULL");
            statement.executeUpdate("ALTER TABLE SISTEMA_ITEM MODIFY ficha_arquivo MEDIUMBLOB NULL");

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_resumo_campanha AS
                    SELECT c.id_campanha,
                           c.nome,
                           c.status,
                           u.nome AS nome_mestre,
                           s.nome AS nome_sistema,
                           (SELECT COUNT(*) FROM SESSAO se
                             WHERE se.id_campanha = c.id_campanha) AS total_sessoes,
                           (SELECT COUNT(DISTINCT ps.id_personagem)
                              FROM PERSONAGEM_SESSAO ps
                             WHERE ps.id_campanha = c.id_campanha) AS total_personagens,
                           (SELECT COUNT(*) FROM CAMPANHA_NPC cn
                             WHERE cn.id_campanha = c.id_campanha) AS total_npcs,
                           (SELECT COUNT(*) FROM CAMPANHA_CENARIO cc
                             WHERE cc.id_campanha = c.id_campanha) AS total_cenarios,
                           (SELECT MAX(se.data_hora) FROM SESSAO se
                             WHERE se.id_campanha = c.id_campanha) AS ultima_sessao
                      FROM CAMPANHA c
                      JOIN USUARIO u ON u.id_usuario = c.id_mestre
                      JOIN SISTEMA s ON s.id_sistema = c.id_sistema
                    """);

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_inventario_personagem AS
                    SELECT p.id_usuario,
                           p.id_personagem,
                           p.nome,
                           p.status,
                           COUNT(pit.id_item) AS tipos_de_item,
                           COALESCE(SUM(pit.quantidade), 0) AS total_itens
                      FROM PERSONAGEM p
                      LEFT JOIN PERSONAGEM_ITEM pit ON pit.id_personagem = p.id_personagem
                     GROUP BY p.id_usuario, p.id_personagem, p.nome, p.status
                    """);

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_itens_ranking AS
                    SELECT i.id_item,
                           i.nome,
                           COUNT(pit.id_personagem) AS personagens,
                           SUM(pit.quantidade) AS quantidade_total
                      FROM ITEM i
                      JOIN PERSONAGEM_ITEM pit ON pit.id_item = i.id_item
                     GROUP BY i.id_item, i.nome
                    """);

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_personagens_assiduos AS
                    SELECT ps.id_campanha,
                           p.id_personagem,
                           p.nome
                      FROM PERSONAGEM p
                      JOIN PERSONAGEM_SESSAO ps ON ps.id_personagem = p.id_personagem
                      JOIN (
                            SELECT id_campanha, COUNT(*) AS total_sessoes
                              FROM SESSAO
                             GROUP BY id_campanha
                      ) sessoes ON sessoes.id_campanha = ps.id_campanha
                     GROUP BY ps.id_campanha, sessoes.total_sessoes, p.id_personagem, p.nome
                    HAVING COUNT(DISTINCT ps.numero_sessao) = sessoes.total_sessoes
                    """);

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_campanhas_paradas AS
                    SELECT c.id_campanha,
                           c.nome,
                           MAX(s.data_hora) AS ultima_sessao
                      FROM CAMPANHA c
                      LEFT JOIN SESSAO s ON s.id_campanha = c.id_campanha
                     WHERE c.status = 'ATIVA'
                     GROUP BY c.id_campanha, c.nome
                    """);

            statement.executeUpdate("""
                    CREATE OR REPLACE VIEW v_mestres_e_jogadores AS
                    SELECT u.id_usuario,
                           u.nome,
                           (SELECT COUNT(*)
                              FROM CAMPANHA c
                             WHERE c.id_mestre = u.id_usuario) AS campanhas_como_mestre,
                           (SELECT COUNT(*)
                              FROM PERSONAGEM p
                             WHERE p.id_usuario = u.id_usuario) AS personagens
                      FROM USUARIO u
                     WHERE EXISTS (
                            SELECT 1
                              FROM CAMPANHA c
                             WHERE c.id_mestre = u.id_usuario
                      )
                       AND EXISTS (
                            SELECT 1
                              FROM PERSONAGEM p
                             WHERE p.id_usuario = u.id_usuario
                      )
                    """);

            if (!procedureExiste(connection, "sp_encerrar_campanha")) {
                statement.executeUpdate("""
                    CREATE PROCEDURE sp_encerrar_campanha(
                        IN p_id_campanha INT,
                        OUT p_sessoes_encerradas INT
                    )
                    BEGIN
                        DECLARE v_status VARCHAR(10);

                        DECLARE EXIT HANDLER FOR SQLEXCEPTION
                        BEGIN
                            ROLLBACK;
                            RESIGNAL;
                        END;

                        START TRANSACTION;
                        SELECT status INTO v_status
                          FROM CAMPANHA
                         WHERE id_campanha = p_id_campanha
                           FOR UPDATE;

                        IF v_status IS NULL THEN
                            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Campanha nao encontrada';
                        END IF;
                        IF v_status = 'INATIVA' THEN
                            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Campanha ja esta encerrada';
                        END IF;

                        UPDATE SESSAO
                           SET finished_at = NOW()
                         WHERE id_campanha = p_id_campanha
                           AND finished_at IS NULL;
                        SET p_sessoes_encerradas = ROW_COUNT();

                        UPDATE CAMPANHA
                           SET status = 'INATIVA', finished_at = NOW()
                         WHERE id_campanha = p_id_campanha;
                        COMMIT;
                    END
                    """);
            }

            if (!procedureExiste(connection, "sp_renumerar_sessoes")) {
                statement.executeUpdate("""
                    CREATE PROCEDURE sp_renumerar_sessoes(
                        IN p_id_campanha INT,
                        OUT p_total INT
                    )
                    BEGIN
                        DECLARE v_numero_atual INT;
                        DECLARE v_novo_numero INT DEFAULT 0;
                        DECLARE v_achou INT DEFAULT NULL;
                        DECLARE v_fim INT DEFAULT 0;

                        DECLARE cur_sessoes CURSOR FOR
                            SELECT numero_sessao
                              FROM tmp_ordem_sessoes
                             ORDER BY numero_sessao;
                        DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_fim = 1;
                        DECLARE EXIT HANDLER FOR SQLEXCEPTION
                        BEGIN
                            ROLLBACK;
                            DROP TEMPORARY TABLE IF EXISTS tmp_ordem_sessoes;
                            RESIGNAL;
                        END;

                        START TRANSACTION;
                        SELECT id_campanha INTO v_achou
                          FROM CAMPANHA
                         WHERE id_campanha = p_id_campanha
                           FOR UPDATE;

                        IF v_achou IS NULL THEN
                            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Campanha nao encontrada';
                        END IF;

                        DROP TEMPORARY TABLE IF EXISTS tmp_ordem_sessoes;
                        CREATE TEMPORARY TABLE tmp_ordem_sessoes AS
                            SELECT numero_sessao
                              FROM SESSAO
                             WHERE id_campanha = p_id_campanha;

                        OPEN cur_sessoes;
                        leitura: LOOP
                            FETCH cur_sessoes INTO v_numero_atual;
                            IF v_fim = 1 THEN
                                LEAVE leitura;
                            END IF;

                            SET v_novo_numero = v_novo_numero + 1;
                            IF v_numero_atual <> v_novo_numero THEN
                                UPDATE SESSAO
                                   SET numero_sessao = v_novo_numero
                                 WHERE id_campanha = p_id_campanha
                                   AND numero_sessao = v_numero_atual;
                            END IF;
                        END LOOP leitura;
                        CLOSE cur_sessoes;

                        COMMIT;
                        DROP TEMPORARY TABLE IF EXISTS tmp_ordem_sessoes;
                        SET p_total = v_novo_numero;
                    END
                    """);
            }
        }
        log.info("Objetos de banco e colunas de arquivos verificados");
    }

    private boolean procedureExiste(Connection connection, String nome) throws Exception {
        try (PreparedStatement statement = connection.prepareStatement("""
                SELECT 1
                  FROM information_schema.ROUTINES
                 WHERE ROUTINE_SCHEMA = DATABASE()
                   AND ROUTINE_TYPE = 'PROCEDURE'
                   AND ROUTINE_NAME = ?
                """)) {
            statement.setString(1, nome);
            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }
        }
    }
}

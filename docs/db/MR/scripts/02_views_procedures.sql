USE gerenciamento_rpg;

-- -----------------------------------------------------
-- View: resumo de cada campanha (mestre, sistema e totais)
-- -----------------------------------------------------
DROP VIEW IF EXISTS v_resumo_campanha;

CREATE VIEW v_resumo_campanha AS
SELECT c.id_campanha,
       c.nome,
       c.status,
       u.nome AS nome_mestre,
       s.nome AS nome_sistema,
       (SELECT COUNT(*)
          FROM SESSAO se
         WHERE se.id_campanha = c.id_campanha) AS total_sessoes,
       (SELECT COUNT(DISTINCT ps.id_personagem)
          FROM PERSONAGEM_SESSAO ps
         WHERE ps.id_campanha = c.id_campanha) AS total_personagens,
       (SELECT COUNT(*)
          FROM CAMPANHA_NPC cn
         WHERE cn.id_campanha = c.id_campanha) AS total_npcs,
       (SELECT COUNT(*)
          FROM CAMPANHA_CENARIO cc
         WHERE cc.id_campanha = c.id_campanha) AS total_cenarios,
       (SELECT MAX(se.data_hora)
          FROM SESSAO se
         WHERE se.id_campanha = c.id_campanha) AS ultima_sessao
  FROM CAMPANHA c
  JOIN USUARIO u ON u.id_usuario = c.id_mestre
  JOIN SISTEMA s ON s.id_sistema = c.id_sistema;

CREATE OR REPLACE VIEW v_inventario_personagem AS
SELECT p.id_usuario, p.id_personagem, p.nome, p.status,
       COUNT(pit.id_item) AS tipos_de_item,
       COALESCE(SUM(pit.quantidade), 0) AS total_itens
  FROM PERSONAGEM p
  LEFT JOIN PERSONAGEM_ITEM pit ON pit.id_personagem = p.id_personagem
 GROUP BY p.id_usuario, p.id_personagem, p.nome, p.status;

CREATE OR REPLACE VIEW v_itens_ranking AS
SELECT i.id_item, i.nome,
       COUNT(pit.id_personagem) AS personagens,
       SUM(pit.quantidade) AS quantidade_total
  FROM ITEM i
  JOIN PERSONAGEM_ITEM pit ON pit.id_item = i.id_item
 GROUP BY i.id_item, i.nome;

CREATE OR REPLACE VIEW v_personagens_assiduos AS
SELECT ps.id_campanha, p.id_personagem, p.nome
  FROM PERSONAGEM p
  JOIN PERSONAGEM_SESSAO ps ON ps.id_personagem = p.id_personagem
  JOIN (
        SELECT id_campanha, COUNT(*) AS total_sessoes
          FROM SESSAO
         GROUP BY id_campanha
  ) sessoes ON sessoes.id_campanha = ps.id_campanha
 GROUP BY ps.id_campanha, sessoes.total_sessoes, p.id_personagem, p.nome
HAVING COUNT(DISTINCT ps.numero_sessao) = sessoes.total_sessoes;

CREATE OR REPLACE VIEW v_campanhas_paradas AS
SELECT c.id_campanha, c.nome, MAX(s.data_hora) AS ultima_sessao
  FROM CAMPANHA c
  LEFT JOIN SESSAO s ON s.id_campanha = c.id_campanha
 WHERE c.status = 'ATIVA'
 GROUP BY c.id_campanha, c.nome;

CREATE OR REPLACE VIEW v_mestres_e_jogadores AS
SELECT u.id_usuario, u.nome,
       (SELECT COUNT(*) FROM CAMPANHA c
         WHERE c.id_mestre = u.id_usuario) AS campanhas_como_mestre,
       (SELECT COUNT(*) FROM PERSONAGEM p
         WHERE p.id_usuario = u.id_usuario) AS personagens
  FROM USUARIO u
 WHERE EXISTS (SELECT 1 FROM CAMPANHA c WHERE c.id_mestre = u.id_usuario)
   AND EXISTS (SELECT 1 FROM PERSONAGEM p WHERE p.id_usuario = u.id_usuario);

DROP PROCEDURE IF EXISTS sp_encerrar_campanha;
DROP PROCEDURE IF EXISTS sp_renumerar_sessoes;

DELIMITER $$

-- -----------------------------------------------------
-- Procedure: encerra a campanha e todas as suas sessoes em aberto.
-- Tudo ou nada: qualquer erro desfaz as alteracoes (ROLLBACK).
-- O trigger CAMPANHA_BEFORE_UPDATE preenche CAMPANHA.finished_at.
-- -----------------------------------------------------
CREATE PROCEDURE sp_encerrar_campanha(
    IN  p_id_campanha        INT,
    OUT p_sessoes_encerradas INT
)
BEGIN
    DECLARE v_status VARCHAR(10) DEFAULT NULL;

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
       SET status = 'INATIVA'
     WHERE id_campanha = p_id_campanha;

    COMMIT;
END$$

-- -----------------------------------------------------
-- Procedure com CURSOR: depois de apagar sessoes sobram "buracos" na
-- numeracao (1, 3, 4). Percorre as sessoes em ordem e renumera 1..N.
--
-- O cursor le uma copia (tabela temporaria) das sessoes: o MySQL declara
-- cursores como "asensitive", entao ler a propria SESSAO enquanto ela e
-- alterada no laco teria comportamento indefinido.
-- Como a numeracao so diminui e o laco e crescente, o novo numero e sempre
-- livre; PERSONAGEM_SESSAO acompanha via ON UPDATE CASCADE.
-- -----------------------------------------------------
CREATE PROCEDURE sp_renumerar_sessoes(
    IN  p_id_campanha INT,
    OUT p_total       INT
)
BEGIN
    DECLARE v_numero_atual INT;
    DECLARE v_novo_numero  INT DEFAULT 0;
    DECLARE v_achou        INT DEFAULT NULL;
    DECLARE v_fim          INT DEFAULT 0;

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

    -- Trava a campanha: inserir sessao (FK) espera este commit.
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

    SET v_fim = 0;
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
END$$

DELIMITER ;

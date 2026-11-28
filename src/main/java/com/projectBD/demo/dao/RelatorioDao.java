package com.projectBD.demo.dao;

import com.projectBD.demo.dto.Relatorios.CampanhaParada;
import com.projectBD.demo.dto.Relatorios.InventarioPersonagem;
import com.projectBD.demo.dto.Relatorios.ItemRanking;
import com.projectBD.demo.dto.Relatorios.MestreEJogador;
import com.projectBD.demo.dto.Relatorios.PersonagemAssiduo;
import com.projectBD.demo.dto.Relatorios.ResumoCampanha;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import javax.sql.DataSource;

/** Consultas de leitura que combinam varias tabelas (nao sao CRUD de uma entidade). */
@Repository
public class RelatorioDao {

    // Usa a view v_resumo_campanha (02_views_procedures.sql).
    private static final String RESUMO_CAMPANHAS = """
            SELECT id_campanha, nome, status, nome_mestre, nome_sistema, total_sessoes,
                   total_personagens, total_npcs, total_cenarios, ultima_sessao
              FROM v_resumo_campanha
             ORDER BY id_campanha
            """;

    // LEFT JOIN + GROUP BY: personagens sem item tambem aparecem (com 0).
    private static final String INVENTARIO_DO_USUARIO = """
            SELECT p.id_personagem, p.nome, p.status,
                   COUNT(pit.id_item) AS tipos_de_item,
                   COALESCE(SUM(pit.quantidade), 0) AS total_itens
              FROM PERSONAGEM p
              LEFT JOIN PERSONAGEM_ITEM pit ON pit.id_personagem = p.id_personagem
             WHERE p.id_usuario = :idUsuario
             GROUP BY p.id_personagem, p.nome, p.status
             ORDER BY total_itens DESC, p.nome
            """;

    private static final String ITENS_MAIS_POSSUIDOS = """
            SELECT i.id_item, i.nome,
                   COUNT(pit.id_personagem) AS personagens,
                   SUM(pit.quantidade) AS quantidade_total
              FROM ITEM i
              JOIN PERSONAGEM_ITEM pit ON pit.id_item = i.id_item
             GROUP BY i.id_item, i.nome
             ORDER BY quantidade_total DESC, i.nome
             LIMIT :limite
            """;

    // Divisao relacional: personagens para os quais NAO existe sessao da campanha em que faltaram.
    // O primeiro EXISTS evita listar todo mundo quando a campanha ainda nao tem sessoes.
    private static final String PERSONAGENS_EM_TODAS_AS_SESSOES = """
            SELECT p.id_personagem, p.nome
              FROM PERSONAGEM p
             WHERE EXISTS (SELECT 1
                             FROM SESSAO s0
                            WHERE s0.id_campanha = :idCampanha)
               AND NOT EXISTS (SELECT 1
                                 FROM SESSAO s
                                WHERE s.id_campanha = :idCampanha
                                  AND NOT EXISTS (SELECT 1
                                                    FROM PERSONAGEM_SESSAO ps
                                                   WHERE ps.id_personagem = p.id_personagem
                                                     AND ps.id_campanha = s.id_campanha
                                                     AND ps.numero_sessao = s.numero_sessao))
             ORDER BY p.nome
            """;

    // Campanhas ativas sem nenhuma sessao ou cuja ultima sessao e anterior a :corte.
    private static final String CAMPANHAS_PARADAS = """
            SELECT c.id_campanha, c.nome, MAX(s.data_hora) AS ultima_sessao
              FROM CAMPANHA c
              LEFT JOIN SESSAO s ON s.id_campanha = c.id_campanha
             WHERE c.status = 'ATIVA'
             GROUP BY c.id_campanha, c.nome
            HAVING MAX(s.data_hora) IS NULL OR MAX(s.data_hora) < :corte
             ORDER BY ultima_sessao, c.nome
            """;

    // Usuarios que sao mestres de alguma campanha E donos de algum personagem.
    private static final String MESTRES_E_JOGADORES = """
            SELECT u.id_usuario, u.nome,
                   (SELECT COUNT(*)
                      FROM CAMPANHA c
                     WHERE c.id_mestre = u.id_usuario) AS campanhas_como_mestre,
                   (SELECT COUNT(*)
                      FROM PERSONAGEM p
                     WHERE p.id_usuario = u.id_usuario) AS personagens
              FROM USUARIO u
             WHERE EXISTS (SELECT 1 FROM CAMPANHA c WHERE c.id_mestre = u.id_usuario)
               AND EXISTS (SELECT 1 FROM PERSONAGEM p WHERE p.id_usuario = u.id_usuario)
             ORDER BY u.nome
            """;

    @FunctionalInterface
    private interface Mapeador<T> {
        T mapear(ResultSet rs) throws SQLException;
    }

    @Autowired
    private DataSource dataSource;

    public List<ResumoCampanha> resumoDasCampanhas() {
        return consultar(RESUMO_CAMPANHAS, "resumo das campanhas", RelatorioDao::mapearResumo);
    }

    public List<InventarioPersonagem> inventarioDoUsuario(Long idUsuario) {
        Objects.requireNonNull(idUsuario, "idUsuario");
        return consultar(INVENTARIO_DO_USUARIO, "inventario do usuario " + idUsuario,
                RelatorioDao::mapearInventario, "idUsuario", idUsuario);
    }

    public List<ItemRanking> itensMaisPossuidos(int limite) {
        return consultar(ITENS_MAIS_POSSUIDOS, "ranking de itens",
                RelatorioDao::mapearItemRanking, "limite", limite);
    }

    public List<PersonagemAssiduo> personagensEmTodasAsSessoes(Long idCampanha) {
        Objects.requireNonNull(idCampanha, "idCampanha");
        return consultar(PERSONAGENS_EM_TODAS_AS_SESSOES, "personagens assiduos da campanha " + idCampanha,
                rs -> new PersonagemAssiduo(rs.getLong("id_personagem"), rs.getString("nome")),
                "idCampanha", idCampanha);
    }

    public List<CampanhaParada> campanhasParadas(LocalDateTime corte) {
        Objects.requireNonNull(corte, "corte");
        return consultar(CAMPANHAS_PARADAS, "campanhas paradas",
                rs -> new CampanhaParada(rs.getLong("id_campanha"), rs.getString("nome"),
                        rs.getObject("ultima_sessao", LocalDateTime.class)),
                "corte", corte);
    }

    public List<MestreEJogador> mestresEJogadores() {
        return consultar(MESTRES_E_JOGADORES, "usuarios mestres e jogadores",
                rs -> new MestreEJogador(rs.getLong("id_usuario"), rs.getString("nome"),
                        rs.getLong("campanhas_como_mestre"), rs.getLong("personagens")));
    }

    /** parametros: pares nome, valor (ex.: "idUsuario", 3L). */
    private <T> List<T> consultar(String sql, String descricao, Mapeador<T> mapeador, Object... parametros) {
        try (Connection conn = dataSource.getConnection();
             NamedPreparedStatement ps = NamedPreparedStatement.prepare(conn, sql)) {

            for (int i = 0; i < parametros.length; i += 2) {
                ps.setParam((String) parametros[i], parametros[i + 1]);
            }
            try (ResultSet rs = ps.executeQuery()) {
                List<T> resultado = new ArrayList<>();
                while (rs.next()) {
                    resultado.add(mapeador.mapear(rs));
                }
                return resultado;
            }
        } catch (SQLException e) {
            throw new DaoException("Erro ao consultar " + descricao, e);
        }
    }

    private static ResumoCampanha mapearResumo(ResultSet rs) throws SQLException {
        return new ResumoCampanha(
                rs.getLong("id_campanha"),
                rs.getString("nome"),
                rs.getString("status"),
                rs.getString("nome_mestre"),
                rs.getString("nome_sistema"),
                rs.getLong("total_sessoes"),
                rs.getLong("total_personagens"),
                rs.getLong("total_npcs"),
                rs.getLong("total_cenarios"),
                rs.getObject("ultima_sessao", LocalDateTime.class));
    }

    private static InventarioPersonagem mapearInventario(ResultSet rs) throws SQLException {
        return new InventarioPersonagem(
                rs.getLong("id_personagem"),
                rs.getString("nome"),
                rs.getString("status"),
                rs.getLong("tipos_de_item"),
                rs.getLong("total_itens"));
    }

    private static ItemRanking mapearItemRanking(ResultSet rs) throws SQLException {
        return new ItemRanking(
                rs.getLong("id_item"),
                rs.getString("nome"),
                rs.getLong("personagens"),
                rs.getLong("quantidade_total"));
    }
}

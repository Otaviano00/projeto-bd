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

    private static final String INVENTARIO_DO_USUARIO = """
            SELECT id_personagem, nome, status, tipos_de_item, total_itens
              FROM v_inventario_personagem
             WHERE id_usuario = :idUsuario
             ORDER BY total_itens DESC, nome
            """;

    private static final String ITENS_MAIS_POSSUIDOS = """
            SELECT id_item, nome, personagens, quantidade_total
              FROM v_itens_ranking
             ORDER BY quantidade_total DESC, nome
             LIMIT :limite
            """;

    private static final String PERSONAGENS_EM_TODAS_AS_SESSOES = """
            SELECT id_personagem, nome
              FROM v_personagens_assiduos
             WHERE id_campanha = :idCampanha
             ORDER BY nome
            """;

    private static final String CAMPANHAS_PARADAS = """
            SELECT id_campanha, nome, ultima_sessao
              FROM v_campanhas_paradas
             WHERE ultima_sessao IS NULL OR ultima_sessao < :corte
             ORDER BY ultima_sessao, nome
            """;

    private static final String MESTRES_E_JOGADORES = """
            SELECT id_usuario, nome, campanhas_como_mestre, personagens
              FROM v_mestres_e_jogadores
             ORDER BY nome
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

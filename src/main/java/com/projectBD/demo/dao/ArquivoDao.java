package com.projectBD.demo.dao;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Objects;
import java.util.Optional;
import javax.sql.DataSource;

/**
 * Leitura e gravacao das colunas binarias (imagens e fichas), separadas do
 * restante do registro para que listagens e JSON nao carreguem os arquivos.
 *
 * Os nomes de tabela/coluna vem exclusivamente do enum {@link Alvo} (nunca da
 * requisicao), entao a montagem do SQL abaixo nao e vulneravel a injection.
 */
@Repository
public class ArquivoDao {

    public enum Alvo {
        PERSONAGEM_IMAGEM("PERSONAGEM", "imagem", true, "id_personagem"),
        NPC_IMAGEM("NPC", "imagem", true, "id_npc"),
        MONSTRO_IMAGEM("MONSTRO", "imagem", true, "id_monstro"),
        CENARIO_IMAGEM("CENARIO", "imagem", true, "id_cenario"),
        ITEM_IMAGEM("ITEM", "imagem", true, "id_item"),

        // Ficha de uma entidade em um sistema de regras (tabelas SISTEMA_*): chaves = (entidade, sistema)
        PERSONAGEM_FICHA("SISTEMA_PERSONAGEM", "ficha_arquivo", true, "id_personagem", "id_sistema"),
        NPC_FICHA("SISTEMA_NPC", "ficha_arquivo", true, "id_npc", "id_sistema"),
        MONSTRO_FICHA("SISTEMA_MONSTRO", "ficha_arquivo", true, "id_monstro", "id_sistema"),
        ITEM_FICHA("SISTEMA_ITEM", "ficha_arquivo", true, "id_item", "id_sistema"),

        // Template de ficha de um sistema: chaves = (sistema, numero) e a coluna e NOT NULL
        FICHA_TEMPLATE("FICHAS_TEMPLATE", "ficha_arquivo", false, "id_sistema", "numero_ficha");

        private final String tabela;
        private final String coluna;
        private final boolean anulavel;
        private final String[] colunasChave;

        Alvo(String tabela, String coluna, boolean anulavel, String... colunasChave) {
            this.tabela = tabela;
            this.coluna = coluna;
            this.anulavel = anulavel;
            this.colunasChave = colunasChave;
        }
    }

    @Autowired
    private DataSource dataSource;

    /** Vazio se o registro nao existe ou se a coluna esta NULL. */
    public Optional<byte[]> ler(Alvo alvo, Long... chaves) {
        Objects.requireNonNull(alvo, "alvo");
        String sql = "SELECT " + alvo.coluna + " FROM " + alvo.tabela + " WHERE " + condicao(alvo);

        try (Connection conn = dataSource.getConnection();
             NamedPreparedStatement ps = NamedPreparedStatement.prepare(conn, sql)) {

            definirChaves(ps, alvo, chaves);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.ofNullable(rs.getBytes(1)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DaoException("Erro ao ler " + alvo + " " + java.util.Arrays.toString(chaves), e);
        }
    }

    /**
     * Grava o conteudo (ou NULL, para remover) no registro existente.
     *
     * @return false se o registro nao existe
     */
    public boolean gravar(Alvo alvo, byte[] conteudo, Long... chaves) {
        Objects.requireNonNull(alvo, "alvo");
        if (conteudo == null && !alvo.anulavel) {
            throw new IllegalArgumentException("Este arquivo e obrigatorio e nao pode ser removido");
        }
        String sql = "UPDATE " + alvo.tabela + " SET " + alvo.coluna + " = :conteudo WHERE " + condicao(alvo);

        try (Connection conn = dataSource.getConnection();
             NamedPreparedStatement ps = NamedPreparedStatement.prepare(conn, sql)) {

            ps.setParam("conteudo", conteudo);
            definirChaves(ps, alvo, chaves);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DaoException("Erro ao gravar " + alvo + " " + java.util.Arrays.toString(chaves), e);
        }
    }

    private static String condicao(Alvo alvo) {
        StringBuilder condicao = new StringBuilder();
        for (int i = 0; i < alvo.colunasChave.length; i++) {
            if (i > 0) {
                condicao.append(" AND ");
            }
            condicao.append(alvo.colunasChave[i]).append(" = :c").append(i);
        }
        return condicao.toString();
    }

    private static void definirChaves(NamedPreparedStatement ps, Alvo alvo, Long[] chaves) throws SQLException {
        if (chaves == null || chaves.length != alvo.colunasChave.length) {
            throw new IllegalArgumentException(alvo + " exige " + alvo.colunasChave.length + " chave(s)");
        }
        for (int i = 0; i < chaves.length; i++) {
            ps.setParam("c" + i, Objects.requireNonNull(chaves[i], "chave"));
        }
    }
}

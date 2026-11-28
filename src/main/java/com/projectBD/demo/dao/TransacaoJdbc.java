package com.projectBD.demo.dao;

import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;

/**
 * Executa um bloco de operacoes JDBC em uma unica transacao: todas as
 * instrucoes usam a mesma conexao e sao confirmadas juntas (commit) ou
 * desfeitas juntas (rollback) se qualquer uma falhar.
 */
final class TransacaoJdbc {

    @FunctionalInterface
    interface Corpo<T> {
        T executar(Connection conn) throws SQLException;
    }

    private TransacaoJdbc() {
    }

    static <T> T executar(DataSource dataSource, Corpo<T> corpo) throws SQLException {
        try (Connection conn = dataSource.getConnection()) {
            boolean autoCommitOriginal = conn.getAutoCommit();
            conn.setAutoCommit(false);
            try {
                T resultado = corpo.executar(conn);
                conn.commit();
                return resultado;
            } catch (SQLException | RuntimeException e) {
                try {
                    conn.rollback();
                } catch (SQLException falhaNoRollback) {
                    e.addSuppressed(falhaNoRollback);
                }
                throw e;
            } finally {
                conn.setAutoCommit(autoCommitOriginal);
            }
        }
    }
}

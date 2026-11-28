package com.projectBD.demo.dto;

import java.time.LocalDateTime;

/** Linhas devolvidas pelas consultas de /relatorios (nao sao entidades). */
public final class Relatorios {

    private Relatorios() {
    }

    public record ResumoCampanha(Long idCampanha, String nome, String status, String nomeMestre,
                                 String nomeSistema, long totalSessoes, long totalPersonagens,
                                 long totalNpcs, long totalCenarios, LocalDateTime ultimaSessao) {
    }

    public record InventarioPersonagem(Long idPersonagem, String nome, String status,
                                       long tiposDeItem, long totalItens) {
    }

    public record ItemRanking(Long idItem, String nome, long personagens, long quantidadeTotal) {
    }

    public record PersonagemAssiduo(Long idPersonagem, String nome) {
    }

    public record CampanhaParada(Long idCampanha, String nome, LocalDateTime ultimaSessao) {
    }

    public record MestreEJogador(Long idUsuario, String nome, long campanhasComoMestre, long personagens) {
    }
}

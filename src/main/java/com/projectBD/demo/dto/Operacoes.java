package com.projectBD.demo.dto;

import com.projectBD.demo.entity.Campanha;

import java.util.List;

/** Corpos de requisicao e respostas das operacoes que vao alem do CRUD. */
public final class Operacoes {

    private Operacoes() {
    }

    /** Cria a campanha e ja vincula NPCs e cenarios, tudo em uma transacao. */
    public record CampanhaCompletaRequest(Campanha campanha, List<Long> idsNpcs, List<Long> idsCenarios) {
    }

    public record EncerramentoCampanha(Campanha campanha, int sessoesEncerradas) {
    }

    public record RenumeracaoSessoes(Long idCampanha, int totalSessoes) {
    }
}

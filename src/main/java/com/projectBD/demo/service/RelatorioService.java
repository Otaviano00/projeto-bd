package com.projectBD.demo.service;

import com.projectBD.demo.dao.CampanhaDao;
import com.projectBD.demo.dao.RelatorioDao;
import com.projectBD.demo.dao.UsuarioDao;
import com.projectBD.demo.dto.Relatorios.CampanhaParada;
import com.projectBD.demo.dto.Relatorios.InventarioPersonagem;
import com.projectBD.demo.dto.Relatorios.ItemRanking;
import com.projectBD.demo.dto.Relatorios.MestreEJogador;
import com.projectBD.demo.dto.Relatorios.PersonagemAssiduo;
import com.projectBD.demo.dto.Relatorios.ResumoCampanha;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RelatorioService {

    private static final int LIMITE_PADRAO = 5;
    private static final int LIMITE_MAXIMO = 100;
    private static final int DIAS_PADRAO = 30;

    @Autowired
    private RelatorioDao dao;

    @Autowired
    private UsuarioDao usuarioDao;

    @Autowired
    private CampanhaDao campanhaDao;

    public List<ResumoCampanha> resumoDasCampanhas() {
        return dao.resumoDasCampanhas();
    }

    public List<InventarioPersonagem> inventarioDoUsuario(Long idUsuario) {
        usuarioDao.buscarPorId(idUsuario).orElseThrow(
                () -> new RecursoNaoEncontradoException("Usuario nao encontrado: id=" + idUsuario));
        return dao.inventarioDoUsuario(idUsuario);
    }

    public List<ItemRanking> itensMaisPossuidos(Integer limite) {
        int valor = limite == null ? LIMITE_PADRAO : limite;
        if (valor < 1 || valor > LIMITE_MAXIMO) {
            throw new IllegalArgumentException("limite deve estar entre 1 e " + LIMITE_MAXIMO);
        }
        return dao.itensMaisPossuidos(valor);
    }

    public List<PersonagemAssiduo> personagensEmTodasAsSessoes(Long idCampanha) {
        campanhaDao.buscarPorId(idCampanha).orElseThrow(
                () -> new RecursoNaoEncontradoException("Campanha nao encontrado: id=" + idCampanha));
        return dao.personagensEmTodasAsSessoes(idCampanha);
    }

    public List<CampanhaParada> campanhasParadas(Integer dias) {
        int valor = dias == null ? DIAS_PADRAO : dias;
        if (valor < 1) {
            throw new IllegalArgumentException("dias deve ser maior que zero");
        }
        return dao.campanhasParadas(LocalDateTime.now().minusDays(valor));
    }

    public List<MestreEJogador> mestresEJogadores() {
        return dao.mestresEJogadores();
    }
}

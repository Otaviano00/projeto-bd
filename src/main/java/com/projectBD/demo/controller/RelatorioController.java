package com.projectBD.demo.controller;

import com.projectBD.demo.dto.Relatorios.CampanhaParada;
import com.projectBD.demo.dto.Relatorios.InventarioPersonagem;
import com.projectBD.demo.dto.Relatorios.ItemRanking;
import com.projectBD.demo.dto.Relatorios.MestreEJogador;
import com.projectBD.demo.dto.Relatorios.PersonagemAssiduo;
import com.projectBD.demo.dto.Relatorios.ResumoCampanha;
import com.projectBD.demo.service.RelatorioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/relatorios")
public class RelatorioController {

    @Autowired
    private RelatorioService service;

    @GetMapping("/campanhas/resumo")
    public List<ResumoCampanha> resumoDasCampanhas() {
        return service.resumoDasCampanhas();
    }

    @GetMapping("/campanhas/paradas")
    public List<CampanhaParada> campanhasParadas(@RequestParam(required = false) Integer dias) {
        return service.campanhasParadas(dias);
    }

    @GetMapping("/campanhas/{idCampanha}/personagens-assiduos")
    public List<PersonagemAssiduo> personagensAssiduos(@PathVariable Long idCampanha) {
        return service.personagensEmTodasAsSessoes(idCampanha);
    }

    @GetMapping("/usuarios/{idUsuario}/inventario")
    public List<InventarioPersonagem> inventario(@PathVariable Long idUsuario) {
        return service.inventarioDoUsuario(idUsuario);
    }

    @GetMapping("/usuarios/mestres-e-jogadores")
    public List<MestreEJogador> mestresEJogadores() {
        return service.mestresEJogadores();
    }

    @GetMapping("/itens/ranking")
    public List<ItemRanking> itensMaisPossuidos(@RequestParam(required = false) Integer limite) {
        return service.itensMaisPossuidos(limite);
    }
}

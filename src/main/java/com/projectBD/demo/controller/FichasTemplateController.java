package com.projectBD.demo.controller;

import com.projectBD.demo.entity.FichasTemplate;
import com.projectBD.demo.entity.enums.TipoFicha;
import com.projectBD.demo.service.FichasTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/sistemas/{idSistema}/fichas")
public class FichasTemplateController {

    @Autowired
    private FichasTemplateService service;

    @GetMapping
    public List<FichasTemplate> listar(@PathVariable Long idSistema) {
        return service.listarPorSistema(idSistema);
    }

    @GetMapping("/{numeroFicha}")
    public FichasTemplate buscar(@PathVariable Long idSistema, @PathVariable Long numeroFicha) {
        return service.buscarPorId(idSistema, numeroFicha);
    }

    // multipart/form-data: campos "tipo" (PERSONAGEM|NPC|ITEM|MONSTRO) e "arquivo" (PDF ou imagem).
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public FichasTemplate criar(@PathVariable Long idSistema, @RequestParam TipoFicha tipo,
                                @RequestParam("arquivo") MultipartFile arquivo) {
        FichasTemplate ficha = new FichasTemplate();
        ficha.setTipo(tipo);
        ficha.setFichaArquivo(Uploads.bytes(arquivo));
        return service.criar(idSistema, ficha);
    }

    @PutMapping("/{numeroFicha}")
    public FichasTemplate atualizar(@PathVariable Long idSistema, @PathVariable Long numeroFicha, @RequestBody FichasTemplate ficha) {
        return service.atualizar(idSistema, numeroFicha, ficha);
    }

    @DeleteMapping("/{numeroFicha}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long idSistema, @PathVariable Long numeroFicha) {
        service.remover(idSistema, numeroFicha);
    }
}

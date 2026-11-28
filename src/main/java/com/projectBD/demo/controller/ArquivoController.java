package com.projectBD.demo.controller;

import com.projectBD.demo.dto.Arquivo;
import com.projectBD.demo.service.ArquivoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Arquivos binarios (BLOB) fora do JSON:
 *  - upload: multipart/form-data, campo "arquivo" (PUT);
 *  - download: GET devolve os bytes com o Content-Type correto, entao o front
 *    usa a propria URL em &lt;img src&gt; / &lt;a href&gt; / &lt;iframe&gt;.
 *
 * {tipo} da imagem: personagens | npcs | monstros | cenarios | itens
 * {tipo} da ficha:  personagens | npcs | monstros | itens
 */
@RestController
public class ArquivoController {

    @Autowired
    private ArquivoService service;

    // ---- imagem ----

    @GetMapping("/{tipo}/{id}/imagem")
    public ResponseEntity<byte[]> baixarImagem(@PathVariable String tipo, @PathVariable Long id) {
        return resposta(service.baixarImagem(tipo, id));
    }

    @PutMapping(value = "/{tipo}/{id}/imagem", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void salvarImagem(@PathVariable String tipo, @PathVariable Long id,
                             @RequestParam("arquivo") MultipartFile arquivo) {
        service.salvarImagem(tipo, id, Uploads.bytes(arquivo));
    }

    @DeleteMapping("/{tipo}/{id}/imagem")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerImagem(@PathVariable String tipo, @PathVariable Long id) {
        service.removerImagem(tipo, id);
    }

    // ---- ficha da entidade em um sistema (associacao criada antes via POST /{tipo}/{id}/sistemas/{idSistema}) ----

    @GetMapping("/{tipo}/{id}/sistemas/{idSistema}/ficha")
    public ResponseEntity<byte[]> baixarFicha(@PathVariable String tipo, @PathVariable Long id,
                                              @PathVariable Long idSistema) {
        return resposta(service.baixarFicha(tipo, id, idSistema));
    }

    @PutMapping(value = "/{tipo}/{id}/sistemas/{idSistema}/ficha", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void salvarFicha(@PathVariable String tipo, @PathVariable Long id, @PathVariable Long idSistema,
                            @RequestParam("arquivo") MultipartFile arquivo) {
        service.salvarFicha(tipo, id, idSistema, Uploads.bytes(arquivo));
    }

    @DeleteMapping("/{tipo}/{id}/sistemas/{idSistema}/ficha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerFicha(@PathVariable String tipo, @PathVariable Long id, @PathVariable Long idSistema) {
        service.removerFicha(tipo, id, idSistema);
    }

    // ---- arquivo do template de ficha (a criacao do template e em POST /sistemas/{id}/fichas) ----

    @GetMapping("/sistemas/{idSistema}/fichas/{numeroFicha}/arquivo")
    public ResponseEntity<byte[]> baixarFichaTemplate(@PathVariable Long idSistema, @PathVariable Long numeroFicha) {
        return resposta(service.baixarFichaTemplate(idSistema, numeroFicha));
    }

    @PutMapping(value = "/sistemas/{idSistema}/fichas/{numeroFicha}/arquivo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void salvarFichaTemplate(@PathVariable Long idSistema, @PathVariable Long numeroFicha,
                                    @RequestParam("arquivo") MultipartFile arquivo) {
        service.salvarFichaTemplate(idSistema, numeroFicha, Uploads.bytes(arquivo));
    }

    private static ResponseEntity<byte[]> resposta(Arquivo arquivo) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(arquivo.contentType()))
                .contentLength(arquivo.conteudo().length)
                .cacheControl(CacheControl.noCache())
                .header("X-Content-Type-Options", "nosniff")
                .body(arquivo.conteudo());
    }
}

package com.projectBD.demo.service;

import com.projectBD.demo.dao.ArquivoDao;
import com.projectBD.demo.dao.ArquivoDao.Alvo;
import com.projectBD.demo.dto.Arquivo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.Map;

/** Upload, download e remocao das imagens e fichas guardadas como BLOB. */
@Service
public class ArquivoService {

    static final int IMAGEM_MAX_BYTES = 5 * 1024 * 1024;
    static final int FICHA_MAX_BYTES = 10 * 1024 * 1024;

    // Segmento da URL (/personagens/{id}/imagem) -> coluna binaria correspondente
    private static final Map<String, Alvo> IMAGENS = Map.of(
            "personagens", Alvo.PERSONAGEM_IMAGEM,
            "npcs", Alvo.NPC_IMAGEM,
            "monstros", Alvo.MONSTRO_IMAGEM,
            "cenarios", Alvo.CENARIO_IMAGEM,
            "itens", Alvo.ITEM_IMAGEM);

    private static final Map<String, Alvo> FICHAS = Map.of(
            "personagens", Alvo.PERSONAGEM_FICHA,
            "npcs", Alvo.NPC_FICHA,
            "monstros", Alvo.MONSTRO_FICHA,
            "itens", Alvo.ITEM_FICHA);

    @Autowired
    private ArquivoDao dao;

    // ---- imagem de personagem, npc, monstro, cenario e item ----

    public Arquivo baixarImagem(String tipo, Long id) {
        return baixar(alvoImagem(tipo), "Imagem", id);
    }

    public void salvarImagem(String tipo, Long id, byte[] conteudo) {
        Alvo alvo = alvoImagem(tipo);
        validar(conteudo, IMAGEM_MAX_BYTES, "A imagem", false);
        if (!dao.gravar(alvo, conteudo, id)) {
            throw new RecursoNaoEncontradoException("Registro nao encontrado: " + tipo + "/" + id);
        }
    }

    public void removerImagem(String tipo, Long id) {
        if (!dao.gravar(alvoImagem(tipo), null, id)) {
            throw new RecursoNaoEncontradoException("Registro nao encontrado: " + tipo + "/" + id);
        }
    }

    // ---- ficha de uma entidade em um sistema (a associacao ja precisa existir) ----

    public Arquivo baixarFicha(String tipo, Long id, Long idSistema) {
        return baixar(alvoFicha(tipo), "Ficha", id, idSistema);
    }

    public void salvarFicha(String tipo, Long id, Long idSistema, byte[] conteudo) {
        Alvo alvo = alvoFicha(tipo);
        validarFicha(conteudo);
        if (!dao.gravar(alvo, conteudo, id, idSistema)) {
            throw new RecursoNaoEncontradoException(
                    "Vinculo entre " + tipo + " e Sistema nao encontrado: " + id + "/" + idSistema);
        }
    }

    public void removerFicha(String tipo, Long id, Long idSistema) {
        if (!dao.gravar(alvoFicha(tipo), null, id, idSistema)) {
            throw new RecursoNaoEncontradoException(
                    "Vinculo entre " + tipo + " e Sistema nao encontrado: " + id + "/" + idSistema);
        }
    }

    // ---- arquivo de um template de ficha do sistema ----

    public Arquivo baixarFichaTemplate(Long idSistema, Long numeroFicha) {
        return baixar(Alvo.FICHA_TEMPLATE, "Ficha", idSistema, numeroFicha);
    }

    public void salvarFichaTemplate(Long idSistema, Long numeroFicha, byte[] conteudo) {
        validarFicha(conteudo);
        if (!dao.gravar(Alvo.FICHA_TEMPLATE, conteudo, idSistema, numeroFicha)) {
            throw new RecursoNaoEncontradoException(
                    "FichasTemplate nao encontrado: " + idSistema + "/" + numeroFicha);
        }
    }

    /** Ficha: PDF ou imagem, ate {@value #FICHA_MAX_BYTES} bytes. */
    static void validarFicha(byte[] conteudo) {
        validar(conteudo, FICHA_MAX_BYTES, "A ficha", true);
    }

    private static void validar(byte[] conteudo, int maximo, String nome, boolean aceitaPdf) {
        if (conteudo == null || conteudo.length == 0) {
            throw new IllegalArgumentException("Arquivo vazio");
        }
        if (conteudo.length > maximo) {
            throw new IllegalArgumentException(nome + " excede o limite de " + (maximo / (1024 * 1024)) + " MB");
        }
        String formatos = aceitaPdf ? "PDF, PNG, JPEG, GIF ou WebP" : "PNG, JPEG, GIF ou WebP";
        MidiaTipo tipo = MidiaTipo.detectar(conteudo).orElseThrow(
                () -> new IllegalArgumentException("Formato nao suportado. Envie " + formatos));
        if (!aceitaPdf && !tipo.ehImagem()) {
            throw new IllegalArgumentException("Formato nao suportado. Envie " + formatos);
        }
    }

    private Arquivo baixar(Alvo alvo, String descricao, Long... chaves) {
        byte[] conteudo = dao.ler(alvo, chaves)
                .filter(bytes -> bytes.length > 0)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        descricao + " nao encontrada: " + Arrays.toString(chaves)));
        String contentType = MidiaTipo.detectar(conteudo)
                .map(MidiaTipo::contentType)
                .orElse("application/octet-stream");
        return new Arquivo(conteudo, contentType);
    }

    private static Alvo alvoImagem(String tipo) {
        Alvo alvo = IMAGENS.get(tipo);
        if (alvo == null) {
            throw new RecursoNaoEncontradoException("Recurso sem imagem: " + tipo);
        }
        return alvo;
    }

    private static Alvo alvoFicha(String tipo) {
        Alvo alvo = FICHAS.get(tipo);
        if (alvo == null) {
            throw new RecursoNaoEncontradoException("Recurso sem ficha por sistema: " + tipo);
        }
        return alvo;
    }
}

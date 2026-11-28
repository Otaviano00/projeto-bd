package com.projectBD.demo.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MidiaTipoTest {

    private static byte[] bytes(int... valores) {
        byte[] resultado = new byte[valores.length];
        for (int i = 0; i < valores.length; i++) {
            resultado[i] = (byte) valores[i];
        }
        return resultado;
    }

    @Test
    void reconheceOsFormatosAceitos() {
        assertEquals(MidiaTipo.PNG, MidiaTipo.detectar(bytes(0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0)).orElseThrow());
        assertEquals(MidiaTipo.JPEG, MidiaTipo.detectar(bytes(0xFF, 0xD8, 0xFF, 0xE0)).orElseThrow());
        assertEquals(MidiaTipo.GIF, MidiaTipo.detectar("GIF89a....".getBytes()).orElseThrow());
        assertEquals(MidiaTipo.GIF, MidiaTipo.detectar("GIF87a....".getBytes()).orElseThrow());
        assertEquals(MidiaTipo.WEBP, MidiaTipo.detectar("RIFF\0\0\0\0WEBPVP8 ".getBytes()).orElseThrow());
        assertEquals(MidiaTipo.PDF, MidiaTipo.detectar("%PDF-1.7\n".getBytes()).orElseThrow());
    }

    @Test
    void naoConfiaEmConteudoDesconhecido() {
        assertTrue(MidiaTipo.detectar("<html><script>alert(1)</script>".getBytes()).isEmpty());
        assertTrue(MidiaTipo.detectar("<svg xmlns=\"http://www.w3.org/2000/svg\"/>".getBytes()).isEmpty());
        assertTrue(MidiaTipo.detectar(new byte[0]).isEmpty());
        assertTrue(MidiaTipo.detectar(null).isEmpty());
        // RIFF sem WEBP (ex.: WAV) e GIF truncado
        assertTrue(MidiaTipo.detectar("RIFF\0\0\0\0WAVEfmt ".getBytes()).isEmpty());
        assertTrue(MidiaTipo.detectar("GIF8".getBytes()).isEmpty());
    }

    @Test
    void contentTypeEClassificacao() {
        assertEquals("image/png", MidiaTipo.PNG.contentType());
        assertEquals("application/pdf", MidiaTipo.PDF.contentType());
        assertTrue(MidiaTipo.JPEG.ehImagem());
        assertFalse(MidiaTipo.PDF.ehImagem());
    }

    @Test
    void validarFichaAceitaPdfEImagemMasNaoOutrosFormatos() {
        ArquivoService.validarFicha("%PDF-1.4 conteudo".getBytes());
        ArquivoService.validarFicha(bytes(0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3));

        assertThrows(IllegalArgumentException.class, () -> ArquivoService.validarFicha("texto qualquer".getBytes()));
        assertThrows(IllegalArgumentException.class, () -> ArquivoService.validarFicha(new byte[0]));
        assertThrows(IllegalArgumentException.class, () -> ArquivoService.validarFicha(null));
    }

    @Test
    void validarFichaRejeitaArquivoMaiorQueOLimite() {
        byte[] grande = new byte[ArquivoService.FICHA_MAX_BYTES + 1];
        byte[] cabecalho = "%PDF-1.7".getBytes();
        System.arraycopy(cabecalho, 0, grande, 0, cabecalho.length);

        assertThrows(IllegalArgumentException.class, () -> ArquivoService.validarFicha(grande));
    }
}

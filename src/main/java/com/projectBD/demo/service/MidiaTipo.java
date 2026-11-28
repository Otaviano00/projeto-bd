package com.projectBD.demo.service;

import java.util.Optional;

/**
 * Tipos de arquivo aceitos. O banco guarda so os bytes (sem coluna de tipo ou
 * nome), entao o tipo e reconhecido pelos primeiros bytes do arquivo
 * ("magic numbers") - tanto para validar o upload quanto para responder o
 * Content-Type correto no download. Nao confia no tipo informado pelo cliente.
 */
enum MidiaTipo {
    PNG("image/png", true),
    JPEG("image/jpeg", true),
    GIF("image/gif", true),
    WEBP("image/webp", true),
    PDF("application/pdf", false);

    private final String contentType;
    private final boolean imagem;

    MidiaTipo(String contentType, boolean imagem) {
        this.contentType = contentType;
        this.imagem = imagem;
    }

    String contentType() {
        return contentType;
    }

    boolean ehImagem() {
        return imagem;
    }

    static Optional<MidiaTipo> detectar(byte[] b) {
        if (b == null) {
            return Optional.empty();
        }
        if (comeca(b, 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A)) {
            return Optional.of(PNG);
        }
        if (comeca(b, 0xFF, 0xD8, 0xFF)) {
            return Optional.of(JPEG);
        }
        if (comeca(b, 'G', 'I', 'F', '8') && b.length > 5 && (b[4] == '7' || b[4] == '9') && b[5] == 'a') {
            return Optional.of(GIF);
        }
        if (b.length >= 12 && comeca(b, 'R', 'I', 'F', 'F')
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return Optional.of(WEBP);
        }
        if (comeca(b, '%', 'P', 'D', 'F', '-')) {
            return Optional.of(PDF);
        }
        return Optional.empty();
    }

    private static boolean comeca(byte[] b, int... esperado) {
        if (b.length < esperado.length) {
            return false;
        }
        for (int i = 0; i < esperado.length; i++) {
            if ((b[i] & 0xFF) != esperado[i]) {
                return false;
            }
        }
        return true;
    }
}

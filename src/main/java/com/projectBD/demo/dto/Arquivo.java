package com.projectBD.demo.dto;

/** Conteudo binario (imagem ou ficha) e o tipo detectado, pronto para ser servido. */
public record Arquivo(byte[] conteudo, String contentType) {
}

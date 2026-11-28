package com.projectBD.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "NPC")
public class NPC {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_npc")
    private Long idNpc;

    @Column(name = "nome", nullable = false, length = 120)
    private String nome;

    @Column(name = "descricao", nullable = false, columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "historia", columnDefinition = "MEDIUMTEXT")
    private String historia;

    // O binario nao vai no JSON: GET /<recurso>/{id}/imagem devolve os bytes.
    @JsonIgnore
    @Lob
    @Column(name = "imagem", columnDefinition = "MEDIUMBLOB")
    private byte[] imagem;

    @JsonProperty("temImagem")
    public boolean temImagem() {
        return imagem != null && imagem.length > 0;
    }

    public static NPC ref(Long idNpc) {
        NPC npc = new NPC();
        npc.setIdNpc(idNpc);
        return npc;
    }
}

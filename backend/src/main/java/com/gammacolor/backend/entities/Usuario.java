package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "usuario", indexes = {
        @Index(name = "idx_usuario_rut", columnList = "rut")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Integer idUsuario;

    @Column(length = 12, nullable = false, unique = true)
    private String rut;

    @Column(name = "nombre_completo", length = 100, nullable = false)
    private String nombreCompleto;

    @Column(length = 255, nullable = false)
    private String password;

    @Column(length = 100, nullable = false)
    private String rol;

    @Column(nullable = false)
    private Boolean activo;
}
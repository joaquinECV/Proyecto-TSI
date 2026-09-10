package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tipo_pintura")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TipoPintura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tipo_pintura")
    private Integer idTipoPintura;

    @Column(length = 50, nullable = false)
    private String nombre;

    @Column(length = 100)
    private String descripcion;
}
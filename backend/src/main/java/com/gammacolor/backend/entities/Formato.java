package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "Formatos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Formato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_formato")
    private Integer idFormato;

    @Column(nullable = false, unique = true, length = 10)
    private String codigo;

    @Column(nullable = false, unique = true, length = 50)
    private String nombre;
}
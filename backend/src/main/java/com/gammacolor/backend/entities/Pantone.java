package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "pantones")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pantone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pantone")
    private Integer idPantone;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 10)
    private String hex;
}
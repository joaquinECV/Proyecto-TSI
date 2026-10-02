package com.gammacolor.backend.entities;


import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categoria_producto" )
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idCategoria;

    @Column(length = 100, nullable = false)
    private String nombre;


}

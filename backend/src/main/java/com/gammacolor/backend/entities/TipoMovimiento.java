package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tipo_movimiento")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TipoMovimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tipo_movimiento")
    private Integer idTipoMovimiento;

    @Column(length = 50, nullable = false)
    private String nombre;

    @Column(length = 100)
    private String descripcion;
}

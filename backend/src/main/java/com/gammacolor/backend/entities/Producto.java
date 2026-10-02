package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "producto")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Producto {

    @Id
    @Column(name = "cod_producto", length = 30)
    private String codProducto;

    @Column(length = 150, nullable = false)
    private String descripcion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_categoria")
    private Categoria categoria;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal precio;

    @Column(name = "stock_actual", nullable = false)
    private Short stockActual;

    @Column(name = "stock_minimo", nullable = false)
    private Short stockMinimo;
}

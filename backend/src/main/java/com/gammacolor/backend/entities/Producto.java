package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;
import java.math.BigDecimal;

@Entity
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_producto")
    private Integer idProducto;

    @Column(name = "cod_producto", nullable = false, unique = true, length = 30)
    private String codProducto;

    @Column(name = "correlativo_grupo", nullable = false)
    private Integer correlativoGrupo;

    @Column(nullable = false, length = 150)
    private String descripcion;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_categoria", nullable = false)
    private Categoria categoria;

    @ManyToOne
    @JoinColumn(name = "id_tipo_producto")
    private TipoProducto tipoProducto;

    @ManyToOne
    @JoinColumn(name = "id_tipo_pintura")
    private TipoPintura tipoPintura;

    @ManyToOne
    @JoinColumn(name = "id_formato")
    private Formato formato;

    @ManyToOne
    @JoinColumn(name = "id_pantone")
    private Pantone pantone;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal precio;

    @Column(name = "stock_actual", nullable = false)
    private Short stockActual;

    @Column(name = "stock_minimo", nullable = false)
    private Short stockMinimo;
}
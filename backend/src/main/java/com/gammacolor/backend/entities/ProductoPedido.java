package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "productos_pedido", indexes = {
        @Index(name = "idx_pedido_estado", columnList = "estado_pedido")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pedido")
    private Integer idPedido;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_venta", nullable = false)
    private Venta venta;

    @ManyToOne
    @JoinColumn(name = "id_categoria")
    private Categoria categoria;

    @ManyToOne
    @JoinColumn(name = "id_tipo_producto")
    private TipoProducto tipoProducto;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_tipo_pintura", nullable = false)
    private TipoPintura tipoPintura;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_formato", nullable = false)
    private Formato formato;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_pantone", nullable = false)
    private Pantone pantone;

    @Column(name = "descripcion_color", length = 150)
    private String descripcionColor;

    @Column(nullable = false)
    private Short cantidad;

    @Column(name = "precio_unitario", precision = 12, scale = 2)
    private BigDecimal precioUnitario;

    @Column(name = "estado_pedido", nullable = false, length = 1)
    private Character estadoPedido;
}
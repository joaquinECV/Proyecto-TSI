package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "producto_pedido")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductoPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pedido")
    private Integer idPedido;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_venta", nullable = false)
    private Venta venta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_tipo_pintura", nullable = false)
    private TipoPintura tipoPintura;

    @Column(name = "descripcion_color", length = 100, nullable = false)
    private String descripcionColor;

    @Column(nullable = false)
    private Short cantidad;

    @Column(name = "estado_pedido", length = 1, nullable = false)
    private Character estadoPedido;
}
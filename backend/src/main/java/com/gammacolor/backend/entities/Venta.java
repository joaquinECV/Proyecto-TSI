package com.gammacolor.backend.entities;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "venta", indexes = {
        @Index(name = "idx_venta_hash_qr", columnList = "hash_qr"),
        @Index(name = "idx_venta_estado", columnList = "estado_venta"),
        @Index(name = "idx_venta_fecha", columnList = "fecha_hora")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_venta")
    private Integer idVenta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;

    @Column(name = "total_venta", precision = 14, scale = 2, nullable = false)
    private BigDecimal totalVenta;

    @Column(name = "hash_qr", length = 64, unique = true)
    private String hashQr;

    @Column(name = "estado_venta", length = 1, nullable = false)
    private char estadoVenta;

    @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DetalleVenta> detalles = new ArrayList<>();
}
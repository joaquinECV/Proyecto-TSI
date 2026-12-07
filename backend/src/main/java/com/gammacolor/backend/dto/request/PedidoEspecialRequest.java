package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record PedidoEspecialRequest(
        @NotNull(message = "El tipo de pintura es obligatorio para productos a pedido")
        Integer idTipoPintura,

        Integer idCategoria,

        @NotNull(message = "El Formato (Tineta o Galón) es obligatorio para productos a pedido")
        Integer idFormato,

        Integer idPantone,
        String nombrePantone,
        String hexPantone,
        String descripcionColor,

        @NotNull(message = "La cantidad es obligatoria")
        @Positive(message = "La cantidad debe ser mayor a 0")
        Short cantidad,

        @Positive(message = "El precio unitario debe ser mayor a 0")
        BigDecimal precioUnitario
) {
}
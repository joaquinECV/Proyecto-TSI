package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record ProductoRequest(
        @NotBlank(message = "La descripción es obligatoria")
        String descripcion,

        @NotNull(message = "La categoría es obligatoria")
        Integer idCategoria,

        Integer idTipoProducto,
        Integer idTipoPintura,
        Integer idFormato,
        Integer idPantone,

        @NotNull(message = "El precio es obligatorio")
        @PositiveOrZero(message = "El precio no puede ser negativo")
        BigDecimal precio,

        @NotNull(message = "El stock actual es obligatorio")
        @PositiveOrZero(message = "El stock actual no puede ser negativo")
        Short stockActual,

        @NotNull(message = "El stock mínimo es obligatorio")
        @PositiveOrZero(message = "El stock mínimo no puede ser negativo")
        Short stockMinimo
) {
}
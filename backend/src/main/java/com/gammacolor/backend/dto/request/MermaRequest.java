package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record MermaRequest(
        @NotBlank(message = "El código de producto es obligatorio")
        String codProducto,

        @NotNull(message = "La cantidad es obligatoria")
        @Positive(message = "La cantidad debe ser mayor a 0")
        Short cantidad,

        Integer idUsuario,
        Integer idTipoMovimineto,
        Integer idTipoMovimiento
) {
    public Integer resolverIdTipoMovimiento() {
        return idTipoMovimiento != null ? idTipoMovimiento : idTipoMovimineto;
    }
}
package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public record ActualizarEstadoPedidoRequest(
        @NotBlank(message = "El nuevo estado es obligatorio (PENDIENTE, EN_PREPARACION, LISTO o S, P, L)")
        String estado
) {
}

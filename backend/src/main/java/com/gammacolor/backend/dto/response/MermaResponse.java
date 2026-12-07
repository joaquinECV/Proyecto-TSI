package com.gammacolor.backend.dto.response;

import java.time.LocalDateTime;

public record MermaResponse(
        String mensaje,
        String codProducto,
        String descripcionProducto,
        String tipoMovimiento,
        Short cantidadAfectada,
        Short stockResultante,
        LocalDateTime fechaMovimiento
) {
}
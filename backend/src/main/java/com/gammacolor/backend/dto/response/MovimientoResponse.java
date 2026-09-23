package com.gammacolor.backend.dto.response;

import java.time.LocalDateTime;

public record MovimientoResponse(
        Integer idMovimiento,
        LocalDateTime fechaMovimiento,
        String descripcionTipoMovimiento,
        String codProducto,
        String descripcionProducto,
        Short cantidadAfectada,
        String nombreTrabajador
) {
}

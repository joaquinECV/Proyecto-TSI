package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;

public record ProductoResponse(
        String codProducto,
        String descripcion,
        Integer idCategoria,
        String nombreCategoria,
        BigDecimal precio,
        Short stockActual,
        Short stockMinimo
) {
}

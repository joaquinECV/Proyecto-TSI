package com.gammacolor.backend.dto.request;

import java.math.BigDecimal;

public record ProductoRequest(
        String codProducto,
        String descripcion,
        Integer idCategoria,
        BigDecimal precio,
        Short stockActual,
        Short stockMinimo
) {
}

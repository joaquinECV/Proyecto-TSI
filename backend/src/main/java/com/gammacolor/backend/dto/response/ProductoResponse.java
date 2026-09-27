package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;

public record ProductoResponse(
        Long id,
        String sku,
        String descripcion,
        BigDecimal precio,
        Integer stockActual,
        Integer stockMinimo
) {
}

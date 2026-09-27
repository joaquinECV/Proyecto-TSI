package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;

public record ProductoResponse(
        String codProduto,
        String descripcion,
        BigDecimal precio,
        Short stockActual,
        Short stockMinimo
) {
}

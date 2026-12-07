package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;

public record DetalleVentaResponse(
        Integer idDetalle,
        String codProducto,
        String descripcion,
        Short cantidadSolicitada,
        Short cantidadEntregada,
        BigDecimal precioUnitario,
        BigDecimal subtotal
){}

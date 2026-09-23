package com.gammacolor.backend.dto.request;

public record ItemVentaRequest(
        String codProducto,
        Short cantidadSolicitada
){}
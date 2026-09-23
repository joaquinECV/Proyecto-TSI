package com.gammacolor.backend.dto.request;

public record ItemDespachoRequest(
        String codProducto,
        Short cantidadEntregada
){}
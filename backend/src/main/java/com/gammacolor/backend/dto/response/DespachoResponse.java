package com.gammacolor.backend.dto.response;

public record DespachoResponse(
        String mensaje,
        boolean despachoCompleto,
        OrdenQrResponse orden
) {
}
package com.gammacolor.backend.dto.response;

import java.util.List;

public record OrdenQrResponse(
        String hashQr,
        char estadoVenta,
        String nombreVendedor,
        List<DetalleRetiroResponse> productos
) {
}

package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record VentaResponse(
        Integer idVenta,
        String nombreVendedor,
        LocalDateTime fechaHora,
        BigDecimal totalVenta,
        String hashQr,
        char estadoVenta
) {
}

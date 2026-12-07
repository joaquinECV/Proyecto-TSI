package com.gammacolor.backend.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record OrdenQrResponse(
        Integer idVenta,
        String hashQr,
        char estadoVenta,
        LocalDateTime fechaHora,
        String nombreVendedor,
        List<DetalleRetiroResponse> productos,
        List<PedidoEspecialResponse> pedidosEspeciales
) {
}
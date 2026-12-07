package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PedidoEspecialResponse(
        Integer idPedido,
        Integer idVenta,
        String hashQr,
        String codigoEspecificacion,
        Integer idTipoPintura,
        String nombreTipoPintura,
        Integer idFormato,
        String codigoFormato,
        String nombreFormato,
        Integer idPantone,
        String nombrePantone,
        String hexPantone,
        Short cantidad,
        BigDecimal precioUnitario,
        Character estadoCodigo,
        String estadoNombre,
        String estadoEtiqueta,
        LocalDateTime fechaVenta,
        String nombreVendedor
) {
}
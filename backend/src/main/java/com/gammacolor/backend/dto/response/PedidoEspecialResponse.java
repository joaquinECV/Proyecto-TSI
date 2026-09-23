package com.gammacolor.backend.dto.response;

public record PedidoEspecialResponse(
        Integer idPedido,
        Integer idVenta,
        String nombreTipoPintura,
        String descripcionColor,
        Short cantidad,
        Character estadoPedido

) {
}

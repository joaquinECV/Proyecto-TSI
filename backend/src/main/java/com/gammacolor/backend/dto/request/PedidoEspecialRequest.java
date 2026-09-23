package com.gammacolor.backend.dto.request;

public record PedidoEspecialRequest(
        Integer idTipoPintura,
        String descripcionColor,
        Short cantidad
){}
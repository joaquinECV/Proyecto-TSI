package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CrearVentaRequest(
        @NotNull(message = "El ID del vendedor es obligatorio")
        Integer idUsuario,
        List<ItemVentaRequest> productosFisicos,
        List<PedidoEspecialRequest> pedidosEspeciales
) {
}



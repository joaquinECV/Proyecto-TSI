package com.gammacolor.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CrearVentaRequest(
        @NotNull(message = "El ID del vendedor es obligatorio")
        Integer idUsuario,
        @Valid
        List<ItemVentaRequest> productosFisicos,
        @Valid
        List<PedidoEspecialRequest> pedidosEspeciales
) {
}



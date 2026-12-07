package com.gammacolor.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record DespachoRequest(
        @NotBlank(message = "El código QR de la orden es obligatorio")
        String hashQr,
        Integer idOperario,
        @Valid
        List<ItemDespachoRequest> productosEntregados,
        Boolean entregarPedidosListos
) {
}

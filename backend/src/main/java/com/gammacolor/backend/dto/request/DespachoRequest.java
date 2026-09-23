package com.gammacolor.backend.dto.request;

import java.util.List;

public record DespachoRequest(
        String hashQr,
        Integer idOperario,
        List<ItemDespachoRequest> productosEntregados
) {
}


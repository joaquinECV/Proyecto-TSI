package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        long ventasHoy,
        BigDecimal ingresosHoy,
        long ordenesPendientesDespacho,
        long pedidosEspecialesPendientes,
        long pedidosEspecialesListos,
        long totalProductosCatalogo,
        int cantidadStockCritico,
        List<ProductoResponse> productosStockCritico,
        List<MovimientoResponse> ultimosMovimientos
) {
}
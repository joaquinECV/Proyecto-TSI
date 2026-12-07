package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.response.DashboardResponse;
import com.gammacolor.backend.dto.response.MovimientoResponse;
import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.repositories.ProductoPedidoRepository;
import com.gammacolor.backend.repositories.ProductoRepository;
import com.gammacolor.backend.repositories.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final VentaRepository ventaRepository;
    private final ProductoPedidoRepository productoPedidoRepository;
    private final ProductoRepository productoRepository;
    private final ProductoService productoService;
    private final MovimientoService movimientoService;

    @Transactional(readOnly = true)
    public DashboardResponse obtenerResumen() {
        LocalDate hoy = LocalDate.now();
        LocalDateTime inicioDia = hoy.atStartOfDay();
        LocalDateTime finDia = hoy.atTime(LocalTime.MAX);

        long ventasHoy = ventaRepository.countByFechaHoraBetweenAndEstadoVentaNot(inicioDia, finDia, 'C');
        BigDecimal ingresosHoy = ventaRepository.sumarTotalVentasEntre(inicioDia, finDia);
        long ordenesPendientesDespacho = ventaRepository.countByEstadoVenta('P');
        long pedidosEspecialesPendientes = productoPedidoRepository.countByEstadoPedidoIn(List.of('S', 'P'));
        long pedidosEspecialesListos = productoPedidoRepository.countByEstadoPedido('L');
        long totalProductos = productoRepository.count();

        List<ProductoResponse> stockCritico = productoService.obtenerProductosStockCritico();
        List<MovimientoResponse> ultimosMovimientos = movimientoService.obtenerUltimosMovimientos();

        return new DashboardResponse(
                ventasHoy,
                ingresosHoy,
                ordenesPendientesDespacho,
                pedidosEspecialesPendientes,
                pedidosEspecialesListos,
                totalProductos,
                stockCritico.size(),
                stockCritico,
                ultimosMovimientos
        );
    }
}
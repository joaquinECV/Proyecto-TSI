package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.response.MovimientoResponse;
import com.gammacolor.backend.entities.Movimiento;
import com.gammacolor.backend.repositories.MovimientoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MovimientoService {
    private final MovimientoRepository movimientoRepository;

    @Transactional(readOnly = true)
    public List<MovimientoResponse> obtenerHistorialFiltrado(
            String codProducto,
            Integer idTipoMovimiento,
            LocalDate desde,
            LocalDate hasta
    ) {
        String codFiltro = (codProducto != null) ? codProducto.trim() : "";
        int tipoFiltro = (idTipoMovimiento != null) ? idTipoMovimiento : -1;
        LocalDateTime inicio = (desde != null) ? desde.atStartOfDay() : LocalDateTime.of(2020, 1, 1, 0, 0);
        LocalDateTime fin = (hasta != null) ? hasta.atTime(LocalTime.MAX) : LocalDateTime.now().plusDays(1);

        return movimientoRepository.buscarConFiltros(codFiltro, tipoFiltro, inicio, fin)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MovimientoResponse> obtenerUltimosMovimientos() {
        return movimientoRepository.findTop5ByOrderByFechaMovimientoDescIdMovimientoDesc()
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    private MovimientoResponse mapearAResponse(Movimiento m) {
        return new MovimientoResponse(
                m.getIdMovimiento(),
                m.getFechaMovimiento(),
                m.getTipoMovimiento().getNombre(),
                m.getProducto().getCodProducto(),
                m.getProducto().getDescripcion(),
                m.getCantidadAfectada(),
                m.getUsuario().getNombreCompleto()
        );
    }
}
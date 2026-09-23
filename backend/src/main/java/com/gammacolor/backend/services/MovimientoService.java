package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.response.MovimientoResponse;
import com.gammacolor.backend.entities.Movimiento;
import com.gammacolor.backend.repositories.MovimientoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MovimientoService {
    private final MovimientoRepository movimientoRepository;

    @Transactional(readOnly = true)
    public List<MovimientoResponse> obtenerHistorial(){
        List<Movimiento> movimientos = movimientoRepository.findAll();

        return movimientos.stream()
                .map(m->new MovimientoResponse(
                        m.getIdMovimiento(),
                        m.getFechaMovimiento(),
                        m.getTipoMovimiento().getNombre(),
                        m.getProducto().getCodProducto(),
                        m.getProducto().getDescripcion(),
                        m.getCantidadAfectada(),
                        m.getUsuario().getNombreCompleto()
                )).collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public List<MovimientoResponse> obtenerHistorialPorProducto(String codProducto) {
        List<Movimiento> movimientos = movimientoRepository.findByProductoCodProductoOrderByFechaMovimientoDesc(codProducto);

        return movimientos.stream()
                .map(m -> new MovimientoResponse(
                        m.getIdMovimiento(),
                        m.getFechaMovimiento(),
                        m.getTipoMovimiento().getNombre(),
                        m.getProducto().getCodProducto(),
                        m.getProducto().getDescripcion(),
                        m.getCantidadAfectada(),
                        m.getUsuario().getNombreCompleto()
                ))
                .collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public List<MovimientoResponse> obtenerHistorialPorRangoFechas(LocalDateTime inicio, LocalDateTime fin) {
        List<Movimiento> movimientos = movimientoRepository.findByFechaMovimiento(inicio, fin);

        return movimientos.stream()
                .map(m -> new MovimientoResponse(
                        m.getIdMovimiento(),
                        m.getFechaMovimiento(),
                        m.getTipoMovimiento().getNombre(),
                        m.getProducto().getCodProducto(),
                        m.getProducto().getDescripcion(),
                        m.getCantidadAfectada(),
                        m.getUsuario().getNombreCompleto()
                ))
                .collect(Collectors.toList());
    }
}

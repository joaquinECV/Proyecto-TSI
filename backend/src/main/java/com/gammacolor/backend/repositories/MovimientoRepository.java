package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Movimiento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface MovimientoRepository extends JpaRepository<Movimiento, Integer> {

    List<Movimiento> findByFechaMovimiento(LocalDateTime inicio, LocalDateTime fin);

    List<Movimiento> findByProductoCodProductoOrderByFechaMovimientoDesc(String codProducto);
}

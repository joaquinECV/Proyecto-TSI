package com.gammacolor.backend.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface MovimientoRepository extends JpaRepository<Movimiento, Intefer> {

    List<Movimiento> findByFechaMovimiento(LocalDateTime inicio, LocalDateTime fin);

    List<Movimiento> findByCodProductoOrderByFechaMovimientoDesc(String codProducto);
}

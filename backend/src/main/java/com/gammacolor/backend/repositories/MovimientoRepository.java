package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Movimiento;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface MovimientoRepository extends JpaRepository<Movimiento, Integer> {

    boolean existsByProductoIdProducto(Integer idProducto);

    @EntityGraph(attributePaths = {"producto", "usuario", "tipoMovimiento"})
    List<Movimiento> findAllByOrderByFechaMovimientoDescIdMovimientoDesc();

    @EntityGraph(attributePaths = {"producto", "usuario", "tipoMovimiento"})
    List<Movimiento> findTop5ByOrderByFechaMovimientoDescIdMovimientoDesc();

    @EntityGraph(attributePaths = {"producto", "usuario", "tipoMovimiento"})
    @Query("""
            SELECT m FROM Movimiento m
            WHERE (:codProducto = '' OR m.producto.codProducto = :codProducto)
              AND (:idTipoMovimiento = -1 OR m.tipoMovimiento.idTipoMovimiento = :idTipoMovimiento)
              AND m.fechaMovimiento >= :inicio
              AND m.fechaMovimiento <= :fin
            ORDER BY m.fechaMovimiento DESC, m.idMovimiento DESC
            """)
    List<Movimiento> buscarConFiltros(
            @Param("codProducto") String codProducto,
            @Param("idTipoMovimiento") Integer idTipoMovimiento,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin
    );
}
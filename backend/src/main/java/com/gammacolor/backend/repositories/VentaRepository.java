package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Venta;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VentaRepository extends JpaRepository<Venta, Integer> {

    @EntityGraph(attributePaths = {"usuario"})
    Optional<Venta> findByHashQr(String hashQr);

    @EntityGraph(attributePaths = {"usuario"})
    List<Venta> findAllByOrderByFechaHoraDesc();

    @EntityGraph(attributePaths = {"usuario"})
    List<Venta> findByEstadoVentaOrderByFechaHoraDesc(char estadoVenta);

    @EntityGraph(attributePaths = {"usuario"})
    List<Venta> findByFechaHoraBetweenOrderByFechaHoraDesc(LocalDateTime inicio, LocalDateTime fin);

    @EntityGraph(attributePaths = {"usuario"})
    List<Venta> findByFechaHoraBetweenAndEstadoVentaOrderByFechaHoraDesc(
            LocalDateTime inicio,
            LocalDateTime fin,
            char estadoVenta
    );

    long countByEstadoVenta(char estadoVenta);

    long countByFechaHoraBetweenAndEstadoVentaNot(
            LocalDateTime inicio,
            LocalDateTime fin,
            char estadoVentaExcluido
    );

    @Query("SELECT COALESCE(SUM(v.totalVenta), 0) FROM Venta v WHERE v.fechaHora BETWEEN :inicio AND :fin AND v.estadoVenta <> 'C'")
    BigDecimal sumarTotalVentasEntre(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);
}
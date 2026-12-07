package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.DetalleVenta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DetalleVentaRepository extends JpaRepository<DetalleVenta, Integer> {

    List<DetalleVenta> findByVentaIdVenta(Integer idVenta);
    Optional<DetalleVenta> findByVentaIdVentaAndProductoCodProducto(Integer idVenta, String codProducto);
    boolean existsByProductoIdProducto(Integer idProducto);
}
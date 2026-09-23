package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductoRepository  extends JpaRepository<Producto, String> {
    @Query("SELECT p FROM Producto p WHERE p.stockActual <= p.stockMinimo")
    List<Producto> findByProductosStockCritico();
}

package com.gammacolor.backend.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductoRepository  extends JpaRepository<Producto, String> {
    @Query("SELECT p FROM Producto p WHERE p.stockActual <= p.stockMinimo")

    List<Producto> findProductosConStockCritico();
}

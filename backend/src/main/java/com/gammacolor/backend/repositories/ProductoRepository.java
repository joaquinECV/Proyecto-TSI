package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Producto;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Integer> {

    @Override
    @EntityGraph(attributePaths = {"categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    List<Producto> findAll();

    @EntityGraph(attributePaths = {"categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    Optional<Producto> findByCodProducto(String codProducto);

    boolean existsByCodProducto(String codProducto);

    @EntityGraph(attributePaths = {"categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    @Query("SELECT p FROM Producto p WHERE p.stockActual <= p.stockMinimo")
    List<Producto> findByProductosStockCritico();

    @Query("""
            SELECT COALESCE(MAX(p.correlativoGrupo), 0)
            FROM Producto p
            WHERE p.categoria.idCategoria = :idCategoria
              AND ((:idTipoProducto IS NULL AND p.tipoProducto IS NULL) OR p.tipoProducto.idTipoProducto = :idTipoProducto)
              AND ((:idFormato IS NULL AND p.formato IS NULL) OR p.formato.idFormato = :idFormato)
              AND ((:idPantone IS NULL AND p.pantone IS NULL) OR p.pantone.idPantone = :idPantone)
            """)
    Integer findMaxCorrelativoGrupo(
            @Param("idCategoria") Integer idCategoria,
            @Param("idTipoProducto") Integer idTipoProducto,
            @Param("idFormato") Integer idFormato,
            @Param("idPantone") Integer idPantone
    );
}
package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.TipoProducto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TipoProductoRepository extends JpaRepository<TipoProducto, Integer> {
    List<TipoProducto> findByCategoriaIdCategoriaOrCategoriaIsNull(Integer idCategoria);
    Optional<TipoProducto> findByNombreIgnoreCase(String nombre);
}
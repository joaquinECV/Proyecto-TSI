package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.TipoMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TipoMovimientoRepository extends JpaRepository<TipoMovimiento, Integer> {
    Optional<TipoMovimiento> findByNombre(String nombre);
    Optional<TipoMovimiento> findByNombreIgnoreCase(String nombre);
}

package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Formato;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FormatoRepository extends JpaRepository<Formato, Integer> {
    Optional<Formato> findByCodigoIgnoreCase(String codigo);
    Optional<Formato> findByNombreIgnoreCase(String nombre);
}
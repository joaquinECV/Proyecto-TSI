package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Pantone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PantoneRepository extends JpaRepository<Pantone, Integer> {
    Optional<Pantone> findByNombreIgnoreCase(String nombre);
    List<Pantone> findAllByOrderByIdPantoneAsc();
}
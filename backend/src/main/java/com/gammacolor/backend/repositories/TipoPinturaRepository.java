package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.TipoPintura;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TipoPinturaRepository extends JpaRepository<TipoPintura, Integer> {

    Optional<TipoPintura> findByNombre(String nombre);
}

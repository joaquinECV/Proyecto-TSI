package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByRut(String rut);

    List<Usuario> findByActivoTrue();
}

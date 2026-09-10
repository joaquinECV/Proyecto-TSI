package com.gammacolor.backend.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByRut(String rut);

    List<Usuario> findByActivo();
}

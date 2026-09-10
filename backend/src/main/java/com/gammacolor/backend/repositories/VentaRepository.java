package com.gammacolor.backend.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Integer> {

    Optional<Venta> findByHashQr(String hashQr);

    List<Venta> findByEstadoVentaIn(List<String> estados);
}

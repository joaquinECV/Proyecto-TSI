package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.Venta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VentaRepository extends JpaRepository<Venta, Integer> {

    Optional<Venta> findByHashQr(String hashQr);

    List<Venta> findByEstadoVentaIn(List<String> estados);
}

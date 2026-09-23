package com.gammacolor.backend.repositories;


import com.gammacolor.backend.entities.ProductoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoPedidoRepository extends JpaRepository<ProductoPedido, Integer> {
    List<ProductoPedido> findByEstadoPedido(Character estadoPedido);
    //List<ProductoPedido> findByIdVenta(Integer idVenta);
}

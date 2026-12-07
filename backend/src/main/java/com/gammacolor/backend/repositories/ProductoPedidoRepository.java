package com.gammacolor.backend.repositories;

import com.gammacolor.backend.entities.ProductoPedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface ProductoPedidoRepository extends JpaRepository<ProductoPedido, Integer> {

    @EntityGraph(attributePaths = {"venta", "venta.usuario", "categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    List<ProductoPedido> findAllByOrderByIdPedidoDesc();

    @EntityGraph(attributePaths = {"venta", "venta.usuario", "categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    List<ProductoPedido> findByEstadoPedidoOrderByIdPedidoDesc(Character estadoPedido);

    @EntityGraph(attributePaths = {"venta", "venta.usuario", "categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    List<ProductoPedido> findByEstadoPedidoInOrderByIdPedidoDesc(Collection<Character> estados);

    @EntityGraph(attributePaths = {"categoria", "tipoProducto", "tipoPintura", "formato", "pantone"})
    List<ProductoPedido> findByVentaIdVenta(Integer idVenta);

    boolean existsByVentaIdVentaAndEstadoPedidoIn(Integer idVenta, Collection<Character> estados);

    long countByEstadoPedidoIn(Collection<Character> estados);

    long countByEstadoPedido(Character estadoPedido);
}
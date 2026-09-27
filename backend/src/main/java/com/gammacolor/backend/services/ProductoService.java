package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.entities.Producto;
import com.gammacolor.backend.repositories.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductoService {
    private final ProductoRepository productoRepository;

    @Transactional
    public List<ProductoResponse> obtenerTodosLosProductos(){
        List<Producto> productos = productoRepository.findAll();

        return productos.stream()
                .map(this::mapearProductosResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> obtenerProductosStockCritico(){
        List<Producto> todosLosProductos = productoRepository.findAll();

        return todosLosProductos.stream()
                .filter(p->p.getStockActual()<=p.getStockMinimo())
                .map(this::mapearProductosResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public Producto guardarProducto(Producto producto){
        return productoRepository.save(producto);
    }



    private ProductoResponse mapearProductosResponse(Producto producto){
        return new ProductoResponse(
                producto.getId(),
                producto.getSku(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getStockActual(),
                producto.getStockMinimo()
        );
    }
}

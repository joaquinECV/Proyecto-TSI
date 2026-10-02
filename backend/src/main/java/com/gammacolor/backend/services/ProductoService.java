package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.request.ProductoRequest;
import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.entities.Categoria;
import com.gammacolor.backend.entities.Producto;
import com.gammacolor.backend.repositories.CategoriaRepository;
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
    private final CategoriaRepository categoriaRepository;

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
    public void eliminarProducto(String cod_producto){
        if (productoRepository.existsById(cod_producto)) {
            productoRepository.deleteById(cod_producto);
        } else {
            throw new RuntimeException("El producto no existe");
        }
    }

    @Transactional
    public ProductoResponse guardarProducto(ProductoRequest request){

        if (productoRepository.existsById(request.codProducto())) {
            throw new RuntimeException("Error: El código de producto '" + request.codProducto() + "' ya está registrado en el sistema.");
        }
        Categoria categoria = categoriaRepository.findById(request.idCategoria())
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));

        Producto producto = Producto.builder()
                .codProducto(request.codProducto())
                .descripcion(request.descripcion())
                .categoria(categoria)
                .precio(request.precio())
                .stockActual(request.stockActual())
                .stockMinimo(request.stockMinimo())
                .build();

        Producto productoGuardado = productoRepository.save(producto);
        return mapearProductosResponse(productoGuardado);
    }
    @Transactional
    public ProductoResponse actualizarProducto(String codProducto, ProductoRequest request) {
        Producto productoExistente = productoRepository.findById(codProducto)
                .orElseThrow(() -> new RuntimeException("El producto no existe"));

        Categoria categoria = categoriaRepository.findById(request.idCategoria())
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));

        productoExistente.setDescripcion(request.descripcion());
        productoExistente.setPrecio(request.precio());
        productoExistente.setStockActual(request.stockActual());
        productoExistente.setStockMinimo(request.stockMinimo());
        productoExistente.setCategoria(categoria);

        Producto productoActualizado = productoRepository.save(productoExistente);
        return mapearProductosResponse(productoActualizado);
    }

    private ProductoResponse mapearProductosResponse(Producto producto){
        return new ProductoResponse(
                producto.getCodProducto(),
                producto.getDescripcion(),
                producto.getCategoria() != null ? producto.getCategoria().getIdCategoria() : null,
                producto.getCategoria() != null ? producto.getCategoria().getNombre() : null,
                producto.getPrecio(),
                producto.getStockActual(),
                producto.getStockMinimo()
        );
    }


}

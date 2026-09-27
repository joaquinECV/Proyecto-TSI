package com.gammacolor.backend.controllers;


import com.gammacolor.backend.entities.Producto;
import com.gammacolor.backend.services.ProductoService;
import com.gammacolor.backend.dto.response.ProductoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {
    private final ProductoService productoService;

    @GetMapping()
    public ResponseEntity<List<ProductoResponse>> listarProducto(){
        return ResponseEntity.ok(productoService.obtenerTodosLosProductos());
    }
    @GetMapping("/alertas/stock-critico")
    public ResponseEntity<List<ProductoResponse>> listarStockCritico(){
        return ResponseEntity.ok(productoService.obtenerProductosStockCritico());
    }
    @PostMapping
    public ResponseEntity<Producto> crearProducto(@RequestBody Producto producto){
        try {
            Producto nuevoProducto = productoService.guardarProducto(producto);
            return ResponseEntity.status(HttpStatus.CREATED).body(nuevoProducto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

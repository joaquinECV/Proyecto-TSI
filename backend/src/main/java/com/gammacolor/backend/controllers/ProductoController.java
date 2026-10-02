package com.gammacolor.backend.controllers;


import com.gammacolor.backend.dto.request.ProductoRequest;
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
    public ResponseEntity<ProductoResponse> crearProducto(@RequestBody ProductoRequest request){
        try {
            ProductoResponse nuevoProducto = productoService.guardarProducto(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(nuevoProducto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    @DeleteMapping("/{cod_producto}")
    public ResponseEntity<Void> eliminarProducto(@PathVariable String cod_producto) {
        try {
            productoService.eliminarProducto(cod_producto);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    @PutMapping("/{cod_producto}")
    public ResponseEntity<ProductoResponse> actualizarProducto(
            @PathVariable String cod_producto,
            @RequestBody ProductoRequest request) {

        try {
            ProductoResponse productoActualizado = productoService.actualizarProducto(cod_producto, request);
            return ResponseEntity.ok(productoActualizado);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

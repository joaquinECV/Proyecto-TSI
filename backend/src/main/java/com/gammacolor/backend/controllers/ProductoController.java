package com.gammacolor.backend.controllers;


import com.gammacolor.backend.services.ProductoService;
import com.gammacolor.backend.dto.response.ProductoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}

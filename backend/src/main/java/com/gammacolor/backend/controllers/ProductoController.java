package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.ProductoRequest;
import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.services.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    public ResponseEntity<?> listarProductos() {
        return ResponseEntity.ok(productoService.obtenerTodosLosProductos());
    }

    @GetMapping("/alertas/stock-critico")
    public ResponseEntity<?> listarStockCritico() {
        return ResponseEntity.ok(productoService.obtenerProductosStockCritico());
    }

    @GetMapping("/preview-codigo")
    public ResponseEntity<?> previsualizarCodigo(
            @RequestParam Integer idCategoria,
            @RequestParam(required = false) Integer idTipoProducto,
            @RequestParam(required = false) Integer idFormato,
            @RequestParam(required = false) Integer idPantone
    ) {
        String codigo = productoService.previsualizarCodigo(idCategoria, idTipoProducto, idFormato, idPantone);
        return ResponseEntity.ok(Map.of("codProducto", codigo));
    }

    @PostMapping
    public ResponseEntity<?> crearProducto(@Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.guardarProducto(request));
    }

    @PutMapping("/{idProducto}")
    public ResponseEntity<?> actualizarProducto(
            @PathVariable Integer idProducto,
            @Valid @RequestBody ProductoRequest request
    ) {
        return ResponseEntity.ok(productoService.actualizarProducto(idProducto, request));
    }

    @DeleteMapping("/{idProducto}")
    public ResponseEntity<?> eliminarProducto(@PathVariable Integer idProducto) {
        productoService.eliminarProducto(idProducto);
        return ResponseEntity.noContent().build();
    }
}
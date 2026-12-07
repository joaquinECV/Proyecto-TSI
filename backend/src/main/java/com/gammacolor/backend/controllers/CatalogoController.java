package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.PantoneRequest;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.services.CatalogoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalogos")
@RequiredArgsConstructor
public class CatalogoController {
    private final CatalogoService catalogoService;

    @GetMapping({"/tipos-movimineto", "/tipos-movimiento"})
    public ResponseEntity<List<TipoMovimiento>> listarTiposMovimiento() {
        return ResponseEntity.ok(catalogoService.obtenerTiposMovimiento());
    }

    @GetMapping("/categorias-producto")
    public ResponseEntity<List<Categoria>> listarCategorias() {
        return ResponseEntity.ok(catalogoService.obtenerCategorias());
    }

    @GetMapping("/tipos-producto")
    public ResponseEntity<List<TipoProducto>> listarTiposProducto(
            @RequestParam(required = false) Integer idCategoria
    ) {
        return ResponseEntity.ok(catalogoService.obtenerTiposProducto(idCategoria));
    }

    @GetMapping("/formatos")
    public ResponseEntity<List<Formato>> listarFormatos() {
        return ResponseEntity.ok(catalogoService.obtenerFormatos());
    }

    @GetMapping("/pantones")
    public ResponseEntity<List<Pantone>> listarPantones() {
        return ResponseEntity.ok(catalogoService.obtenerPantones());
    }

    @PostMapping("/pantones")
    public ResponseEntity<Pantone> crearOBuscarPantone(@Valid @RequestBody PantoneRequest request) {
        return ResponseEntity.ok(catalogoService.buscarOCrearPantone(request));
    }
    @GetMapping("/tipos-pintura")
    public ResponseEntity<List<TipoPintura>> listarTiposPintura() {
        return ResponseEntity.ok(catalogoService.obtenerTiposPintura());
    }
}
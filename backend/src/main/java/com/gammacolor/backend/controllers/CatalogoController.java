package com.gammacolor.backend.controllers;


import com.gammacolor.backend.entities.Categoria;
import com.gammacolor.backend.services.CatalogoService;
import com.gammacolor.backend.entities.TipoMovimiento;
import com.gammacolor.backend.entities.TipoPintura;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalogos")
@RequiredArgsConstructor
public class CatalogoController {
    private final CatalogoService catalogoService;

    @GetMapping("/tipos-movimineto")
    public ResponseEntity<List<TipoMovimiento>> listarTiposMovimiento(){
        return ResponseEntity.ok(catalogoService.obtenerTiposMovimiento());
    }

    @GetMapping("/tipos-pintura")
    public ResponseEntity<List<TipoPintura>> listarTiposPintura(){
        return ResponseEntity.ok(catalogoService.obtenerTiposPintura());
    }
    @GetMapping("/categorias-producto")
    public ResponseEntity<List<Categoria>> listarCategorias(){
        return ResponseEntity.ok(catalogoService.obtenerCategoria());
    }
}

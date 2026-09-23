package com.gammacolor.backend.controllers;

import com.gammacolor.backend.services.MovimientoService;
import com.gammacolor.backend.dto.response.MovimientoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;


@RestController
@RequestMapping("/api/movimientos")
@RequiredArgsConstructor
public class MovimientoController {
    private final MovimientoService moviminetoService;

    @GetMapping
    public ResponseEntity<List<MovimientoResponse>> listarHistorialMovimiento() {
        return ResponseEntity.ok(moviminetoService.obtenerHistorial());
    }
}

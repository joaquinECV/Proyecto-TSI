package com.gammacolor.backend.controllers;


import com.gammacolor.backend.services.VentaService;
import com.gammacolor.backend.dto.request.CrearVentaRequest;
import com.gammacolor.backend.dto.response.VentaResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
public class VentaController {
    private final VentaService ventaService;

    @PostMapping
    public ResponseEntity<VentaResponse> registrarVenta(@Valid @RequestBody CrearVentaRequest request){
        VentaResponse response = ventaService.registrarVenta(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    public ResponseEntity<List<VentaResponse>> listarTodarVentas(){
        return ResponseEntity.ok(ventaService.obtenerTodasVentas());
    }
}

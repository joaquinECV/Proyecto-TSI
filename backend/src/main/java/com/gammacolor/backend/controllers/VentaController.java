package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.CrearVentaRequest;
import com.gammacolor.backend.dto.response.QrResponse;
import com.gammacolor.backend.dto.response.VentaResponse;
import com.gammacolor.backend.services.QrService;
import com.gammacolor.backend.services.VentaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
public class VentaController {

    private final VentaService ventaService;
    private final QrService qrService;

    @PostMapping
    public ResponseEntity<VentaResponse> registrarVenta(@Valid @RequestBody CrearVentaRequest request) {
        VentaResponse response = ventaService.registrarVenta(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<VentaResponse>> listarVentas(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) String estado
    ) {
        return ResponseEntity.ok(ventaService.obtenerVentasFiltradas(desde, hasta, estado));
    }

    @GetMapping("/{idVenta}")
    public ResponseEntity<VentaResponse> obtenerVentaPorId(@PathVariable Integer idVenta) {
        return ResponseEntity.ok(ventaService.obtenerVentaPorId(idVenta));
    }

    @PatchMapping("/{idVenta}/cancelar")
    public ResponseEntity<VentaResponse> cancelarVenta(@PathVariable Integer idVenta) {
        return ResponseEntity.ok(ventaService.cancelarVenta(idVenta));
    }

    @GetMapping("/qr/{hashQr}")
    public ResponseEntity<QrResponse> obtenerQrVenta(@PathVariable String hashQr) {
        String qrBase64 = qrService.generarCodigoQrBase64(hashQr, 260, 260);
        return ResponseEntity.ok(new QrResponse(hashQr, qrBase64));
    }
}
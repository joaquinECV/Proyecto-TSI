package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.DespachoRequest;
import com.gammacolor.backend.dto.request.MermaRequest;
import com.gammacolor.backend.dto.response.DespachoResponse;
import com.gammacolor.backend.dto.response.MermaResponse;
import com.gammacolor.backend.dto.response.OrdenQrResponse;
import com.gammacolor.backend.services.BodegaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bodega")
@RequiredArgsConstructor
public class BodegaController {

    private final BodegaService bodegaService;

    @GetMapping("/pendientes")
    public ResponseEntity<List<OrdenQrResponse>> listarOrdenesPendientes() {
        return ResponseEntity.ok(bodegaService.listarOrdenesPendientesDespacho());
    }

    @GetMapping("/orden/{hashQr}")
    public ResponseEntity<OrdenQrResponse> consultaOrdenPorQr(@PathVariable String hashQr) {
        return ResponseEntity.ok(bodegaService.obtenerOrdenPorQr(hashQr));
    }

    @GetMapping("/orden/venta/{idVenta}")
    public ResponseEntity<OrdenQrResponse> consultaOrdenPorIdVenta(@PathVariable Integer idVenta) {
        return ResponseEntity.ok(bodegaService.obtenerOrdenPorIdVenta(idVenta));
    }

    @PostMapping("/despacho")
    public ResponseEntity<DespachoResponse> registrarDespacho(@Valid @RequestBody DespachoRequest request) {
        return ResponseEntity.ok(bodegaService.procesarDespacho(request));
    }

    @PostMapping({"/merma", "/ajuste-stock"})
    public ResponseEntity<MermaResponse> registrarMerma(@Valid @RequestBody MermaRequest request) {
        return ResponseEntity.ok(bodegaService.registrarMerma(request));
    }
}
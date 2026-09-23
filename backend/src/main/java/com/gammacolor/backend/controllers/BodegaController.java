package com.gammacolor.backend.controllers;

import com.gammacolor.backend.services.BodegaService;
import com.gammacolor.backend.dto.request.DespachoRequest;
import com.gammacolor.backend.dto.request.MermaRequest;
import com.gammacolor.backend.dto.response.OrdenQrResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bodega")
@RequiredArgsConstructor
public class BodegaController {
    private final BodegaService bodegaService;

    @GetMapping("/orden/{hashQr}")
    public ResponseEntity<OrdenQrResponse> consutlaOrdenPorQr(@PathVariable String hashQr){
        OrdenQrResponse response = bodegaService.obtenerOrdenPorQr(hashQr);
        return ResponseEntity.ok(response);
    }
    @PostMapping("/despacho")
    public ResponseEntity<String> registrarDespacho(@Valid @RequestBody DespachoRequest request){
        bodegaService.procesarDespacho(request);
        return ResponseEntity.ok("Despacho registrado correctamente y stock actualizado");
    }
    @PostMapping("/merma")
    public ResponseEntity<String> registrarMerma(@Valid @RequestBody MermaRequest request){
        bodegaService.registrarMerma(request);
        return ResponseEntity.ok("Merma registrada correctamente");
    }
}

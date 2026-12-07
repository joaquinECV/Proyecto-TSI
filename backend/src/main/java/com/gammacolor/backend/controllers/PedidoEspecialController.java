package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.ActualizarEstadoPedidoRequest;
import com.gammacolor.backend.dto.response.PedidoEspecialResponse;
import com.gammacolor.backend.services.PedidoEspecialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos-especiales")
@RequiredArgsConstructor
public class PedidoEspecialController {

    private final PedidoEspecialService pedidoEspecialService;

    @GetMapping
    public ResponseEntity<List<PedidoEspecialResponse>> listarTodosPedidos(
            @RequestParam(required = false) String estado
    ) {
        return ResponseEntity.ok(pedidoEspecialService.listarPedidos(estado));
    }

    @GetMapping("/pendiente")
    public ResponseEntity<List<PedidoEspecialResponse>> listarPedidosPendientes() {
        return ResponseEntity.ok(pedidoEspecialService.obtenerPedidosPendientes());
    }

    @PatchMapping("/{idPedido}/estado")
    public ResponseEntity<PedidoEspecialResponse> actualizarEstadoPedido(
            @PathVariable Integer idPedido,
            @Valid @RequestBody ActualizarEstadoPedidoRequest request
    ) {
        return ResponseEntity.ok(pedidoEspecialService.actualizarEstado(idPedido, request.estado()));
    }

    @PatchMapping("/{idPedido}/listo")
    public ResponseEntity<PedidoEspecialResponse> pedidoListo(@PathVariable Integer idPedido) {
        return ResponseEntity.ok(pedidoEspecialService.pedidoListo(idPedido));
    }
}
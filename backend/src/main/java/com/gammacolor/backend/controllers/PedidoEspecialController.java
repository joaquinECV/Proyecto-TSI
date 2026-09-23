package com.gammacolor.backend.controllers;


import com.gammacolor.backend.services.PedidoEspecialService;
import com.gammacolor.backend.dto.response.PedidoEspecialResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos-especiales")
@RequiredArgsConstructor
public class PedidoEspecialController {
    private final PedidoEspecialService pedidoEspecialService;

    @GetMapping("/pendiente")
    public ResponseEntity<List<PedidoEspecialResponse>> listarPedidosPendientes(){
        return ResponseEntity.ok(pedidoEspecialService.obtenerPedidosPendientes());
    }

    @GetMapping("/{idPedido}/listo")
    public ResponseEntity<String> pedidoListo(@PathVariable Integer idPedido){
        pedidoEspecialService.pedidoListo(idPedido);
        return ResponseEntity.ok("Pedido actualizado: 'Listo para retiro'.");
    }
}

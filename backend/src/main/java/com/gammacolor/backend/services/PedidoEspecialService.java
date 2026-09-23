package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.response.PedidoEspecialResponse;
import com.gammacolor.backend.entities.ProductoPedido;
import com.gammacolor.backend.repositories.ProductoPedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PedidoEspecialService {
    private final ProductoPedidoRepository productoPedidoRepository;

    @Transactional(readOnly = true)
    public List<PedidoEspecialResponse> obtenerPedidosPendientes(){
        List<ProductoPedido> pedidosPendientes = productoPedidoRepository.findByEstadoPedido('S');

        return pedidosPendientes.stream()
                .map(p->new PedidoEspecialResponse(
                        p.getIdPedido(),
                        p.getVenta().getIdVenta(),
                        p.getTipoPintura().getNombre(),
                        p.getDescripcionColor(),
                        p.getCantidad(),
                        p.getEstadoPedido()
                )).collect(Collectors.toList());
    }


    @Transactional
    public void pedidoListo(Integer idPedido){
        ProductoPedido pedido = productoPedidoRepository.findById(idPedido).orElseThrow(()->new RuntimeException("Pedido no encontrado"));

        if(pedido.getEstadoPedido() != null && pedido.getEstadoPedido() == 'L'){
            throw new RuntimeException("Este pedido ya esta marcado como 'listo'");
        }

        pedido.setEstadoPedido('L');
        productoPedidoRepository.save(pedido);
    }
}












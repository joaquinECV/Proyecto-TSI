package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.CrearVentaRequest;
import com.gammacolor.backend.dto.response.VentaResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VentaService {

    private final VentaRepository ventaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final TipoPinturaRepository tipoPinturaRepository;
    private final ProductoPedidoRepository productoPedidoRepository;

    @Transactional
    public VentaResponse registrarVenta(CrearVentaRequest request){
        Usuario vendedor = usuarioRepository.findById(request.idUsuario()).orElseThrow(()->new RuntimeException("Vendedor no encontrado"));

        Venta nuevaVenta = Venta.builder()
                .usuario(vendedor)
                .fechaHora(LocalDateTime.now())
                .estadoVenta('P')
                .hashQr(generarHashQr())
                .totalVenta(BigDecimal.ZERO)
                .build();
        Venta ventaGuardada = ventaRepository.save(nuevaVenta);
        BigDecimal totalCalculado = BigDecimal.ZERO;

        if(request.productosFisicos() != null && !request.productosFisicos().isEmpty()){
            for(var item : request.productosFisicos()){
                Producto producto = productoRepository.findById(item.codProducto()).orElseThrow(()->new RuntimeException("Producto no existe "+ item.codProducto()));
                DetalleVenta detalle = DetalleVenta.builder()
                        .venta(ventaGuardada)
                        .producto(producto)
                        .cantidadSolicitada(item.cantidadSolicitada())
                        .cantidadEntregada((short)0)
                        .build();
                detalleVentaRepository.save(detalle);

                BigDecimal subTotal = producto.getPrecio().multiply(BigDecimal.valueOf(item.cantidadSolicitada()));
                totalCalculado = totalCalculado.add(subTotal);
            }
        }
        if (request.pedidosEspeciales() != null && !request.pedidosEspeciales().isEmpty()){
            for(var pedidoEsp : request.pedidosEspeciales()){
                TipoPintura tipoPintura = tipoPinturaRepository.findById(pedidoEsp.idTipoPintura()).orElseThrow(()->new RuntimeException("Tipo de puntura no existe"));

                ProductoPedido nuevoPedido = ProductoPedido.builder()
                        .venta(ventaGuardada)
                        .tipoPintura(tipoPintura)
                        .descripcionColor(pedidoEsp.descripcionColor())
                        .cantidad(pedidoEsp.cantidad())
                        .estadoPedido('S')
                        .build();
                productoPedidoRepository.save(nuevoPedido);
            }
        }
        ventaGuardada.setTotalVenta(totalCalculado);
        ventaRepository.save(ventaGuardada);

        return new VentaResponse(
                ventaGuardada.getIdVenta(),
                vendedor.getNombreCompleto(),
                ventaGuardada.getFechaHora(),
                ventaGuardada.getTotalVenta(),
                ventaGuardada.getHashQr(),
                ventaGuardada.getEstadoVenta()
        );
    }
    @Transactional(readOnly = true)
    public List<VentaResponse> obtenerTodasVentas() {
        List<Venta> ventas = ventaRepository.findAll();

        return ventas.stream()
                .map(venta -> new VentaResponse(
                        venta.getIdVenta(),
                        venta.getUsuario().getNombreCompleto(),
                        venta.getFechaHora(),
                        venta.getTotalVenta(),
                        venta.getHashQr(),
                        venta.getEstadoVenta()
                ))
                .toList();
    }

    private String generarHashQr(){
        return UUID.randomUUID().toString().replace("-","")+ System.currentTimeMillis();
    }
}















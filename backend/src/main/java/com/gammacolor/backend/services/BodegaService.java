package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.DespachoRequest;
import com.gammacolor.backend.dto.request.MermaRequest;
import com.gammacolor.backend.dto.response.DetalleRetiroResponse;
import com.gammacolor.backend.dto.response.OrdenQrResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class BodegaService {

    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final ProductoRepository productoRepository;
    private final MovimientoRepository movimientoRepository;
    private final UsuarioRepository usuarioRepository;
    private final TipoMovimientoRepository tipoMovimientoRepository;

    @Transactional(readOnly = true)
    public OrdenQrResponse obtenerOrdenPorQr(String hashQr){
        Venta venta = ventaRepository.findByHashQr(hashQr).orElseThrow(()->new RuntimeException("Codigo QR inválido"));

        List<DetalleVenta> detalles = detalleVentaRepository.findByVentaIdVenta(venta.getIdVenta());

        List<DetalleRetiroResponse> productosFisicos = detalles.stream().map(d -> new DetalleRetiroResponse(
                d.getProducto().getCodProducto(),
                d.getProducto().getDescripcion(),
                d.getCantidadSolicitada(),
                d.getCantidadEntregada()
        )).collect(Collectors.toList());
        return new OrdenQrResponse(
                venta.getHashQr(),
                venta.getEstadoVenta(),
                venta.getUsuario().getNombreCompleto(),
                productosFisicos
        );
    }

    @Transactional
    public void procesarDespacho(DespachoRequest request){
        Venta venta = ventaRepository.findByHashQr(request.hashQr()).orElseThrow(()->new RuntimeException("Venta no encontrada"));
        Usuario operario = usuarioRepository.findById(request.idOperario()).orElseThrow(()->new RuntimeException("Operario no encontrado"));
        TipoMovimiento tipoMov = tipoMovimientoRepository.findById(1).orElseThrow(()->new RuntimeException("Tipo de movimiento no encontrardo"));

        boolean despachoCompleto = true;

        for(var item : request.productosEntregados()){
            DetalleVenta detalle = detalleVentaRepository.findByVentaIdVentaAndProductoCodProducto(venta.getIdVenta(), item.codProducto())
                    .orElseThrow(()->new RuntimeException("Producto no pertenece a esta venta"));

            if (item.cantidadEntregada() > 0){
                short nuevaEntrega = (short) (detalle.getCantidadEntregada() + item.cantidadEntregada());
                detalle.setCantidadEntregada(nuevaEntrega);
                detalleVentaRepository.save(detalle);
                Producto producto = detalle.getProducto();
                producto.setStockActual((short)(producto.getStockActual()- item.cantidadEntregada()));
                productoRepository.save(producto);

                Movimiento movimiento = Movimiento.builder()
                        .producto(producto)
                        .usuario(operario)
                        .tipoMovimiento(tipoMov)
                        .cantidadAfectada((short)-item.cantidadEntregada())
                        .fechaMovimiento(LocalDateTime.now())
                        .build();
                movimientoRepository.save(movimiento);
            }

            if(detalle.getCantidadEntregada() < detalle.getCantidadSolicitada()){
                despachoCompleto = false;
            }
        }
        if(despachoCompleto){
            venta.setEstadoVenta('E');
            ventaRepository.save(venta);
        }
    }

    @Transactional
    public void registrarMerma(MermaRequest request){
        Producto producto = productoRepository.findById(request.codProducto()).orElseThrow(()->new RuntimeException("Producto no encontrado"));
        Usuario responsable = usuarioRepository.findById(request.idUsuario()).orElseThrow(()->new RuntimeException("Operario no encontrado"));
        TipoMovimiento tipoMerma = tipoMovimientoRepository.findById(request.idTipoMovimineto()).orElseThrow(()->new RuntimeException("Tipo de movimiento inválido"));

        producto.setStockActual((short)(producto.getStockActual()-request.cantidad()));
        productoRepository.save(producto);

        Movimiento merma = Movimiento.builder()
                .producto(producto)
                .usuario(responsable)
                .tipoMovimiento(tipoMerma)
                .cantidadAfectada((short) -request.cantidad())
                .fechaMovimiento(LocalDateTime.now())
                .build();
        movimientoRepository.save(merma);
    }

}















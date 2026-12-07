package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.response.PedidoEspecialResponse;
import com.gammacolor.backend.entities.DetalleVenta;
import com.gammacolor.backend.entities.ProductoPedido;
import com.gammacolor.backend.entities.Venta;
import com.gammacolor.backend.model.EstadoPedidoEspecial;
import com.gammacolor.backend.repositories.DetalleVentaRepository;
import com.gammacolor.backend.repositories.ProductoPedidoRepository;
import com.gammacolor.backend.repositories.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoEspecialService {

    private final ProductoPedidoRepository productoPedidoRepository;
    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleVentaRepository;

    @Transactional(readOnly = true)
    public List<PedidoEspecialResponse> listarPedidos(String estadoFiltro) {
        List<ProductoPedido> pedidos;

        if (estadoFiltro != null && !estadoFiltro.isBlank()) {
            EstadoPedidoEspecial estado = parsearEstado(estadoFiltro);
            pedidos = productoPedidoRepository.findByEstadoPedidoOrderByIdPedidoDesc(estado.getCodigo());
        } else {
            pedidos = productoPedidoRepository.findAllByOrderByIdPedidoDesc();
        }

        return pedidos.stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoEspecialResponse> obtenerPedidosPendientes() {
        return productoPedidoRepository
                .findByEstadoPedidoInOrderByIdPedidoDesc(List.of('S', 'P'))
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional
    public PedidoEspecialResponse actualizarEstado(Integer idPedido, String nuevoEstadoTexto) {
        ProductoPedido pedido = productoPedidoRepository.findById(idPedido)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pedido especial no encontrado con ID: " + idPedido
                ));

        if (pedido.getVenta() != null && pedido.getVenta().getEstadoVenta() == 'C') {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede modificar un pedido cuya venta fue cancelada."
            );
        }

        EstadoPedidoEspecial estadoActual = EstadoPedidoEspecial.fromCodigo(pedido.getEstadoPedido());
        EstadoPedidoEspecial estadoDestino = parsearEstado(nuevoEstadoTexto);

        if (estadoActual == estadoDestino) {
            return mapearAResponse(pedido);
        }

        validarTransicion(estadoActual, estadoDestino);

        pedido.setEstadoPedido(estadoDestino.getCodigo());
        ProductoPedido guardado = productoPedidoRepository.save(pedido);

        sincronizarEstadoVenta(guardado.getVenta());

        return mapearAResponse(guardado);
    }

    @Transactional
    public PedidoEspecialResponse pedidoListo(Integer idPedido) {
        return actualizarEstado(idPedido, EstadoPedidoEspecial.LISTO.name());
    }

    private void sincronizarEstadoVenta(Venta venta) {
        if (venta == null || venta.getEstadoVenta() != 'P') {
            return;
        }

        List<DetalleVenta> detalles = detalleVentaRepository.findByVentaIdVenta(venta.getIdVenta());
        List<ProductoPedido> pedidos = productoPedidoRepository.findByVentaIdVenta(venta.getIdVenta());

        boolean fisicosCompletos = detalles.stream()
                .allMatch(d -> d.getCantidadEntregada() != null && d.getCantidadEntregada() >= d.getCantidadSolicitada());

        boolean especialesCerrados = pedidos.stream()
                .allMatch(p -> p.getEstadoPedido() != null &&
                        (p.getEstadoPedido() == EstadoPedidoEspecial.DESPACHADO.getCodigo() ||
                                p.getEstadoPedido() == EstadoPedidoEspecial.CANCELADO.getCodigo()));

        if (!fisicosCompletos || !especialesCerrados) {
            return;
        }

        boolean huboAlgunDespacho = detalles.stream().anyMatch(d -> d.getCantidadEntregada() != null && d.getCantidadEntregada() > 0)
                || pedidos.stream().anyMatch(p -> p.getEstadoPedido() != null && p.getEstadoPedido() == EstadoPedidoEspecial.DESPACHADO.getCodigo());

        venta.setEstadoVenta(huboAlgunDespacho ? 'E' : 'C');
        ventaRepository.save(venta);
    }

    private EstadoPedidoEspecial parsearEstado(String valor) {
        try {
            return EstadoPedidoEspecial.fromTexto(valor);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    private void validarTransicion(EstadoPedidoEspecial actual, EstadoPedidoEspecial destino) {
        boolean esValida = switch (actual) {
            case PENDIENTE -> destino == EstadoPedidoEspecial.EN_PREPARACION
                    || destino == EstadoPedidoEspecial.LISTO
                    || destino == EstadoPedidoEspecial.CANCELADO;
            case EN_PREPARACION -> destino == EstadoPedidoEspecial.LISTO
                    || destino == EstadoPedidoEspecial.PENDIENTE
                    || destino == EstadoPedidoEspecial.CANCELADO;
            case LISTO -> destino == EstadoPedidoEspecial.EN_PREPARACION
                    || destino == EstadoPedidoEspecial.DESPACHADO;
            case DESPACHADO, CANCELADO -> false;
        };
        if (!esValida) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Transición no permitida: " + actual.getEtiqueta() + " -> " + destino.getEtiqueta()
            );
        }
    }

    public PedidoEspecialResponse mapearAResponse(ProductoPedido p) {
        EstadoPedidoEspecial estado = EstadoPedidoEspecial.fromCodigo(p.getEstadoPedido());

        Integer idTipo = p.getTipoPintura() != null
                ? p.getTipoPintura().getIdTipoPintura()
                : (p.getTipoProducto() != null ? p.getTipoProducto().getIdTipoProducto() : null);

        String nombreTipo = p.getTipoPintura() != null
                ? p.getTipoPintura().getNombre()
                : (p.getTipoProducto() != null ? p.getTipoProducto().getNombre() : "Pedido Especial");

        int codTipo = idTipo != null ? idTipo : 0;
        String codFmt = p.getFormato() != null ? p.getFormato().getCodigo().toUpperCase() : "00";
        int codPan = p.getPantone() != null ? p.getPantone().getIdPantone() : 0;
        String codigoEspecificacion = String.format("%02d-%s-%03d", codTipo, codFmt, codPan);

        return new PedidoEspecialResponse(
                p.getIdPedido(),
                p.getVenta() != null ? p.getVenta().getIdVenta() : null,
                p.getVenta() != null ? p.getVenta().getHashQr() : null,
                codigoEspecificacion,
                idTipo,
                nombreTipo,
                p.getFormato() != null ? p.getFormato().getIdFormato() : null,
                p.getFormato() != null ? p.getFormato().getCodigo() : null,
                p.getFormato() != null ? p.getFormato().getNombre() : null,
                p.getPantone() != null ? p.getPantone().getIdPantone() : null,
                p.getPantone() != null ? p.getPantone().getNombre() : null,
                p.getPantone() != null ? p.getPantone().getHex() : null,
                p.getCantidad(),
                p.getPrecioUnitario(),
                estado.getCodigo(),
                estado.name(),
                estado.getEtiqueta(),
                p.getVenta() != null ? p.getVenta().getFechaHora() : null,
                (p.getVenta() != null && p.getVenta().getUsuario() != null)
                        ? p.getVenta().getUsuario().getNombreCompleto()
                        : "Sistema"
        );
    }
}
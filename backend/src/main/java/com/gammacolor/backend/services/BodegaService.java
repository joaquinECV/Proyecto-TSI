package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.DespachoRequest;
import com.gammacolor.backend.dto.request.MermaRequest;
import com.gammacolor.backend.dto.response.*;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.model.EstadoPedidoEspecial;
import com.gammacolor.backend.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BodegaService {

    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final ProductoPedidoRepository productoPedidoRepository;
    private final ProductoRepository productoRepository;
    private final MovimientoRepository movimientoRepository;
    private final UsuarioRepository usuarioRepository;
    private final TipoMovimientoRepository tipoMovimientoRepository;
    private final PedidoEspecialService pedidoEspecialService;

    @Transactional(readOnly = true)
    public OrdenQrResponse obtenerOrdenPorQr(String hashQr) {
        Venta venta = ventaRepository.findByHashQr(hashQr.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Código QR inválido o venta no encontrada"
                ));
        return construirOrdenQrResponse(venta);
    }

    @Transactional(readOnly = true)
    public OrdenQrResponse obtenerOrdenPorIdVenta(Integer idVenta) {
        Venta venta = ventaRepository.findById(idVenta)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Venta no encontrada con ID: " + idVenta
                ));
        return construirOrdenQrResponse(venta);
    }

    @Transactional(readOnly = true)
    public List<OrdenQrResponse> listarOrdenesPendientesDespacho() {
        return ventaRepository.findByEstadoVentaOrderByFechaHoraDesc('P')
                .stream()
                .map(this::construirOrdenQrResponse)
                .toList();
    }

    @Transactional
    public DespachoResponse procesarDespacho(DespachoRequest request) {
        Venta venta = ventaRepository.findByHashQr(request.hashQr().trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Venta no encontrada para el QR proporcionado"
                ));

        if (venta.getEstadoVenta() == 'E') {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La venta #" + venta.getIdVenta() + " ya fue despachada en su totalidad."
            );
        }

        if (venta.getEstadoVenta() == 'C') {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La venta #" + venta.getIdVenta() + " se encuentra cancelada y no puede ser despachada."
            );
        }

        Usuario operario = resolverOperario(request.idOperario());
        TipoMovimiento tipoSalida = tipoMovimientoRepository.findByNombreIgnoreCase("SALIDA")
                .or(() -> tipoMovimientoRepository.findById(1))
                .orElseGet(() -> tipoMovimientoRepository.save(
                        TipoMovimiento.builder()
                                .nombre("SALIDA")
                                .descripcion("Salida de inventario por despacho de venta")
                                .build()
                ));

        boolean huboMovimientoFisico = false;

        if (request.productosEntregados() != null) {
            Map<String, Integer> entregasPorProducto = new LinkedHashMap<>();
            for (var item : request.productosEntregados()) {
                if (item.codProducto() == null || item.codProducto().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El código de producto es obligatorio.");
                }
                if (item.cantidadEntregada() == null || item.cantidadEntregada() < 0) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "La cantidad entregada no puede ser negativa para " + item.codProducto()
                    );
                }
                if (item.cantidadEntregada() > 0) {
                    entregasPorProducto.merge(item.codProducto().trim(), item.cantidadEntregada().intValue(), Integer::sum);
                }
            }

            for (var entry : entregasPorProducto.entrySet()) {
                String codProducto = entry.getKey();
                int cantidadAEntregar = entry.getValue();

                DetalleVenta detalle = detalleVentaRepository
                        .findByVentaIdVentaAndProductoCodProducto(venta.getIdVenta(), codProducto)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "El producto " + codProducto + " no pertenece a esta venta"
                        ));

                int pendienteEntrega = detalle.getCantidadSolicitada() - detalle.getCantidadEntregada();
                if (cantidadAEntregar > pendienteEntrega) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "La cantidad a entregar (" + cantidadAEntregar + ") supera lo pendiente (" +
                                    pendienteEntrega + ") para " + detalle.getProducto().getDescripcion()
                    );
                }

                Producto producto = detalle.getProducto();
                if (producto.getStockActual() < cantidadAEntregar) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Stock insuficiente en bodega para '" + producto.getDescripcion() +
                                    "'. Disponible: " + producto.getStockActual()
                    );
                }

                short nuevaEntrega = (short) (detalle.getCantidadEntregada() + cantidadAEntregar);
                detalle.setCantidadEntregada(nuevaEntrega);
                detalleVentaRepository.save(detalle);

                producto.setStockActual((short) (producto.getStockActual() - cantidadAEntregar));
                productoRepository.save(producto);

                Movimiento movimiento = Movimiento.builder()
                        .producto(producto)
                        .usuario(operario)
                        .tipoMovimiento(tipoSalida)
                        .cantidadAfectada((short) -cantidadAEntregar)
                        .fechaMovimiento(LocalDateTime.now())
                        .build();
                movimientoRepository.save(movimiento);
                huboMovimientoFisico = true;
            }
        }

        boolean entregarPedidos = request.entregarPedidosListos() == null || request.entregarPedidosListos();
        boolean huboEntregaEspecial = false;
        List<ProductoPedido> pedidosVenta = productoPedidoRepository.findByVentaIdVenta(venta.getIdVenta());

        if (entregarPedidos) {
            for (ProductoPedido pedido : pedidosVenta) {
                if (pedido.getEstadoPedido() != null && pedido.getEstadoPedido() == EstadoPedidoEspecial.LISTO.getCodigo()) {
                    pedido.setEstadoPedido(EstadoPedidoEspecial.DESPACHADO.getCodigo());
                    productoPedidoRepository.save(pedido);
                    huboEntregaEspecial = true;
                }
            }
        }

        if (!huboMovimientoFisico && !huboEntregaEspecial) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se registraron cantidades a entregar ni existen pedidos especiales listos para retiro."
            );
        }

        List<DetalleVenta> detallesActualizados = detalleVentaRepository.findByVentaIdVenta(venta.getIdVenta());
        boolean fisicosCompletos = detallesActualizados.stream()
                .allMatch(d -> d.getCantidadEntregada() >= d.getCantidadSolicitada());

        boolean especialesCompletos = pedidosVenta.stream()
                .allMatch(p -> p.getEstadoPedido() != null &&
                        (p.getEstadoPedido() == EstadoPedidoEspecial.DESPACHADO.getCodigo() ||
                                p.getEstadoPedido() == EstadoPedidoEspecial.CANCELADO.getCodigo()));

        boolean despachoCompleto = fisicosCompletos && especialesCompletos;

        if (despachoCompleto) {
            venta.setEstadoVenta('E');
            ventaRepository.save(venta);
        }

        OrdenQrResponse ordenActualizada = construirOrdenQrResponse(venta);
        String mensaje = despachoCompleto
                ? "Despacho completo registrado correctamente."
                : "Despacho parcial registrado. La orden permanece pendiente por ítems restantes.";

        return new DespachoResponse(mensaje, despachoCompleto, ordenActualizada);
    }

    @Transactional
    public MermaResponse registrarMerma(MermaRequest request) {
        Producto producto = productoRepository.findByCodProducto(request.codProducto().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));

        Usuario responsable = resolverOperario(request.idUsuario());

        Integer idTipo = request.resolverIdTipoMovimiento();
        TipoMovimiento tipoMovimiento;
        if (idTipo != null) {
            tipoMovimiento = tipoMovimientoRepository.findById(idTipo)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de movimiento inválido"));
        } else {
            tipoMovimiento = tipoMovimientoRepository.findByNombreIgnoreCase("MERMA")
                    .orElseGet(() -> tipoMovimientoRepository.save(
                            TipoMovimiento.builder()
                                    .nombre("MERMA")
                                    .descripcion("Pérdida o deterioro de inventario")
                                    .build()
                    ));
        }

        String nombreTipo = tipoMovimiento.getNombre() != null ? tipoMovimiento.getNombre().toUpperCase() : "";
        boolean esEntrada = nombreTipo.contains("ENTRADA")
                || nombreTipo.contains("INGRESO")
                || nombreTipo.contains("REPOSICION")
                || nombreTipo.contains("DEVOLUCION");

        short cantidadAfectada;
        short nuevoStock;

        if (esEntrada) {
            cantidadAfectada = request.cantidad();
            nuevoStock = (short) (producto.getStockActual() + request.cantidad());
        } else {
            if (producto.getStockActual() < request.cantidad()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Stock insuficiente para registrar la salida/merma. Stock actual: " + producto.getStockActual()
                );
            }
            cantidadAfectada = (short) -request.cantidad();
            nuevoStock = (short) (producto.getStockActual() - request.cantidad());
        }

        producto.setStockActual(nuevoStock);
        productoRepository.save(producto);

        LocalDateTime ahora = LocalDateTime.now();
        Movimiento movimiento = Movimiento.builder()
                .producto(producto)
                .usuario(responsable)
                .tipoMovimiento(tipoMovimiento)
                .cantidadAfectada(cantidadAfectada)
                .fechaMovimiento(ahora)
                .build();
        movimientoRepository.save(movimiento);

        String mensaje = esEntrada
                ? "Ingreso de stock registrado correctamente."
                : "Merma/ajuste registrado correctamente y stock actualizado.";

        return new MermaResponse(
                mensaje,
                producto.getCodProducto(),
                producto.getDescripcion(),
                tipoMovimiento.getNombre(),
                cantidadAfectada,
                nuevoStock,
                ahora
        );
    }

    private OrdenQrResponse construirOrdenQrResponse(Venta venta) {
        List<DetalleRetiroResponse> productosFisicos = detalleVentaRepository.findByVentaIdVenta(venta.getIdVenta())
                .stream()
                .map(d -> new DetalleRetiroResponse(
                        d.getProducto().getCodProducto(),
                        d.getProducto().getDescripcion(),
                        d.getCantidadSolicitada(),
                        d.getCantidadEntregada()
                ))
                .toList();

        List<PedidoEspecialResponse> pedidosEspeciales = productoPedidoRepository.findByVentaIdVenta(venta.getIdVenta())
                .stream()
                .map(pedidoEspecialService::mapearAResponse)
                .toList();

        return new OrdenQrResponse(
                venta.getIdVenta(),
                venta.getHashQr(),
                venta.getEstadoVenta(),
                venta.getFechaHora(),
                venta.getUsuario().getNombreCompleto(),
                productosFisicos,
                pedidosEspeciales
        );
    }

    private Usuario resolverOperario(Integer idOperario) {
        if (idOperario != null) {
            return usuarioRepository.findById(idOperario)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operario no encontrado"));
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return usuarioRepository.findByRut(auth.getName())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operario autenticado no encontrado"));
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe especificar el operario responsable");
    }
}
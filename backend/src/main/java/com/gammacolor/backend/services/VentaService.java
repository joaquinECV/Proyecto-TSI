package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.CrearVentaRequest;
import com.gammacolor.backend.dto.request.PantoneRequest;
import com.gammacolor.backend.dto.response.DetalleVentaResponse;
import com.gammacolor.backend.dto.response.PedidoEspecialResponse;
import com.gammacolor.backend.dto.response.VentaResponse;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class VentaService {

    private final VentaRepository ventaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final CategoriaRepository categoriaRepository;
    private final TipoPinturaRepository tipoPinturaRepository;
    private final FormatoRepository formatoRepository;
    private final PantoneRepository pantoneRepository;
    private final ProductoPedidoRepository productoPedidoRepository;
    private final MovimientoRepository movimientoRepository;
    private final TipoMovimientoRepository tipoMovimientoRepository;
    private final CatalogoService catalogoService;
    private final PedidoEspecialService pedidoEspecialService;

    @Transactional
    public VentaResponse registrarVenta(CrearVentaRequest request) {
        boolean sinProductosFisicos = request.productosFisicos() == null || request.productosFisicos().isEmpty();
        boolean sinPedidosEspeciales = request.pedidosEspeciales() == null || request.pedidosEspeciales().isEmpty();

        if (sinProductosFisicos && sinPedidosEspeciales) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe agregar al menos un producto físico o un pedido especial para registrar la venta."
            );
        }

        Usuario vendedor = usuarioRepository.findById(request.idUsuario())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendedor no encontrado"));

        Venta nuevaVenta = Venta.builder()
                .usuario(vendedor)
                .fechaHora(LocalDateTime.now())
                .estadoVenta('P')
                .hashQr(generarHashQr())
                .totalVenta(BigDecimal.ZERO)
                .detalles(new ArrayList<>())
                .build();
        Venta ventaGuardada = ventaRepository.save(nuevaVenta);
        BigDecimal totalCalculado = BigDecimal.ZERO;

        if (!sinProductosFisicos) {
            Map<String, Integer> cantidadesPorProducto = new LinkedHashMap<>();
            for (var item : request.productosFisicos()) {
                if (item.codProducto() == null || item.codProducto().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El código de producto es obligatorio.");
                }
                if (item.cantidadSolicitada() == null || item.cantidadSolicitada() <= 0) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "La cantidad solicitada debe ser mayor a 0 para el producto " + item.codProducto()
                    );
                }
                cantidadesPorProducto.merge(item.codProducto().trim(), item.cantidadSolicitada().intValue(), Integer::sum);
            }

            for (var entry : cantidadesPorProducto.entrySet()) {
                String codProducto = entry.getKey();
                int cantidadTotal = entry.getValue();

                if (cantidadTotal > Short.MAX_VALUE) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Cantidad excesiva para el producto " + codProducto
                    );
                }

                Producto producto = productoRepository.findByCodProducto(codProducto)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "El producto " + codProducto + " no existe"
                        ));

                if (producto.getStockActual() < cantidadTotal) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Stock insuficiente para '" + producto.getDescripcion() +
                                    "'. Disponible: " + producto.getStockActual() +
                                    ", solicitado: " + cantidadTotal
                    );
                }

                DetalleVenta detalle = DetalleVenta.builder()
                        .venta(ventaGuardada)
                        .producto(producto)
                        .cantidadSolicitada((short) cantidadTotal)
                        .cantidadEntregada((short) 0)
                        .build();
                detalleVentaRepository.save(detalle);

                BigDecimal subTotal = producto.getPrecio().multiply(BigDecimal.valueOf(cantidadTotal));
                totalCalculado = totalCalculado.add(subTotal);
            }
        }

        if (!sinPedidosEspeciales) {
            for (var pedidoEsp : request.pedidosEspeciales()) {
                if (pedidoEsp.cantidad() == null || pedidoEsp.cantidad() <= 0) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "La cantidad del pedido especial debe ser mayor a 0"
                    );
                }

                Categoria categoria = null;
                if (pedidoEsp.idCategoria() != null) {
                    categoria = categoriaRepository.findById(pedidoEsp.idCategoria())
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Categoría no encontrada"
                            ));
                }

                TipoPintura tipoPintura = tipoPinturaRepository.findById(pedidoEsp.idTipoPintura())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Tipo de pintura no existe"
                        ));

                Formato formato = formatoRepository.findById(pedidoEsp.idFormato())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Formato no encontrado"
                        ));

                Pantone pantone = resolverPantonePedido(pedidoEsp.idPantone(), pedidoEsp.nombrePantone(), pedidoEsp.hexPantone());
                BigDecimal precioUnitario = pedidoEsp.precioUnitario() != null ? pedidoEsp.precioUnitario() : BigDecimal.ZERO;

                ProductoPedido nuevoPedido = ProductoPedido.builder()
                        .venta(ventaGuardada)
                        .categoria(categoria)
                        .tipoPintura(tipoPintura)
                        .formato(formato)
                        .pantone(pantone)
                        .descripcionColor(pedidoEsp.descripcionColor())
                        .cantidad(pedidoEsp.cantidad())
                        .precioUnitario(precioUnitario)
                        .estadoPedido(EstadoPedidoEspecial.PENDIENTE.getCodigo())
                        .build();
                productoPedidoRepository.save(nuevoPedido);

                BigDecimal subTotalEspecial = precioUnitario.multiply(BigDecimal.valueOf(pedidoEsp.cantidad()));
                totalCalculado = totalCalculado.add(subTotalEspecial);
            }
        }

        ventaGuardada.setTotalVenta(totalCalculado);
        ventaRepository.save(ventaGuardada);

        return mapearVentaResponse(ventaGuardada);
    }

    @Transactional(readOnly = true)
    public List<VentaResponse> obtenerVentasFiltradas(LocalDate desde, LocalDate hasta, String estado) {
        boolean tieneFechas = desde != null || hasta != null;
        boolean tieneEstado = estado != null && !estado.isBlank();

        LocalDateTime inicio = (desde != null) ? desde.atStartOfDay() : LocalDateTime.of(2020, 1, 1, 0, 0);
        LocalDateTime fin = (hasta != null) ? hasta.atTime(LocalTime.MAX) : LocalDateTime.now().plusDays(1);
        char estadoChar = tieneEstado ? normalizarEstadoVenta(estado) : '\0';

        List<Venta> ventas;
        if (tieneFechas && tieneEstado) {
            ventas = ventaRepository.findByFechaHoraBetweenAndEstadoVentaOrderByFechaHoraDesc(inicio, fin, estadoChar);
        } else if (tieneFechas) {
            ventas = ventaRepository.findByFechaHoraBetweenOrderByFechaHoraDesc(inicio, fin);
        } else if (tieneEstado) {
            ventas = ventaRepository.findByEstadoVentaOrderByFechaHoraDesc(estadoChar);
        } else {
            ventas = ventaRepository.findAllByOrderByFechaHoraDesc();
        }

        return ventas.stream()
                .map(this::mapearVentaResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VentaResponse obtenerVentaPorId(Integer idVenta) {
        Venta venta = ventaRepository.findById(idVenta)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Venta no encontrada con ID: " + idVenta
                ));
        return mapearVentaResponse(venta);
    }

    @Transactional
    public VentaResponse cancelarVenta(Integer idVenta) {
        Venta venta = ventaRepository.findById(idVenta)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Venta no encontrada con ID: " + idVenta
                ));

        if (venta.getEstadoVenta() == 'C') {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La venta #" + idVenta + " ya se encuentra cancelada."
            );
        }

        if (venta.getEstadoVenta() == 'E') {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cancelar la venta #" + idVenta + " porque ya fue despachada."
            );
        }

        Usuario usuarioResponsable = obtenerUsuarioAutenticado(venta.getUsuario());
        TipoMovimiento tipoEntrada = obtenerOCrearTipoMovimiento(
                "ENTRADA",
                "Restitución de stock por anulación de venta"
        );

        List<DetalleVenta> detalles = detalleVentaRepository.findByVentaIdVenta(idVenta);
        for (DetalleVenta detalle : detalles) {
            short entregadas = detalle.getCantidadEntregada() != null ? detalle.getCantidadEntregada() : 0;
            if (entregadas > 0) {
                Producto producto = detalle.getProducto();
                producto.setStockActual((short) (producto.getStockActual() + entregadas));
                productoRepository.save(producto);

                Movimiento movimiento = Movimiento.builder()
                        .producto(producto)
                        .usuario(usuarioResponsable)
                        .tipoMovimiento(tipoEntrada)
                        .cantidadAfectada(entregadas)
                        .fechaMovimiento(LocalDateTime.now())
                        .build();
                movimientoRepository.save(movimiento);

                detalle.setCantidadEntregada((short) 0);
                detalleVentaRepository.save(detalle);
            }
        }

        List<ProductoPedido> pedidos = productoPedidoRepository.findByVentaIdVenta(idVenta);
        for (ProductoPedido pedido : pedidos) {
            if (pedido.getEstadoPedido() != null && pedido.getEstadoPedido() != EstadoPedidoEspecial.DESPACHADO.getCodigo()) {
                pedido.setEstadoPedido(EstadoPedidoEspecial.CANCELADO.getCodigo());
                productoPedidoRepository.save(pedido);
            }
        }

        venta.setEstadoVenta('C');
        Venta ventaCancelada = ventaRepository.save(venta);
        return mapearVentaResponse(ventaCancelada);
    }

    private char normalizarEstadoVenta(String estado) {
        String limpio = estado.trim().toUpperCase();
        return switch (limpio) {
            case "P", "PENDIENTE" -> 'P';
            case "E", "D", "ENTREGADA", "DESPACHADA" -> 'E';
            case "C", "CANCELADA" -> 'C';
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Estado de venta inválido: " + estado + ". Valores permitidos: P, E, C."
            );
        };
    }

    private VentaResponse mapearVentaResponse(Venta venta) {
        List<DetalleVentaResponse> detalles = detalleVentaRepository.findByVentaIdVenta(venta.getIdVenta())
                .stream()
                .map(d -> {
                    BigDecimal precio = d.getProducto().getPrecio();
                    BigDecimal subtotal = precio.multiply(BigDecimal.valueOf(d.getCantidadSolicitada()));
                    return new DetalleVentaResponse(
                            d.getIdDetalle(),
                            d.getProducto().getCodProducto(),
                            d.getProducto().getDescripcion(),
                            d.getCantidadSolicitada(),
                            d.getCantidadEntregada(),
                            precio,
                            subtotal
                    );
                })
                .toList();

        List<PedidoEspecialResponse> pedidosEspeciales = productoPedidoRepository.findByVentaIdVenta(venta.getIdVenta())
                .stream()
                .map(pedidoEspecialService::mapearAResponse)
                .toList();

        return new VentaResponse(
                venta.getIdVenta(),
                venta.getUsuario().getNombreCompleto(),
                venta.getFechaHora(),
                venta.getTotalVenta(),
                venta.getHashQr(),
                venta.getEstadoVenta(),
                detalles,
                pedidosEspeciales
        );
    }

    private Pantone resolverPantonePedido(Integer idPantone, String nombrePantone, String hexPantone) {
        if (idPantone != null) {
            return pantoneRepository.findById(idPantone)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Color Pantone no encontrado"));
        }
        if (nombrePantone != null && !nombrePantone.isBlank()) {
            String hex = (hexPantone != null && !hexPantone.isBlank()) ? hexPantone.trim() : "#CCCCCC";
            return catalogoService.buscarOCrearPantone(new PantoneRequest(nombrePantone.trim(), hex));
        }
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar un color Pantone para el producto a pedido."
        );
    }

    private Usuario obtenerUsuarioAutenticado(Usuario respaldo) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return usuarioRepository.findByRut(auth.getName()).orElse(respaldo);
        }
        return respaldo;
    }

    private TipoMovimiento obtenerOCrearTipoMovimiento(String nombre, String descripcion) {
        return tipoMovimientoRepository.findByNombreIgnoreCase(nombre)
                .orElseGet(() -> tipoMovimientoRepository.save(
                        TipoMovimiento.builder()
                                .nombre(nombre)
                                .descripcion(descripcion)
                                .build()
                ));
    }

    private String generarHashQr() {
        return UUID.randomUUID().toString().replace("-", "") + System.currentTimeMillis();
    }
}
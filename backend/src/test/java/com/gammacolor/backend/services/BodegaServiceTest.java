package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.DespachoRequest;
import com.gammacolor.backend.dto.request.ItemDespachoRequest;
import com.gammacolor.backend.dto.response.DespachoResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BodegaServiceTest {

    @Mock private VentaRepository ventaRepository;
    @Mock private DetalleVentaRepository detalleVentaRepository;
    @Mock private ProductoPedidoRepository productoPedidoRepository;
    @Mock private ProductoRepository productoRepository;
    @Mock private MovimientoRepository movimientoRepository;
    @Mock private UsuarioRepository usuarioRepository;
    @Mock private TipoMovimientoRepository tipoMovimientoRepository;
    @Mock private PedidoEspecialService pedidoEspecialService;

    @InjectMocks
    private BodegaService bodegaService;

    private Venta venta;
    private Usuario operario;
    private Producto producto;
    private DetalleVenta detalle;
    private TipoMovimiento tipoSalida;

    @BeforeEach
    void setUp() {
        Usuario vendedor = Usuario.builder().idUsuario(2).nombreCompleto("Mateo Silva").build();
        operario = Usuario.builder().idUsuario(4).nombreCompleto("Lucas Morales").build();
        venta = Venta.builder()
                .idVenta(50)
                .usuario(vendedor)
                .hashQr("QR-TEST-50")
                .estadoVenta('P')
                .fechaHora(LocalDateTime.now())
                .build();

        producto = Producto.builder()
                .codProducto("P-010")
                .descripcion("Látex Tineta")
                .stockActual((short) 10)
                .stockMinimo((short) 2)
                .build();

        detalle = DetalleVenta.builder()
                .idDetalle(1)
                .venta(venta)
                .producto(producto)
                .cantidadSolicitada((short) 4)
                .cantidadEntregada((short) 0)
                .build();

        tipoSalida = TipoMovimiento.builder()
                .idTipoMovimiento(1)
                .nombre("SALIDA")
                .build();
    }

    @Test
    @DisplayName("Despacho parcial descuenta stock pero mantiene la venta en estado Pendiente ('P')")
    void procesarDespachoParcialMantieneEstadoPendiente() {
        when(ventaRepository.findByHashQr("QR-TEST-50")).thenReturn(Optional.of(venta));
        when(usuarioRepository.findById(4)).thenReturn(Optional.of(operario));
        when(tipoMovimientoRepository.findByNombreIgnoreCase("SALIDA")).thenReturn(Optional.of(tipoSalida));
        when(detalleVentaRepository.findByVentaIdVentaAndProductoCodProducto(50, "P-010"))
                .thenReturn(Optional.of(detalle));
        when(productoPedidoRepository.findByVentaIdVenta(50)).thenReturn(List.of());
        when(detalleVentaRepository.findByVentaIdVenta(50)).thenReturn(List.of(detalle));

        DespachoRequest request = new DespachoRequest(
                "QR-TEST-50",
                4,
                List.of(new ItemDespachoRequest("P-010", (short) 2)),
                false
        );

        DespachoResponse response = bodegaService.procesarDespacho(request);

        assertFalse(response.despachoCompleto());
        assertEquals('P', venta.getEstadoVenta());
        assertEquals((short) 2, detalle.getCantidadEntregada());
        assertEquals((short) 8, producto.getStockActual());
        verify(movimientoRepository, times(1)).save(any(Movimiento.class));
        verify(ventaRepository, never()).save(venta);
    }

    @Test
    @DisplayName("Despacho total descuenta stock y marca la venta como Entregada ('E')")
    void procesarDespachoTotalMarcaVentaEntregada() {
        when(ventaRepository.findByHashQr("QR-TEST-50")).thenReturn(Optional.of(venta));
        when(usuarioRepository.findById(4)).thenReturn(Optional.of(operario));
        when(tipoMovimientoRepository.findByNombreIgnoreCase("SALIDA")).thenReturn(Optional.of(tipoSalida));
        when(detalleVentaRepository.findByVentaIdVentaAndProductoCodProducto(50, "P-010"))
                .thenReturn(Optional.of(detalle));
        when(productoPedidoRepository.findByVentaIdVenta(50)).thenReturn(List.of());
        when(detalleVentaRepository.findByVentaIdVenta(50)).thenReturn(List.of(detalle));

        DespachoRequest request = new DespachoRequest(
                "QR-TEST-50",
                4,
                List.of(new ItemDespachoRequest("P-010", (short) 4)),
                true
        );

        DespachoResponse response = bodegaService.procesarDespacho(request);

        assertTrue(response.despachoCompleto());
        assertEquals('E', venta.getEstadoVenta());
        assertEquals((short) 4, detalle.getCantidadEntregada());
        assertEquals((short) 6, producto.getStockActual());
        verify(movimientoRepository, times(1)).save(any(Movimiento.class));
        verify(ventaRepository, times(1)).save(venta);
    }
}

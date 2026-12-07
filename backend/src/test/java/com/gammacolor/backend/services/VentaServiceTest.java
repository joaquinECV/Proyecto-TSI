package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.CrearVentaRequest;
import com.gammacolor.backend.dto.request.ItemVentaRequest;
import com.gammacolor.backend.dto.request.PedidoEspecialRequest;
import com.gammacolor.backend.dto.response.VentaResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VentaServiceTest {

    @Mock private VentaRepository ventaRepository;
    @Mock private UsuarioRepository usuarioRepository;
    @Mock private ProductoRepository productoRepository;
    @Mock private DetalleVentaRepository detalleVentaRepository;
    @Mock private CategoriaRepository categoriaRepository;
    @Mock private TipoPinturaRepository tipoPinturaRepository;
    @Mock private FormatoRepository formatoRepository;
    @Mock private PantoneRepository pantoneRepository;
    @Mock private ProductoPedidoRepository productoPedidoRepository;
    @Mock private MovimientoRepository movimientoRepository;
    @Mock private TipoMovimientoRepository tipoMovimientoRepository;
    @Mock private CatalogoService catalogoService;
    @Mock private PedidoEspecialService pedidoEspecialService;

    @InjectMocks
    private VentaService ventaService;

    @Test
    @DisplayName("Debe calcular el total combinando productos físicos y pedidos especiales y generar hashQr")
    void registrarVentaMixtaCalculaTotalYHashQr() {
        Usuario vendedor = Usuario.builder()
                .idUsuario(1)
                .rut("22222222-2")
                .nombreCompleto("Mateo Silva")
                .rol("ROLE_VENDEDOR")
                .activo(true)
                .build();

        Producto producto = Producto.builder()
                .codProducto("P-001")
                .descripcion("Látex Blanco")
                .precio(new BigDecimal("10000"))
                .stockActual((short) 20)
                .stockMinimo((short) 5)
                .build();

        Categoria categoria = Categoria.builder().idCategoria(1).nombre("Pinturas").build();
        TipoPintura tipoPintura = TipoPintura.builder().idTipoPintura(1).nombre("Látex").build();
        Formato formato = Formato.builder().idFormato(1).codigo("GAL").nombre("Galón").build();
        Pantone pantone = Pantone.builder().idPantone(1).nombre("Verde Bosque").hex("#1B5E20").build();

        when(usuarioRepository.findById(1)).thenReturn(Optional.of(vendedor));
        when(ventaRepository.save(any(Venta.class))).thenAnswer(inv -> {
            Venta v = inv.getArgument(0);
            if (v.getIdVenta() == null) {
                v.setIdVenta(100);
            }
            return v;
        });
        when(productoRepository.findByCodProducto("P-001")).thenReturn(Optional.of(producto));
        when(categoriaRepository.findById(1)).thenReturn(Optional.of(categoria));
        when(tipoPinturaRepository.findById(1)).thenReturn(Optional.of(tipoPintura));
        when(formatoRepository.findById(1)).thenReturn(Optional.of(formato));
        when(pantoneRepository.findById(1)).thenReturn(Optional.of(pantone));
        when(detalleVentaRepository.findByVentaIdVenta(100)).thenReturn(List.of());
        when(productoPedidoRepository.findByVentaIdVenta(100)).thenReturn(List.of());

        CrearVentaRequest request = new CrearVentaRequest(
                1,
                List.of(new ItemVentaRequest("P-001", (short) 2)),
                List.of(new PedidoEspecialRequest(
                        1, 1, 1, 1, "Verde Bosque", "#1B5E20",
                        "Preparación especial", (short) 3, new BigDecimal("15000")
                ))
        );

        VentaResponse response = ventaService.registrarVenta(request);

        assertNotNull(response);
        assertEquals(100, response.idVenta());
        assertEquals('P', response.estadoVenta());
        assertNotNull(response.hashQr());
        assertFalse(response.hashQr().isBlank());
        // 2 * 10000 + 3 * 15000 = 20000 + 45000 = 65000
        assertEquals(0, new BigDecimal("65000").compareTo(response.totalVenta()));

        verify(detalleVentaRepository, times(1)).save(any(DetalleVenta.class));
        verify(productoPedidoRepository, times(1)).save(any(ProductoPedido.class));
    }

    @Test
    @DisplayName("Debe lanzar ResponseStatusException cuando el stock es insuficiente")
    void registrarVentaStockInsuficienteLanzaExcepcion() {
        Usuario vendedor = Usuario.builder().idUsuario(1).nombreCompleto("Vendedor").build();
        Producto producto = Producto.builder()
                .codProducto("P-002")
                .descripcion("Esmalte")
                .precio(new BigDecimal("12000"))
                .stockActual((short) 1)
                .build();

        when(usuarioRepository.findById(1)).thenReturn(Optional.of(vendedor));
        when(ventaRepository.save(any(Venta.class))).thenAnswer(inv -> {
            Venta v = inv.getArgument(0);
            v.setIdVenta(101);
            return v;
        });
        when(productoRepository.findByCodProducto("P-002")).thenReturn(Optional.of(producto));

        CrearVentaRequest request = new CrearVentaRequest(
                1,
                List.of(new ItemVentaRequest("P-002", (short) 5)),
                List.of()
        );

        assertThrows(ResponseStatusException.class, () -> ventaService.registrarVenta(request));
        verify(detalleVentaRepository, never()).save(any());
    }
}

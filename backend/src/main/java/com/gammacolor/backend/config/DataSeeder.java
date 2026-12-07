package com.gammacolor.backend.config;

import com.gammacolor.backend.dto.request.*;
import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.dto.response.UsuarioResponse;
import com.gammacolor.backend.dto.response.VentaResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import com.gammacolor.backend.services.*;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final Validator validator;

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final TipoProductoRepository tipoProductoRepository;
    private final FormatoRepository formatoRepository;
    private final TipoMovimientoRepository tipoMovimientoRepository;
    private final TipoPinturaRepository tipoPinturaRepository;

    private final UsuarioService usuarioService;
    private final CatalogoService catalogoService;
    private final ProductoService productoService;
    private final VentaService ventaService;
    private final BodegaService bodegaService;
    private final PedidoEspecialService pedidoEspecialService;

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            log.info("DataSeeder: La base de datos ya contiene registros. Se omite la carga inicial.");
            return;
        }

        log.info("DataSeeder: Iniciando carga de datos iniciales para Gamma Color...");

        // 1. Usuarios ficticios de demostración (RUTs sintéticos matemáticamente válidos)
        UsuarioResponse gerente = crearUsuarioValidado(
                new CrearUsuarioRequest("11111111-1", "Camila Rojas (Gerente)", "DemoAdmin2026!", "ROLE_GERENTE"));
        UsuarioResponse vendedor = crearUsuarioValidado(
                new CrearUsuarioRequest("22222222-2", "Mateo Silva (Vendedor)", "DemoVendedor2026!", "ROLE_VENDEDOR"));
        UsuarioResponse jefeBodega = crearUsuarioValidado(
                new CrearUsuarioRequest("33333333-3", "Sofía Vargas (Jefe de Bodega)", "DemoBodega2026!", "ROLE_JEFE_BODEGA"));
        UsuarioResponse operarioBodega = crearUsuarioValidado(
                new CrearUsuarioRequest("44444444-4", "Lucas Morales (Operario de Bodega)", "DemoOperario2026!", "ROLE_OPERARIO_BODEGA"));

        // 2. Categorías
        Categoria catAlAgua = categoriaRepository.save(Categoria.builder().nombre("Pinturas Al Agua").build());
        Categoria catEsmaltes = categoriaRepository.save(Categoria.builder().nombre("Esmaltes y Barnices").build());
        Categoria catHerramientas = categoriaRepository.save(Categoria.builder().nombre("Herramientas y Accesorios").build());
        Categoria catSolventes = categoriaRepository.save(Categoria.builder().nombre("Diluyentes y Solventes").build());

        // 3. Tipos de Producto
        TipoProducto tipoLatex = tipoProductoRepository.save(
                TipoProducto.builder().nombre("Látex Interior/Exterior").categoria(catAlAgua).build());
        TipoProducto tipoEsmalteAgua = tipoProductoRepository.save(
                TipoProducto.builder().nombre("Esmalte al Agua").categoria(catAlAgua).build());
        TipoProducto tipoOleo = tipoProductoRepository.save(
                TipoProducto.builder().nombre("Óleo y Anticorrosivo").categoria(catEsmaltes).build());
        TipoProducto tipoAccesorio = tipoProductoRepository.save(
                TipoProducto.builder().nombre("Brochas y Rodillos").categoria(catHerramientas).build());
        TipoProducto tipoSolvente = tipoProductoRepository.save(
                TipoProducto.builder().nombre("Aguarrás y Diluyentes").categoria(catSolventes).build());

        // 4. Formatos de Envase
        Formato fmtGalon = formatoRepository.save(Formato.builder().codigo("GAL").nombre("Galón").build());
        Formato fmtTineta = formatoRepository.save(Formato.builder().codigo("TIN").nombre("Tineta").build());
        Formato fmtLitro = formatoRepository.save(Formato.builder().codigo("1L").nombre("Litro").build());
        Formato fmtCuarto = formatoRepository.save(Formato.builder().codigo("1/4").nombre("1/4 Galón").build());
        Formato fmtUnidad = formatoRepository.save(Formato.builder().codigo("UNI").nombre("Unidad").build());

        // 5. Tipos de Movimiento
        TipoMovimiento movSalida = tipoMovimientoRepository.save(
                TipoMovimiento.builder().nombre("SALIDA").descripcion("Salida de inventario por despacho de venta").build());
        TipoMovimiento movEntrada = tipoMovimientoRepository.save(
                TipoMovimiento.builder().nombre("ENTRADA").descripcion("Ingreso o reposición de inventario a bodega").build());
        TipoMovimiento movMerma = tipoMovimientoRepository.save(
                TipoMovimiento.builder().nombre("MERMA").descripcion("Pérdida, daño o deterioro de producto en bodega").build());
        TipoMovimiento movAjuste = tipoMovimientoRepository.save(
                TipoMovimiento.builder().nombre("AJUSTE").descripcion("Ajuste manual por conteo físico").build());

        // 6. Tipos de Pintura (Bases tintométricas)
        TipoPintura tpLatexSuperExtra = tipoPinturaRepository.save(
                TipoPintura.builder().nombre("Latex Super Extra").build());
        TipoPintura tpLatexSuperior = tipoPinturaRepository.save(
                TipoPintura.builder().nombre("Latex Superior").build());
        TipoPintura tpLatexConstructor = tipoPinturaRepository.save(
                TipoPintura.builder().nombre("Latex Constructor").build());
        TipoPintura tpEsmalteSatinado = tipoPinturaRepository.save(
                TipoPintura.builder().nombre("Esmalte al Agua Satinado").build());

        // 7. Paleta Pantone inicial
        Pantone blancoInvierno = crearPantoneValidado(new PantoneRequest("Blanco Invierno", "#F8F9FA"));
        Pantone grisPerla = crearPantoneValidado(new PantoneRequest("Gris Perla", "#C9CED6"));
        Pantone azulPacifico = crearPantoneValidado(new PantoneRequest("Azul Pacífico", "#1B4F72"));
        Pantone verdeBosque = crearPantoneValidado(new PantoneRequest("Verde Bosque", "#1B5E20"));
        Pantone terracotaAndino = crearPantoneValidado(new PantoneRequest("Terracota Andino", "#B85D3B"));
        Pantone cremaMarfil = crearPantoneValidado(new PantoneRequest("Crema Marfil", "#F5E6CC"));

        // 8. Catálogo de Productos Físicos (incluye stock normal, stock crítico y sin stock)
        ProductoResponse p1 = crearProductoValidado(new ProductoRequest(
                "Látex Super Extra Blanco Invierno",
                catAlAgua.getIdCategoria(), tipoLatex.getIdTipoProducto(), tpLatexSuperExtra.getIdTipoPintura(),
                fmtGalon.getIdFormato(), blancoInvierno.getIdPantone(),
                new BigDecimal("18990"), (short) 40, (short) 10));

        ProductoResponse p2 = crearProductoValidado(new ProductoRequest(
                "Látex Super Extra Blanco Invierno Tineta",
                catAlAgua.getIdCategoria(), tipoLatex.getIdTipoProducto(), tpLatexSuperExtra.getIdTipoPintura(),
                fmtTineta.getIdFormato(), blancoInvierno.getIdPantone(),
                new BigDecimal("68990"), (short) 18, (short) 5));

        ProductoResponse p3 = crearProductoValidado(new ProductoRequest(
                "Esmalte al Agua Satinado Gris Perla",
                catAlAgua.getIdCategoria(), tipoEsmalteAgua.getIdTipoProducto(), tpEsmalteSatinado.getIdTipoPintura(),
                fmtGalon.getIdFormato(), grisPerla.getIdPantone(),
                new BigDecimal("24500"), (short) 6, (short) 8)); // Stock crítico

        ProductoResponse p4 = crearProductoValidado(new ProductoRequest(
                "Látex Constructor Crema Marfil",
                catAlAgua.getIdCategoria(), tipoLatex.getIdTipoProducto(), tpLatexConstructor.getIdTipoPintura(),
                fmtTineta.getIdFormato(), cremaMarfil.getIdPantone(),
                new BigDecimal("49990"), (short) 15, (short) 4));

        ProductoResponse p5 = crearProductoValidado(new ProductoRequest(
                "Óleo Opaco Azul Pacífico",
                catEsmaltes.getIdCategoria(), tipoOleo.getIdTipoProducto(), null,
                fmtGalon.getIdFormato(), azulPacifico.getIdPantone(),
                new BigDecimal("26900"), (short) 3, (short) 5)); // Stock crítico

        ProductoResponse p6 = crearProductoValidado(new ProductoRequest(
                "Rodillo Antigota Chiporro 18 cm",
                catHerramientas.getIdCategoria(), tipoAccesorio.getIdTipoProducto(), null,
                fmtUnidad.getIdFormato(), null,
                new BigDecimal("4990"), (short) 55, (short) 15));

        ProductoResponse p7 = crearProductoValidado(new ProductoRequest(
                "Brocha Profesional Cerda Natural 3\"",
                catHerramientas.getIdCategoria(), tipoAccesorio.getIdTipoProducto(), null,
                fmtUnidad.getIdFormato(), null,
                new BigDecimal("3490"), (short) 0, (short) 10)); // Sin stock

        ProductoResponse p8 = crearProductoValidado(new ProductoRequest(
                "Aguarrás Mineral Rectificado",
                catSolventes.getIdCategoria(), tipoSolvente.getIdTipoProducto(), null,
                fmtLitro.getIdFormato(), null,
                new BigDecimal("3990"), (short) 30, (short) 10));

        // 9. Venta 1: Productos físicos despachados en su totalidad ('E')
        VentaResponse venta1 = registrarVentaValidada(new CrearVentaRequest(
                vendedor.idUsuario(),
                List.of(
                        new ItemVentaRequest(p1.codProducto(), (short) 3),
                        new ItemVentaRequest(p6.codProducto(), (short) 2)
                ),
                List.of()
        ));
        bodegaService.procesarDespacho(new DespachoRequest(
                venta1.hashQr(),
                operarioBodega.idUsuario(),
                List.of(
                        new ItemDespachoRequest(p1.codProducto(), (short) 3),
                        new ItemDespachoRequest(p6.codProducto(), (short) 2)
                ),
                true
        ));

        // 10. Venta 2: Entrega parcial (queda pendiente por retiro de tineta restante)
        VentaResponse venta2 = registrarVentaValidada(new CrearVentaRequest(
                vendedor.idUsuario(),
                List.of(
                        new ItemVentaRequest(p2.codProducto(), (short) 4),
                        new ItemVentaRequest(p8.codProducto(), (short) 2)
                ),
                List.of()
        ));
        bodegaService.procesarDespacho(new DespachoRequest(
                venta2.hashQr(),
                operarioBodega.idUsuario(),
                List.of(
                        new ItemDespachoRequest(p2.codProducto(), (short) 2),
                        new ItemDespachoRequest(p8.codProducto(), (short) 2)
                ),
                false
        ));

        // 11. Venta 3: Venta mixta con Pedidos Especiales de Tintometría
        VentaResponse venta3 = registrarVentaValidada(new CrearVentaRequest(
                vendedor.idUsuario(),
                List.of(new ItemVentaRequest(p6.codProducto(), (short) 1)),
                List.of(
                        new PedidoEspecialRequest(
                                tpLatexSuperExtra.getIdTipoPintura(),
                                catAlAgua.getIdCategoria(),
                                fmtGalon.getIdFormato(),
                                verdeBosque.getIdPantone(),
                                verdeBosque.getNombre(),
                                verdeBosque.getHex(),
                                "Preparación tintométrica Verde Bosque",
                                (short) 2,
                                new BigDecimal("22790")
                        ),
                        new PedidoEspecialRequest(
                                tpEsmalteSatinado.getIdTipoPintura(),
                                catAlAgua.getIdCategoria(),
                                fmtTineta.getIdFormato(),
                                terracotaAndino.getIdPantone(),
                                terracotaAndino.getNombre(),
                                terracotaAndino.getHex(),
                                "Preparación tintométrica Terracota Andino",
                                (short) 1,
                                new BigDecimal("82790")
                        )
                )
        ));

        if (venta3.pedidosEspeciales() != null && venta3.pedidosEspeciales().size() >= 2) {
            pedidoEspecialService.actualizarEstado(venta3.pedidosEspeciales().get(0).idPedido(), "LISTO");
            pedidoEspecialService.actualizarEstado(venta3.pedidosEspeciales().get(1).idPedido(), "EN_PREPARACION");
        }

        // 12. Movimientos de ajuste y merma para auditoría inicial
        bodegaService.registrarMerma(new MermaRequest(
                p4.codProducto(), (short) 1, jefeBodega.idUsuario(), null, movMerma.getIdTipoMovimiento()));
        bodegaService.registrarMerma(new MermaRequest(
                p8.codProducto(), (short) 5, jefeBodega.idUsuario(), null, movEntrada.getIdTipoMovimiento()));

        log.info("DataSeeder: Carga inicial completada exitosamente (usuarios=4, productos=8, ventas=3).");
    }

    private UsuarioResponse crearUsuarioValidado(CrearUsuarioRequest request) {
        validar(request);
        return usuarioService.registrarUsuario(request);
    }

    private Pantone crearPantoneValidado(PantoneRequest request) {
        validar(request);
        return catalogoService.buscarOCrearPantone(request);
    }

    private ProductoResponse crearProductoValidado(ProductoRequest request) {
        validar(request);
        return productoService.guardarProducto(request);
    }

    private VentaResponse registrarVentaValidada(CrearVentaRequest request) {
        validar(request);
        if (request.pedidosEspeciales() != null) {
            request.pedidosEspeciales().forEach(this::validar);
        }
        return ventaService.registrarVenta(request);
    }

    private <T> void validar(T dto) {
        Set<ConstraintViolation<T>> violaciones = validator.validate(dto);
        if (!violaciones.isEmpty()) {
            throw new ConstraintViolationException("Error de validación en DataSeeder: " + dto, violaciones);
        }
    }
}
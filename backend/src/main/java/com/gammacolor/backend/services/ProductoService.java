package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.ProductoRequest;
import com.gammacolor.backend.dto.response.ProductoResponse;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final TipoProductoRepository tipoProductoRepository;
    private final TipoPinturaRepository tipoPinturaRepository;
    private final FormatoRepository formatoRepository;
    private final PantoneRepository pantoneRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final MovimientoRepository movimientoRepository;

    @Transactional(readOnly = true)
    public List<ProductoResponse> obtenerTodosLosProductos() {
        return productoRepository.findAll()
                .stream()
                .map(this::mapearProductosResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> obtenerProductosStockCritico() {
        return productoRepository.findByProductosStockCritico()
                .stream()
                .map(this::mapearProductosResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public String previsualizarCodigo(
            Integer idCategoria,
            Integer idTipoProducto,
            Integer idFormato,
            Integer idPantone
    ) {
        if (idCategoria == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría es obligatoria");
        }

        Categoria categoria = categoriaRepository.findById(idCategoria)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));

        TipoProducto tipo = (idTipoProducto != null)
                ? tipoProductoRepository.findById(idTipoProducto)
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tipo de producto no encontrado"))
                : null;

        Formato formato = (idFormato != null)
                ? formatoRepository.findById(idFormato)
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tamaño no encontrado"))
                : null;

        Pantone pantone = (idPantone != null)
                ? pantoneRepository.findById(idPantone)
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Color Pantone no encontrado"))
                : null;

        int correlativo = calcularSiguienteCorrelativoDisponible(categoria, tipo, formato, pantone);
        return construirCodigoProducto(categoria, tipo, formato, pantone, correlativo);
    }

    @Transactional
    public ProductoResponse guardarProducto(ProductoRequest request) {
        if (request.idCategoria() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría es obligatoria");
        }

        Categoria categoria = categoriaRepository.findById(request.idCategoria())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));

        TipoPintura tipoPintura = resolverTipoPintura(categoria, request.idTipoPintura());

        TipoProducto tipo = (request.idTipoProducto() != null)
                ? tipoProductoRepository.findById(request.idTipoProducto())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tipo de producto no encontrado"))
                : null;

        Formato formato = (request.idFormato() != null)
                ? formatoRepository.findById(request.idFormato())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tamaño no encontrado"))
                : null;

        Pantone pantone = (request.idPantone() != null)
                ? pantoneRepository.findById(request.idPantone())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Color Pantone no encontrado"))
                : null;

        int siguienteCorrelativo = calcularSiguienteCorrelativoDisponible(categoria, tipo, formato, pantone);
        String codGenerado = construirCodigoProducto(categoria, tipo, formato, pantone, siguienteCorrelativo);

        Producto producto = Producto.builder()
                .codProducto(codGenerado)
                .correlativoGrupo(siguienteCorrelativo)
                .descripcion(request.descripcion().trim())
                .categoria(categoria)
                .tipoProducto(tipo)
                .tipoPintura(tipoPintura)
                .formato(formato)
                .pantone(pantone)
                .precio(request.precio())
                .stockActual(request.stockActual())
                .stockMinimo(request.stockMinimo())
                .build();

        return mapearProductosResponse(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizarProducto(Integer idProducto, ProductoRequest request) {
        Producto existente = productoRepository.findById(idProducto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El producto no existe"));

        if (request.idCategoria() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría es obligatoria");
        }

        Categoria categoria = categoriaRepository.findById(request.idCategoria())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));

        TipoPintura tipoPintura = resolverTipoPintura(categoria, request.idTipoPintura());

        TipoProducto tipo = (request.idTipoProducto() != null)
                ? tipoProductoRepository.findById(request.idTipoProducto())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tipo de producto no encontrado"))
                : null;

        Formato formato = (request.idFormato() != null)
                ? formatoRepository.findById(request.idFormato())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tamaño no encontrado"))
                : null;

        Pantone pantone = (request.idPantone() != null)
                ? pantoneRepository.findById(request.idPantone())
                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Color Pantone no encontrado"))
                : null;

        Integer catActual = existente.getCategoria().getIdCategoria();
        Integer tipoActual = existente.getTipoProducto() != null ? existente.getTipoProducto().getIdTipoProducto() : null;
        Integer tamActual = existente.getFormato() != null ? existente.getFormato().getIdFormato() : null;
        Integer panActual = existente.getPantone() != null ? existente.getPantone().getIdPantone() : null;

        boolean cambioClasificacion = !Objects.equals(catActual, request.idCategoria())
                || !Objects.equals(tipoActual, request.idTipoProducto())
                || !Objects.equals(tamActual, request.idFormato())
                || !Objects.equals(panActual, request.idPantone());

        if (cambioClasificacion) {
            boolean tieneHistorial = detalleVentaRepository.existsByProductoIdProducto(idProducto)
                    || movimientoRepository.existsByProductoIdProducto(idProducto);
            if (tieneHistorial) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "No se puede cambiar la categoría, tipo, formato o color de un producto que ya tiene ventas o movimientos registrados."
                );
            }

            int nuevoCorrelativo = calcularSiguienteCorrelativoDisponible(categoria, tipo, formato, pantone);
            existente.setCorrelativoGrupo(nuevoCorrelativo);
            existente.setCodProducto(construirCodigoProducto(categoria, tipo, formato, pantone, nuevoCorrelativo));
        }

        existente.setDescripcion(request.descripcion().trim());
        existente.setCategoria(categoria);
        existente.setTipoProducto(tipo);
        existente.setTipoPintura(tipoPintura);
        existente.setFormato(formato);
        existente.setPantone(pantone);
        existente.setPrecio(request.precio());
        existente.setStockActual(request.stockActual());
        existente.setStockMinimo(request.stockMinimo());

        return mapearProductosResponse(productoRepository.save(existente));
    }

    @Transactional
    public void eliminarProducto(Integer idProducto) {
        if (!productoRepository.existsById(idProducto)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El producto no existe");
        }
        productoRepository.deleteById(idProducto);
    }

    private int calcularSiguienteCorrelativoDisponible(
            Categoria categoria,
            TipoProducto tipo,
            Formato formato,
            Pantone pantone
    ) {
        int correlativo = productoRepository.findMaxCorrelativoGrupo(
                categoria.getIdCategoria(),
                tipo != null ? tipo.getIdTipoProducto() : null,
                formato != null ? formato.getIdFormato() : null,
                pantone != null ? pantone.getIdPantone() : null
        ) + 1;

        while (productoRepository.existsByCodProducto(
                construirCodigoProducto(categoria, tipo, formato, pantone, correlativo))) {
            correlativo++;
        }
        return correlativo;
    }

    private boolean esCategoriaPintura(Categoria categoria) {
        return categoria != null
                && categoria.getNombre() != null
                && categoria.getNombre().toLowerCase().contains("pintura");
    }

    private TipoPintura resolverTipoPintura(Categoria categoria, Integer idTipoPintura) {
        if (esCategoriaPintura(categoria) && idTipoPintura == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe asignar un tipo de pintura para los productos de la categoría Pintura."
            );
        }
        if (idTipoPintura != null) {
            return tipoPinturaRepository.findById(idTipoPintura)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Tipo de pintura no encontrado"
                    ));
        }
        return null;
    }

    private String construirCodigoProducto(
            Categoria categoria,
            TipoProducto tipo,
            Formato formato,
            Pantone pantone,
            int correlativo
    ) {
        String segCat = String.format("%02d", categoria.getIdCategoria());
        String segTipo = (tipo != null) ? String.format("%02d", tipo.getIdTipoProducto()) : "00";
        String segTam = (formato != null) ? formato.getCodigo().toUpperCase() : "00";
        String segPantone = (pantone != null) ? String.format("%03d", pantone.getIdPantone()) : "000";
        String segCorr = String.format("%03d", correlativo);

        return String.join("-", segCat, segTipo, segTam, segPantone, segCorr);
    }

    private ProductoResponse mapearProductosResponse(Producto p) {
        return new ProductoResponse(
                p.getIdProducto(),
                p.getCodProducto(),
                p.getDescripcion(),
                p.getCategoria().getIdCategoria(),
                p.getCategoria().getNombre(),
                p.getTipoProducto() != null ? p.getTipoProducto().getIdTipoProducto() : null,
                p.getTipoProducto() != null ? p.getTipoProducto().getNombre() : null,
                p.getTipoPintura() != null ? p.getTipoPintura().getIdTipoPintura() : null,
                p.getTipoPintura() != null ? p.getTipoPintura().getNombre() : null,
                p.getFormato() != null ? p.getFormato().getIdFormato() : null,
                p.getFormato() != null ? p.getFormato().getCodigo() : null,
                p.getFormato() != null ? p.getFormato().getNombre() : null,
                p.getPantone() != null ? p.getPantone().getIdPantone() : null,
                p.getPantone() != null ? p.getPantone().getNombre() : null,
                p.getPantone() != null ? p.getPantone().getHex() : null,
                p.getPrecio(),
                p.getStockActual(),
                p.getStockMinimo()
        );
    }
}
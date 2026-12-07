package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.PantoneRequest;
import com.gammacolor.backend.entities.*;
import com.gammacolor.backend.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogoService {

    private final TipoMovimientoRepository tipoMovimientoRepository;
    private final TipoProductoRepository tipoProductoRepository;
    private final CategoriaRepository categoriaRepository;
    private final FormatoRepository formatoRepository;
    private final PantoneRepository pantoneRepository;
    private final TipoPinturaRepository tipoPinturaRepository;

    @Transactional(readOnly = true)
    public List<TipoPintura> obtenerTiposPintura() {
        return tipoPinturaRepository.findAll();
    }


    @Transactional(readOnly = true)
    public List<TipoMovimiento> obtenerTiposMovimiento() {
        return tipoMovimientoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Categoria> obtenerCategorias() {
        return categoriaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<TipoProducto> obtenerTiposProducto(Integer idCategoria) {
        if (idCategoria != null) {
            return tipoProductoRepository.findByCategoriaIdCategoriaOrCategoriaIsNull(idCategoria);
        }
        return tipoProductoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Formato> obtenerFormatos() {
        return formatoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Pantone> obtenerPantones() {
        return pantoneRepository.findAllByOrderByIdPantoneAsc();
    }

    @Transactional
    public Pantone buscarOCrearPantone(PantoneRequest request) {
        String nombreLimpio = request.nombre().trim();
        String hexLimpio = request.hex().trim().toUpperCase();
        return pantoneRepository.findByNombreIgnoreCase(nombreLimpio)
                .orElseGet(() -> pantoneRepository.save(
                        Pantone.builder()
                                .nombre(nombreLimpio)
                                .hex(hexLimpio)
                                .build()
                ));
    }
}
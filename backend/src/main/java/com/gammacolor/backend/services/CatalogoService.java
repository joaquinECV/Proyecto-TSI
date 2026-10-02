package com.gammacolor.backend.services;


import com.gammacolor.backend.entities.Categoria;
import com.gammacolor.backend.entities.TipoMovimiento;
import com.gammacolor.backend.entities.TipoPintura;
import com.gammacolor.backend.repositories.CategoriaRepository;
import com.gammacolor.backend.repositories.TipoMovimientoRepository;
import com.gammacolor.backend.repositories.TipoPinturaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogoService {
    private final TipoMovimientoRepository tipoMovimientoRepository;
    private final TipoPinturaRepository tipoPinturaRepository;
    private final CategoriaRepository categoriaRepository;

    @Transactional(readOnly = true)
    public List<Categoria> obtenerCategoria(){
        return categoriaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<TipoMovimiento> obtenerTiposMovimiento(){
        return tipoMovimientoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<TipoPintura> obtenerTiposPintura(){
        return  tipoPinturaRepository.findAll();
    }
}

package com.gammacolor.backend.dto.response;

import java.math.BigDecimal;

public record ProductoResponse(
        Integer idProducto,
        String codProducto,
        String descripcion,
        Integer idCategoria,
        String nombreCategoria,
        Integer idTipoProducto,
        String nombreTipoProducto,
        Integer idTipoPintura,
        String nombreTipoPintura,
        Integer idFormato,
        String codigoFormato,
        String nombreFormato,
        Integer idPantone,
        String nombrePantone,
        String hexPantone,
        BigDecimal precio,
        Short stockActual,
        Short stockMinimo
) {
}
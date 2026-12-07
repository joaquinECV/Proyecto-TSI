package com.gammacolor.backend.dto.response;

public record DetalleRetiroResponse(

        String codProducto,
        String descripcion,
        Short cantidadSolicitada,
        Short cantidadEntregada
) {
}

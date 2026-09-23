package com.gammacolor.backend.dto.request;

public record MermaRequest(
        String codProducto,
        Short cantidad,
        Integer idUsuario,
        Integer idTipoMovimineto
) {
}

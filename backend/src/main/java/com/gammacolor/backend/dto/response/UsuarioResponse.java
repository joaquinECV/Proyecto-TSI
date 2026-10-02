package com.gammacolor.backend.dto.response;

public record UsuarioResponse(
        Integer idUsuario,
        String rut,
        String nombreCompleto,
        String rol,
        Boolean activo
) {
}

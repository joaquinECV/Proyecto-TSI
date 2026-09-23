package com.gammacolor.backend.dto.response;

public record AuthResponse(
        String token,
        UsuarioResponse usuario
) {
}

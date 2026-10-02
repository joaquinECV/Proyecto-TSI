package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public record EditarUsuarioRequest(
        @NotBlank(message = "El nombre completo es obligatorio")
        String nombreCompleto,

        String password,

        @NotBlank(message = "El rol es obligatorio")
        String rol,

        Boolean activo
) {
}

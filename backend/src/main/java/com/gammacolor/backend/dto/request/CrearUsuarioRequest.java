package com.gammacolor.backend.dto.request;

import com.gammacolor.backend.validations.ValidarRut;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrearUsuarioRequest(
        @NotBlank(message = "El RUT es obligatorio")
        @ValidarRut
        String rut,

        @NotBlank(message = "El nombre completo es obligatorio")
        String nombreCompleto,

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
        String password,

        @NotBlank(message = "El rol es obligatorio (ej. ROLE_VENDEDOR, ROLE_JEFE_BODEGA)")
        String rol
) {}
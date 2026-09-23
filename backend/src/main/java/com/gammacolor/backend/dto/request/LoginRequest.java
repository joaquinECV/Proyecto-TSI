package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest (

    @NotBlank(message = "El RUT es obligatorio")
    String rut,

    @NotBlank(message = "La contraseña no puede estar vacía")
    String password

) {}

package com.gammacolor.backend.dto.request;

import com.gammacolor.backend.validations.ValidarRut;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest (

    @NotBlank(message = "El RUT es obligatorio")
    @ValidarRut
    String rut,

    @NotBlank(message = "La contraseña no puede estar vacía")
    String password

) {}

package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public record PantoneRequest(
        @NotBlank(message = "El nombre del color es obligatorio")
        String nombre,

        @NotBlank(message = "El código hexadecimal es obligatorio")
        String hex
) {
}
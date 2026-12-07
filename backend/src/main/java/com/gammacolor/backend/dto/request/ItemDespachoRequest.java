package com.gammacolor.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ItemDespachoRequest(
        @NotBlank(message = "El código de producto es obligatorio")
        String codProducto,
        @NotNull(message = "La cantidad entregada es obligatoria")
        @Min(value = 1, message = "La cantidad entregada debe ser al menos 1")
        Short cantidadEntregada
) {}

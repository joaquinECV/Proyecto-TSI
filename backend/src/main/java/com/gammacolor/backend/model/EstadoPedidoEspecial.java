package com.gammacolor.backend.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum EstadoPedidoEspecial {
    PENDIENTE('S', "Pendiente"),
    EN_PREPARACION('P', "En Preparación"),
    LISTO('L', "Listo para Retiro"),
    DESPACHADO('E', "Despachado"),
    CANCELADO('C', "Cancelado");

    private final char codigo;
    private final String etiqueta;

    public static EstadoPedidoEspecial fromCodigo(Character codigo) {
        if (codigo == null) {
            return PENDIENTE;
        }
        char upper = Character.toUpperCase(codigo);
        for (EstadoPedidoEspecial estado : values()) {
            if (estado.codigo == upper) {
                return estado;
            }
        }
        throw new IllegalArgumentException("Código de estado de pedido desconocido: " + codigo);
    }

    public static EstadoPedidoEspecial fromTexto(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException("El estado del pedido es obligatorio");
        }
        String limpio = valor.trim().toUpperCase();
        if (limpio.length() == 1) {
            return fromCodigo(limpio.charAt(0));
        }
        for (EstadoPedidoEspecial estado : values()) {
            if (estado.name().equals(limpio)) {
                return estado;
            }
        }
        throw new IllegalArgumentException("Estado de pedido no válido: " + valor);
    }
}
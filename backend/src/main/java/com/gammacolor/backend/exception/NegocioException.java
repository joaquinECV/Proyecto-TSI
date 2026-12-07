package com.gammacolor.backend.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Excepción de dominio controlada para reglas de negocio esperadas.
 * Su mensaje es seguro para ser expuesto al cliente en las respuestas HTTP.
 */
@Getter
public class NegocioException extends RuntimeException {

    private final HttpStatus status;

    public NegocioException(String message) {
        this(message, HttpStatus.BAD_REQUEST);
    }

    public NegocioException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }
}

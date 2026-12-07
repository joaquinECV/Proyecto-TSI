package com.gammacolor.backend.validations;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RutValidadorTest {

    private RutValidador validador;

    @BeforeEach
    void setUp() {
        validador = new RutValidador();
    }

    @Test
    @DisplayName("Debe aceptar RUTs válidos con dígito verificador numérico y con puntos/guión")
    void rutsValidosConDigitoNumerico() {
        assertTrue(validador.isValid("11111111-1", null));
        assertTrue(validador.isValid("22.222.222-2", null));
        assertTrue(validador.isValid("33333333-3", null));
        assertTrue(validador.isValid("44444444-4", null));
        assertTrue(validador.isValid("111111111", null));
    }

    @Test
    @DisplayName("Debe aceptar RUTs válidos con dígito verificador K (mayúscula y minúscula)")
    void rutsValidosConDigitoK() {
        assertTrue(validador.isValid("17649820-K", null));
        assertTrue(validador.isValid("17.649.820-k", null));
    }

    @Test
    @DisplayName("Debe rechazar RUTs inválidos, nulos o vacíos")
    void rutsInvalidos() {
        assertFalse(validador.isValid(null, null));
        assertFalse(validador.isValid("", null));
        assertFalse(validador.isValid("   ", null));
        assertFalse(validador.isValid("1", null));
        assertFalse(validador.isValid("11111111-2", null));
        assertFalse(validador.isValid("17649820-0", null));
    }

    @Test
    @DisplayName("Debe normalizar RUTs removiendo puntos y agregando guión con K en mayúscula")
    void normalizarRut() {
        assertEquals("17649820-K", RutValidador.normalizar("17.649.820-k"));
        assertEquals("11111111-1", RutValidador.normalizar("111111111"));
        assertNull(RutValidador.normalizar(null));
    }
}

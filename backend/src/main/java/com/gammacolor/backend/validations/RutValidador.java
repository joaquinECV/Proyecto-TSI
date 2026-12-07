package com.gammacolor.backend.validations;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class RutValidador implements ConstraintValidator<ValidarRut, String> {

    public static String normalizar(String rut) {
        if (rut == null) return null;
        String valorLimpio = rut.replaceAll("[^0-9kK]", "").toUpperCase();
        if (valorLimpio.length() < 2) return rut.trim().toUpperCase();
        return valorLimpio.substring(0, valorLimpio.length() - 1) + "-" + valorLimpio.charAt(valorLimpio.length() - 1);
    }

    @Override
    public boolean isValid(String rut, ConstraintValidatorContext context) {
        if (rut == null || rut.trim().isEmpty()) {
            return false;
        }

        String valorLimpio = rut.replaceAll("[^0-9kK]", "").toUpperCase();
        if (valorLimpio.length() < 2) return false;

        String cuerpo = valorLimpio.substring(0, valorLimpio.length() - 1);
        char dv = valorLimpio.charAt(valorLimpio.length() - 1);
        int suma = 0;
        int multiplo = 2;

        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplo;
            multiplo = multiplo < 7 ? multiplo + 1 : 2;
        }
        int dvEsperado = 11 - (suma % 11);
        char dvCalculado = (dvEsperado == 11) ? '0' : (dvEsperado == 10) ? 'K' : Character.forDigit(dvEsperado, 10);

        return dv == dvCalculado;
    }
}
package com.gammacolor.backend.dto.response;

public record QrResponse(
        String hashQr,
        String qrBase64
) {
}
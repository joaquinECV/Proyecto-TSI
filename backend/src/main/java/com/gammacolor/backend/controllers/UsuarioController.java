package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.request.CrearUsuarioRequest;
import com.gammacolor.backend.dto.request.EditarUsuarioRequest;
import com.gammacolor.backend.dto.response.UsuarioResponse;
import com.gammacolor.backend.services.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {
    private final UsuarioService usuarioService;

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> obtenerListaUsuarios() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> registrarUsuario(@Valid @RequestBody CrearUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.registrarUsuario(request));
    }

    @PutMapping("/{idUsuario}")
    public ResponseEntity<UsuarioResponse> actualizarUsuario(
            @PathVariable Integer idUsuario,
            @Valid @RequestBody EditarUsuarioRequest request
    ) {
        return ResponseEntity.ok(usuarioService.actualizarUsuario(idUsuario, request));
    }

    @PutMapping("/estado/{idUsuario}")
    public ResponseEntity<Void> deshabilitarUsuario(@PathVariable Integer idUsuario) {
        usuarioService.deshabilitarUsuario(idUsuario);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{idUsuario}")
    public ResponseEntity<Void> eliminarUsuario(@PathVariable Integer idUsuario) {
        usuarioService.eliminarUsuario(idUsuario);
        return ResponseEntity.noContent().build();
    }
}
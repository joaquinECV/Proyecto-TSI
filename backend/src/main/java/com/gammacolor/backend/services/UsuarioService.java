package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.CrearUsuarioRequest;
import com.gammacolor.backend.dto.request.EditarUsuarioRequest;
import com.gammacolor.backend.dto.response.UsuarioResponse;
import com.gammacolor.backend.entities.Usuario;
import com.gammacolor.backend.repositories.UsuarioRepository;
import com.gammacolor.backend.validations.RutValidador;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UsuarioService {
    private static final Set<String> ROLES_VALIDOS = Set.of(
            "ROLE_GERENTE",
            "ROLE_JEFE_BODEGA",
            "ROLE_OPERARIO_BODEGA",
            "ROLE_VENDEDOR"
    );

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioResponse registrarUsuario(CrearUsuarioRequest request) {
        String rutNormalizado = RutValidador.normalizar(request.rut());
        String rolNormalizado = normalizarYValidarRol(request.rol());

        if (usuarioRepository.findByRut(rutNormalizado).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El RUT ingresado ya está registrado");
        }

        Usuario nuevoUsuario = Usuario.builder()
                .rut(rutNormalizado)
                .nombreCompleto(request.nombreCompleto().trim())
                .password(passwordEncoder.encode(request.password()))
                .rol(rolNormalizado)
                .activo(true)
                .build();
        Usuario usuarioGuardado = usuarioRepository.save(nuevoUsuario);

        return mapearAResponse(usuarioGuardado);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarUsuarios() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional
    public UsuarioResponse actualizarUsuario(Integer idUsuario, EditarUsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        String rolNormalizado = normalizarYValidarRol(request.rol());

        if (Boolean.FALSE.equals(request.activo()) && esUsuarioAutenticado(usuario)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes deshabilitar tu propia cuenta en sesión.");
        }

        usuario.setNombreCompleto(request.nombreCompleto().trim());
        usuario.setRol(rolNormalizado);

        if (request.activo() != null) {
            usuario.setActivo(request.activo());
        }
        if (request.password() != null && !request.password().trim().isEmpty()) {
            if (request.password().trim().length() < 6) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña debe tener al menos 6 caracteres.");
            }
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }

        return mapearAResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void deshabilitarUsuario(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        if (esUsuarioAutenticado(usuario) && Boolean.TRUE.equals(usuario.getActivo())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes deshabilitar tu propia cuenta en sesión.");
        }

        usuario.setActivo(!usuario.getActivo());
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void eliminarUsuario(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        if (esUsuarioAutenticado(usuario)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propia cuenta en sesión.");
        }

        usuarioRepository.delete(usuario);
    }

    private String normalizarYValidarRol(String rol) {
        if (rol == null || rol.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El rol es obligatorio.");
        }
        String limpio = rol.trim().toUpperCase();
        if (!limpio.startsWith("ROLE_")) {
            limpio = "ROLE_" + limpio;
        }
        if (!ROLES_VALIDOS.contains(limpio)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol no válido: " + rol);
        }
        return limpio;
    }

    private boolean esUsuarioAutenticado(Usuario usuario) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.isAuthenticated() && usuario.getRut().equalsIgnoreCase(auth.getName());
    }

    private UsuarioResponse mapearAResponse(Usuario u) {
        return new UsuarioResponse(
                u.getIdUsuario(),
                u.getRut(),
                u.getNombreCompleto(),
                u.getRol(),
                u.getActivo()
        );
    }
}
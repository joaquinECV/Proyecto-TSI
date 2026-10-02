package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.request.CrearUsuarioRequest;
import com.gammacolor.backend.dto.request.EditarUsuarioRequest;
import com.gammacolor.backend.dto.request.LoginRequest;
import com.gammacolor.backend.dto.response.UsuarioResponse;
import com.gammacolor.backend.entities.Usuario;
import com.gammacolor.backend.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioResponse registrarUsuario(CrearUsuarioRequest request){
        if(usuarioRepository.findByRut(request.rut()).isPresent()){
            throw new RuntimeException("El RUT ingresado ya esta registrado");
        }

        Usuario nuevoUsuario = Usuario.builder()
                .rut(request.rut())
                .nombreCompleto(request.nombreCompleto())
                .password(passwordEncoder.encode(request.password()))
                .rol(request.rol())
                .activo(true)
                .build();
        Usuario usuarioGuardado = usuarioRepository.save(nuevoUsuario);

        return new UsuarioResponse(
                usuarioGuardado.getIdUsuario(),
                usuarioGuardado.getRut(),
                usuarioGuardado.getNombreCompleto(),
                usuarioGuardado.getRol(),
                usuarioGuardado.getActivo()

        );
    }


    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarUsuarios(){
        List<Usuario> usuarios = usuarioRepository.findAll();

        return usuarios.stream()
                .map(u -> new UsuarioResponse(
                        u.getIdUsuario(),
                        u.getRut(),
                        u.getNombreCompleto(),
                        u.getRol(),
                        u.getActivo()
                )).collect(Collectors.toList());
    }

    @Transactional
    public UsuarioResponse actualizarUsuario(Integer idUsuario, EditarUsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        usuario.setNombreCompleto(request.nombreCompleto());
        usuario.setRol(request.rol());

        if (request.activo() != null) {
            usuario.setActivo(request.activo());
        }
        if (request.password() != null && !request.password().trim().isEmpty()) {
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }

        Usuario usuarioActualizado = usuarioRepository.save(usuario);

        return new UsuarioResponse(
                usuarioActualizado.getIdUsuario(),
                usuarioActualizado.getRut(),
                usuarioActualizado.getNombreCompleto(),
                usuarioActualizado.getRol(),
                usuarioActualizado.getActivo()
        );
    }

    @Transactional
    public void deshabilitarUsuario(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        usuario.setActivo(!usuario.getActivo());

        usuarioRepository.save(usuario);
    }
    @Transactional
    public void eliminarUsuario(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));


        usuarioRepository.delete(usuario);
    }
}

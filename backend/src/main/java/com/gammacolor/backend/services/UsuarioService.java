package com.gammacolor.backend.services;


import com.gammacolor.backend.dto.request.CrearUsuarioRequest;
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
                usuarioGuardado.getRol()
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
                        u.getRol()
                )).collect(Collectors.toList());
    }
}

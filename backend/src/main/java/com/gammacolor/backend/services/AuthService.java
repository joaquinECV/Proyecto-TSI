package com.gammacolor.backend.services;

import com.gammacolor.backend.dto.request.LoginRequest;
import com.gammacolor.backend.dto.response.AuthResponse;
import com.gammacolor.backend.dto.response.UsuarioResponse;
import com.gammacolor.backend.entities.Usuario;
import com.gammacolor.backend.exception.NegocioException;
import com.gammacolor.backend.repositories.UsuarioRepository;
import com.gammacolor.backend.security.CustomUserDetails;
import com.gammacolor.backend.security.JwtService;
import com.gammacolor.backend.validations.RutValidador;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    @Transactional(readOnly = true)
    public AuthResponse autenticarUsuario(LoginRequest request) {
        String rutNormalizado = RutValidador.normalizar(request.rut());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        rutNormalizado,
                        request.password()
                )
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails);
        Usuario usuario = usuarioRepository.findByRut(rutNormalizado)
                .orElseThrow(() -> new NegocioException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        UsuarioResponse usuarioResponse = new UsuarioResponse(
                userDetails.getIdUsuario(),
                usuario.getRut(),
                usuario.getNombreCompleto(),
                usuario.getRol(),
                usuario.getActivo()
        );
        return new AuthResponse(token, usuarioResponse);
    }
}
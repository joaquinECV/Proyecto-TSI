package com.gammacolor.backend.security;

import com.gammacolor.backend.entities.Usuario;
import com.gammacolor.backend.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String rut) throws UsernameNotFoundException {

        Usuario usuario = usuarioRepository.findByRut(rut)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado con RUT: " + rut));

        return new CustomUserDetails(usuario);
    }
}
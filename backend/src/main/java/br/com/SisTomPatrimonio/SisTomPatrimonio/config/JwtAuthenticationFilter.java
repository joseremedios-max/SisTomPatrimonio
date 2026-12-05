package br.com.SisTomPatrimonio.SisTomPatrimonio.config;

import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.JwtService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public JwtAuthenticationFilter(
            ObjectProvider<JwtService> jwtServiceProvider,
            ObjectProvider<UsuarioRepository> usuarioRepositoryProvider) {
        this.jwtService = jwtServiceProvider.getIfAvailable();
        this.usuarioRepository = usuarioRepositoryProvider.getIfAvailable();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (jwtService != null && header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = jwtService.validar(header.substring(7));
                if (jwtService.isRefreshToken(claims)) {
                    SecurityContextHolder.clearContext();
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Refresh token não pode ser usado como access token.");
                    return;
                }
                String perfil = jwtService.extrairPerfil(claims);

                // Bloqueio imediato de tokens JWT de contas inativadas/suspensas (Soft Delete)
                if (usuarioRepository != null && claims.getSubject() != null) {
                    try {
                        UUID usuarioId = UUID.fromString(claims.getSubject());
                        var optUsuario = usuarioRepository.findById(usuarioId);
                        if (optUsuario.isPresent() && !Boolean.TRUE.equals(optUsuario.get().getAtivo())) {
                            SecurityContextHolder.clearContext();
                            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Conta inativada ou suspensa pela Administração.");
                            return;
                        }
                    } catch (IllegalArgumentException ignored) {
                        // Subject não é UUID (ex: testes sintéticos)
                    }
                }

                var authentication = new UsernamePasswordAuthenticationToken(
                        claims.getSubject(), null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + perfil)));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (RuntimeException ex) {
                SecurityContextHolder.clearContext();
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token inválido ou expirado.");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}

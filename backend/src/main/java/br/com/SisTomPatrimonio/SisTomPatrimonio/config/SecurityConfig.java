package br.com.SisTomPatrimonio.SisTomPatrimonio.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final List<String> allowedOrigins;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            @Value("${security.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}") String allowedOriginsCsv) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.allowedOrigins = Arrays.stream(allowedOriginsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Rotas públicas e de autenticação
                .requestMatchers(HttpMethod.POST, "/api/v1/cadastros/relatos-inconsistencia").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/cadastros/relatos-inconsistencia").permitAll()
                .requestMatchers(HttpMethod.PATCH, "/api/v1/cadastros/relatos-inconsistencia/**")
                    .hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers(
                        "/api/v1/bens-culturais/publicos/**",
                        "/api/v1/public/**",
                        "/api/v1/territorial/**",
                        "/api/v1/documentos/publicos/**",
                        "/api/usuarios/autenticar",
                        "/api/usuarios/refresh",
                        "/api/usuarios/logout",
                        "/error",
                        "/actuator/health",
                        "/api/actuator/health"
                ).permitAll()

                .requestMatchers(HttpMethod.GET, "/api/bens/**", "/api/eventos/**", "/api/salvaguardas/**")
                    .hasAnyRole("ADMIN", "TECNICO", "JURIDICO", "CONSULTOR", "LEITOR")
                .requestMatchers("/api/bens/**", "/api/eventos/**", "/api/salvaguardas/**")
                    .hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers(HttpMethod.GET, "/api/processos-judiciais/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR", "LEITOR")
                .requestMatchers("/api/processos-judiciais/**").hasAnyRole("ADMIN", "JURIDICO")
                .requestMatchers(HttpMethod.GET, "/api/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR", "LEITOR")
                .requestMatchers(HttpMethod.POST, "/api/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR")
                .requestMatchers("/api/documentos/**").hasAnyRole("ADMIN", "JURIDICO", "TECNICO")
                .requestMatchers("/api/usuarios").hasRole("ADMIN")
                .requestMatchers("/api/v1/administracao/**", "/api/v1/configuracoes/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/auditorias/**").hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers(HttpMethod.GET, "/api/v1/processos-judiciais/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR", "LEITOR")
                .requestMatchers("/api/v1/processos-judiciais/**").hasAnyRole("ADMIN", "JURIDICO")
                .requestMatchers(HttpMethod.GET, "/api/v1/protecoes/**")
                    .hasAnyRole("ADMIN", "TECNICO", "JURIDICO", "CONSULTOR", "LEITOR")
                .requestMatchers("/api/v1/protecoes/**", "/api/v1/salvaguardas/**")
                    .hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers("/api/v1/vistorias/**").hasAnyRole("ADMIN", "TECNICO", "CONSULTOR")
                .requestMatchers("/api/v1/documentos/quarentena-clamav").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/documentos/*/sobrepor-clamav").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR", "LEITOR")
                .requestMatchers(HttpMethod.POST, "/api/v1/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO", "CONSULTOR")
                .requestMatchers(HttpMethod.PUT, "/api/v1/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/documentos/**")
                    .hasAnyRole("ADMIN", "JURIDICO", "TECNICO")
                .requestMatchers(HttpMethod.POST, "/api/v1/relatorios/templates/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/relatorios/templates/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/relatorios/templates/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/relatorios/exportar/tce", "/api/v1/relatorios/exportar/transparencia")
                    .hasRole("ADMIN")
                .requestMatchers("/api/v1/dashboard/**", "/api/v1/relatorios/**")
                    .hasAnyRole("ADMIN", "TECNICO", "JURIDICO", "CONSULTOR", "LEITOR")
                .requestMatchers(HttpMethod.GET, "/api/v1/risco/**")
                    .hasAnyRole("ADMIN", "TECNICO", "JURIDICO", "CONSULTOR", "LEITOR")
                .requestMatchers(HttpMethod.POST, "/api/v1/risco/alerta-manual").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/risco/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/risco/**").hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers(HttpMethod.GET, "/api/v1/gis/exportar-geojson").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/gis/camadas/*/validar").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/gis/ponto-vistoria")
                    .hasAnyRole("ADMIN", "TECNICO", "CONSULTOR")
                .requestMatchers(HttpMethod.GET, "/api/v1/gis/**")
                    .hasAnyRole("ADMIN", "TECNICO", "JURIDICO", "CONSULTOR", "LEITOR")
                .requestMatchers(HttpMethod.PUT, "/api/v1/gis/**").hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/gis/**").hasAnyRole("ADMIN", "TECNICO")
                .requestMatchers("/api/v1/**").authenticated()
                .anyRequest().denyAll())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(List.of("Authorization", "Cache-Control", "Content-Type", "X-Usuario-Id"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}

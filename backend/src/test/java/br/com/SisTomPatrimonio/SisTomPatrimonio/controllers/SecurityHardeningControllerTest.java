package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.AbstractIntegrationTest;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.JwtService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@AutoConfigureMockMvc
class SecurityHardeningControllerTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Test
    @DisplayName("Rotas legadas (/api/processos-judiciais, /api/bens) devem bloquear acesso anonimo")
    void deveBloquearRotasLegadasSemAutenticacao() throws Exception {
        mockMvc.perform(get("/api/processos-judiciais"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/bens"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Refresh token nao deve ser aceito como Bearer access token no filtro JWT")
    void deveRejeitarRefreshTokenComoAccessToken() throws Exception {
        Usuario admin = Usuario.builder()
                .id(UUID.randomUUID())
                .email("admin.hardening@secma.ma.gov.br")
                .perfil(PerfilUsuario.ADMIN)
                .ativo(true)
                .build();

        String refreshToken = jwtService.gerarRefreshToken(admin);

        mockMvc.perform(get("/api/v1/auditorias")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + refreshToken))
                .andExpect(status().isUnauthorized());
    }
}


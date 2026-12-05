package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.AbstractIntegrationTest;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@AutoConfigureMockMvc
class ProcessoJudicialControllerTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtService jwtService;

    private String tokenJuridico() {
        return jwtService.gerarToken(Usuario.builder()
                .id(UUID.randomUUID())
                .nome("Procurador Teste")
                .email("procurador.teste@pge.ma.gov.br")
                .perfil(PerfilUsuario.JURIDICO)
                .ativo(true)
                .build());
    }

    @Test
    @DisplayName("Deve cadastrar um novo processo judicial no padrao CNJ autenticado como JURIDICO")
    void deveCadastrarProcessoJudicial() throws Exception {
        ProcessoJudicialDTO dto = new ProcessoJudicialDTO(
                null,
                "0809988-55.2026.8.10.0001",
                "Tribunal de Justiça do Maranhão",
                null,
                FaseProcessoJudicial.INICIAL,
                null,
                "Ação de Desapropriação e Conservação"
        );

        mockMvc.perform(post("/api/processos-judiciais")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenJuridico())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.numeroProcesso").value("0809988-55.2026.8.10.0001"));
    }

    @Test
    @DisplayName("Deve listar todos os processos judiciais")
    void deveListarProcessosJudiciais() throws Exception {
        mockMvc.perform(get("/api/processos-judiciais")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenJuridico()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}

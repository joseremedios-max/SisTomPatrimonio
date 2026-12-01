package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RiscoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.RelatoInconsistencia;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.RelatoInconsistenciaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RiscoServiceTest {

    @Mock
    private BemCulturalRepository bemRepository;

    @Mock
    private VistoriaRepository vistoriaRepository;

    @Mock
    private RelatoInconsistenciaRepository relatoRepository;

    @InjectMocks
    private RiscoService riscoService;

    @AfterEach
    void limpar() {
        SecurityContextHolder.clearContext();
    }

    private void autenticar(String email, String role) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                )
        );
    }

    @Test
    @DisplayName("ADMIN deve criar alerta manual de risco extremo (ex: Defesa Civil)")
    void adminDeveCriarAlertaManualDeRiscoExtremo() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");
        UUID bemId = UUID.randomUUID();
        BemCultural bem = BemCultural.builder().id(bemId).codigo("SLZ-001").nome("Casarão da Praia Grande").build();

        when(bemRepository.findById(bemId)).thenReturn(Optional.of(bem));
        when(bemRepository.save(any(BemCultural.class))).thenAnswer(i -> i.getArgument(0));

        RiscoDTOs.OcorrenciaRiscoDTO dto = riscoService.criarAlertaManualAdmin(
                RiscoDTOs.CriarAlertaManualRequest.builder()
                        .bemId(bemId)
                        .nivelRisco("CRITICO")
                        .origemExterna("Defesa Civil Estadual — Ofício nº 142/2026")
                        .descricao("Risco de desabamento iminente de fachada após chuvas.")
                        .build(),
                "10.0.0.1"
        );

        assertEquals("CRITICO", dto.getNivelRisco());
        assertEquals("ALERTA_EXECUTIVO_ADMIN", dto.getOrigem());
    }

    @Test
    @DisplayName("TECNICO precisa de justificativa pericial para encerrar alerta CRITICO como RESOLVIDO")
    void tecnicoPrecisaJustificativaParaResolverRiscoCritico() {
        autenticar("tecnico@secma.ma.gov.br", "TECNICO");
        UUID bemId = UUID.randomUUID();
        BemCultural bem = BemCultural.builder()
                .id(bemId)
                .codigo("SLZ-002")
                .nome("Sítio Arqueológico Pindoba")
                .dadosEspecificos(new HashMap<>(Map.of("nivelRisco", "CRITICO")))
                .build();

        when(bemRepository.findById(bemId)).thenReturn(Optional.of(bem));

        assertThrows(RegraNegocioRunTime.class, () -> riscoService.atualizarClassificacaoRisco(
                bemId,
                RiscoDTOs.AtualizarRiscoRequest.builder().statusTriagem("RESOLVIDO").justificativa("ok").build(),
                "127.0.0.1"
        ));
    }

    @Test
    @DisplayName("JURIDICO, CONSULTOR e LEITOR sao bloqueados de editar risco ou arquivar alertas")
    void perfisConsultivosBloqueadosDeEditarOuArquivar() {
        UUID bemId = UUID.randomUUID();
        for (String role : List.of("JURIDICO", "CONSULTOR", "LEITOR")) {
            autenticar(role.toLowerCase() + "@secma.ma.gov.br", role);
            assertThrows(AccessDeniedException.class, () -> riscoService.atualizarClassificacaoRisco(
                    bemId,
                    RiscoDTOs.AtualizarRiscoRequest.builder().nivelRisco("BAIXO").build(),
                    "127.0.0.1"
            ));
            assertThrows(AccessDeniedException.class, () -> riscoService.arquivarFalsoAlertaAdmin(
                    "OUVIDORIA_CIDADA", bemId, "Tentativa indevida de arquivamento", "127.0.0.1"
            ));
        }
    }

    @Test
    @DisplayName("ADMIN deve arquivar alerta falso da Ouvidoria com justificativa obrigatoria")
    void adminDeveArquivarFalsoAlertaOuvidoria() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");
        UUID relatoId = UUID.randomUUID();
        RelatoInconsistencia relato = RelatoInconsistencia.builder()
                .id(relatoId)
                .status("ABERTO")
                .descricao("Alegação de queda de parede")
                .build();

        when(relatoRepository.findById(relatoId)).thenReturn(Optional.of(relato));
        when(relatoRepository.save(any(RelatoInconsistencia.class))).thenAnswer(i -> i.getArgument(0));

        riscoService.arquivarFalsoAlertaAdmin(
                "OUVIDORIA_CIDADA",
                relatoId,
                "Confirmado em campo que trata-se de reforma regular devidamente autorizada pelo IPHAN.",
                "192.168.1.20"
        );

        assertEquals("ARQUIVADO", relato.getStatus());
        verify(relatoRepository, times(1)).save(relato);
    }
}

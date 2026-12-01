package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoJudicialRepository;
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

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RelatorioServiceTest {

    @Mock
    private BemCulturalRepository bemRepository;

    @Mock
    private VistoriaRepository vistoriaRepository;

    @Mock
    private ProcessoJudicialRepository processoRepository;

    @InjectMocks
    private RelatorioService relatorioService;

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
    @DisplayName("ADMIN gerencia templates oficiais e exporta CSV TCE e Transparencia sanitizado")
    void adminGerenciaTemplatesEExportacoesGovernamentais() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");

        RelatorioDTOs.TemplateRelatorioDTO criado = relatorioService.criarTemplateAdmin(
                RelatorioDTOs.TemplateRelatorioDTO.builder()
                        .nome("Risco Crítico Centro Histórico 2026")
                        .tipoConsulta("RISCO_VISTORIA_PROCESSO")
                        .build(),
                "127.0.0.1"
        );
        assertNotNull(criado.getId());

        BemCultural publico = BemCultural.builder().id(UUID.randomUUID()).codigo("SLZ-1").nome("Palácio").natureza("MATERIAL_EDIFICADO").status("TOMBADO").restrito(false).build();
        BemCultural sigiloso = BemCultural.builder().id(UUID.randomUUID()).codigo("ARQ-1").nome("Sítio Sigiloso").natureza("ARQUEOLOGICO").status("PUBLICADO").restrito(true).classificacao("SIGILOSA").build();
        when(bemRepository.findAll()).thenReturn(List.of(publico, sigiloso));

        String csvTransparencia = relatorioService.exportarCsvTransparenciaSanitizadoAdmin("127.0.0.1");
        assertTrue(csvTransparencia.contains("SLZ-1"));
        assertFalse(csvTransparencia.contains("ARQ-1"));
    }

    @Test
    @DisplayName("LEITOR gera consultas dinamicas mas nao pode editar nem remover templates do ADMIN")
    void leitorBloqueadoEmTemplatesOficiais() {
        autenticar("auditor@tce.ma.gov.br", "LEITOR");

        assertThrows(AccessDeniedException.class, () -> relatorioService.removerTemplateAdmin("tpl-risco-centro-2026", "127.0.0.1"));
        assertThrows(AccessDeniedException.class, () -> relatorioService.exportarCsvTceAdmin("127.0.0.1"));
    }

    @Test
    @DisplayName("TECNICO e bloqueado de extrair relatorio consolidado de auditoria de acessos de usuarios")
    void tecnicoBloqueadoEmAuditoriaDeUsuarios() {
        autenticar("tecnico@secma.ma.gov.br", "TECNICO");

        assertThrows(AccessDeniedException.class, () -> relatorioService.executarConsultaDinamica(
                RelatorioDTOs.ConsultaRelatorioRequest.builder().tipoConsulta("AUDITORIA_USUARIOS").build(),
                "127.0.0.1"
        ));
    }

    @Test
    @DisplayName("Apenas JURIDICO pode extrair movimentacoes explicitas de processos em Segredo de Justica")
    void apenasJuridicoExtraiMovimentacoesSegredoDeJustica() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");
        assertThrows(AccessDeniedException.class, () -> relatorioService.executarConsultaDinamica(
                RelatorioDTOs.ConsultaRelatorioRequest.builder().tipoConsulta("SEGREDO_JUSTICA_MOVIMENTACOES").build(),
                "127.0.0.1"
        ));

        autenticar("procurador@pge.ma.gov.br", "JURIDICO");
        ProcessoJudicial sigiloso = ProcessoJudicial.builder()
                .id(UUID.randomUUID())
                .numeroProcesso("0809876-12.2026.4.01.3700")
                .tribunal("TRF1")
                .fase(FaseProcessoJudicial.INSTRUCAO)
                .segredoJustica(true)
                .build();
        when(processoRepository.findAll()).thenReturn(List.of(sigiloso));

        RelatorioDTOs.ResultadoRelatorioDTO res = relatorioService.executarConsultaDinamica(
                RelatorioDTOs.ConsultaRelatorioRequest.builder().tipoConsulta("SEGREDO_JUSTICA_MOVIMENTACOES").build(),
                "127.0.0.1"
        );
        assertEquals(1, res.getTotalRegistros());
        assertFalse(res.getSanitizado());
    }

    @Test
    @DisplayName("CONSULTOR tem visao tunel restrita a sua propria producao individual de laudos")
    void consultorVisaoTunelSomentePropriaProducao() {
        autenticar("joao.consultor@secma.ma.gov.br", "CONSULTOR");

        assertThrows(AccessDeniedException.class, () -> relatorioService.executarConsultaDinamica(
                RelatorioDTOs.ConsultaRelatorioRequest.builder().tipoConsulta("RISCO_VISTORIA_PROCESSO").build(),
                "127.0.0.1"
        ));

        Usuario joao = Usuario.builder().id(UUID.randomUUID()).email("joao.consultor@secma.ma.gov.br").build();
        Usuario outro = Usuario.builder().id(UUID.randomUUID()).email("maria.consultora@secma.ma.gov.br").build();
        Vistoria v1 = Vistoria.builder().id(UUID.randomUUID()).codigo("V-01").status("REALIZADA").responsavel(joao).homologada(true).build();
        Vistoria v2 = Vistoria.builder().id(UUID.randomUUID()).codigo("V-02").status("REALIZADA").responsavel(outro).homologada(true).build();
        when(vistoriaRepository.findAll()).thenReturn(List.of(v1, v2));

        RelatorioDTOs.ResultadoRelatorioDTO res = relatorioService.executarConsultaDinamica(
                RelatorioDTOs.ConsultaRelatorioRequest.builder().tipoConsulta("PRODUCAO_INDIVIDUAL_CONSULTOR").build(),
                "127.0.0.1"
        );
        assertEquals(1, res.getTotalRegistros());
        assertEquals("V-01", res.getLinhas().get(0).get("codigo"));
    }
}

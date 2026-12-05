package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.VistoriaDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusVistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class VistoriaGovernancaServiceTest {

    @InjectMocks
    private VistoriaService service;

    @Mock
    private VistoriaRepository vistoriaRepository;

    @Mock
    private BemCulturalRepository bemCulturalRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private UUID vistoriaId;
    private BemCultural bemMock;
    private Usuario responsavelMock;

    @BeforeEach
    void setup() {
        vistoriaId = UUID.randomUUID();
        bemMock = BemCultural.builder()
                .id(UUID.randomUUID())
                .codigo("BEM-001")
                .nome("Teatro Arthur Azevedo")
                .natureza(NaturezaBem.MATERIAL_EDIFICADO.name())
                .status("PUBLICADO")
                .build();
        responsavelMock = Usuario.builder()
                .id(UUID.randomUUID())
                .nome("Engenheiro Roberto")
                .perfil(PerfilUsuario.TECNICO)
                .build();
    }

    @Test
    @DisplayName("Deve permitir ao ADMIN revisar Matriz de Patologias e consolidar laudo vindo do PWA Offline")
    public void deveRevisarMatrizPatologiasEConsolidarLaudoPwaAdmin() {
        UUID adminId = UUID.randomUUID();
        Usuario admin = Usuario.builder()
                .id(adminId)
                .nome("Coordenador ADMIN")
                .perfil(PerfilUsuario.ADMIN)
                .build();

        Vistoria vistoriaPwa = Vistoria.builder()
                .id(vistoriaId)
                .codigo("VIS-2026-PWA-01")
                .bem(bemMock)
                .responsavel(responsavelMock)
                .status(StatusVistoria.EM_ANALISE.name())
                .patologias(Map.of(
                        "sincronizadoPwa", true,
                        "statusSincronizacaoPwa", "EM_REVISAO",
                        "itens", List.of(Map.of("tipo", "Fissura superficial", "severidade", "BAIXA"))
                ))
                .homologada(false)
                .build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoriaPwa));
        Mockito.when(usuarioRepository.findById(adminId)).thenReturn(Optional.of(admin));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> novaMatriz = Map.of(
                "itens", List.of(
                        Map.of("tipo", "Fissura estrutural grave", "severidade", "CRITICA", "descricao", "Reclassificada pelo ADMIN após análise das fotos.")
                )
        );

        VistoriaDTOs.Response consolidada = service.revisarLaudoAdmin(
                vistoriaId,
                adminId,
                novaMatriz,
                "Resumo revisado pelo QA do ADMIN.",
                "Escoramento emergencial imediato.",
                "PRECARIO",
                "CRITICO",
                null,
                "REALIZADA",
                true
        );

        Assertions.assertEquals("REALIZADA", consolidada.getStatus());
        Assertions.assertTrue(consolidada.getHomologada());
        Assertions.assertEquals("CRITICO", consolidada.getNivelRisco());
        Assertions.assertEquals("APROVADO_CONSOLIDADO", consolidada.getPatologias().get("statusSincronizacaoPwa"));
        verify(eventPublisher, times(1)).publishEvent(any(AuditoriaEvent.class));
    }

    @Test
    @DisplayName("Deve exigir justificativa formal e gravar Auditoria Append-Only com IP ao remover laudo duplicado pelo ADMIN")
    public void deveExcluirLaudoDuplicadoComAuditoriaEJustificativaFormal() {
        UUID adminId = UUID.randomUUID();
        Usuario admin = Usuario.builder()
                .id(adminId)
                .nome("Coordenador ADMIN")
                .perfil(PerfilUsuario.ADMIN)
                .build();

        Vistoria duplicada = Vistoria.builder()
                .id(vistoriaId)
                .codigo("VIS-2026-PWA-01-DUP")
                .bem(bemMock)
                .status(StatusVistoria.EM_ANALISE.name())
                .resumo("Envio duplicado 3G")
                .build();

        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.excluirComAuditoria(vistoriaId, adminId, "DUPLICIDADE_PWA", "   ", "192.168.1.10");
        });

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(duplicada));
        Mockito.when(usuarioRepository.findById(adminId)).thenReturn(Optional.of(admin));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenAnswer(inv -> inv.getArgument(0));

        service.excluirComAuditoria(
                vistoriaId,
                adminId,
                "DUPLICIDADE_SINCRONIZACAO_PWA",
                "Descarte de laudo duplicado enviado duas vezes pelo Consultor em oscilação de rede 3G.",
                "192.168.1.10"
        );

        Assertions.assertEquals(StatusVistoria.CANCELADA.name(), duplicada.getStatus());
        Assertions.assertEquals(true, duplicada.getPatologias().get("excluidoLogicamente"));
        verify(vistoriaRepository, times(1)).save(duplicada);
        verify(eventPublisher, times(1)).publishEvent(any(AuditoriaEvent.class));
    }

    @Test
    @DisplayName("Deve aplicar matriz RBAC para CONSULTOR (bloqueio apos sincronizacao e bloqueio de exclusao) e TECNICO (revisao e exclusao auditada)")
    public void deveRespeitarRbacConsultorETecnicoNoModuloVistorias() {
        UUID consultorId = UUID.randomUUID();
        UUID tecnicoId = UUID.randomUUID();

        Usuario consultor = Usuario.builder()
                .id(consultorId)
                .nome("Consultor Credenciado")
                .email("consultor@credenciado.ma.gov.br")
                .perfil(PerfilUsuario.CONSULTOR)
                .build();

        Usuario tecnico = Usuario.builder()
                .id(tecnicoId)
                .nome("Perito Técnico SECMA")
                .email("tecnico@secma.ma.gov.br")
                .perfil(PerfilUsuario.TECNICO)
                .build();

        Vistoria vistoriaSincronizada = Vistoria.builder()
                .id(vistoriaId)
                .codigo("VIS-2026-CAMPO-01")
                .bem(bemMock)
                .responsavel(consultor)
                .status(StatusVistoria.EM_ANALISE.name())
                .resumo("Laudo enviado de campo pelo Consultor via PWA.")
                .recomendacao("Verificar infiltração.")
                .homologada(false)
                .build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoriaSincronizada));
        Mockito.when(usuarioRepository.findById(consultorId)).thenReturn(Optional.of(consultor));
        Mockito.when(usuarioRepository.findById(tecnicoId)).thenReturn(Optional.of(tecnico));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenAnswer(inv -> inv.getArgument(0));

        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.registrarLaudo(
                    vistoriaId,
                    Map.of(),
                    "Tentativa de alteração pós-sincronização pelo Consultor",
                    "Nova recomendação",
                    java.time.OffsetDateTime.now(),
                    "REGULAR",
                    "MEDIO",
                    null,
                    consultorId
            );
        });

        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.excluirComAuditoria(
                    vistoriaId,
                    consultorId,
                    "ERRO_OPERACIONAL_CAMPO",
                    "Tentativa de exclusão pelo Consultor",
                    "10.0.0.15"
            );
        });

        VistoriaDTOs.Response revisadaPeloTecnico = service.revisarLaudoAdmin(
                vistoriaId,
                tecnicoId,
                Map.of("itens", List.of(Map.of("tipo", "Infiltração ascendente", "severidade", "ALTA"))),
                "Laudo revisado e complementado pelo Perito Técnico SECMA.",
                "Executar drenagem perimetral.",
                "RUIM",
                "ALTO",
                null,
                "REALIZADA",
                false
        );
        Assertions.assertEquals("REALIZADA", revisadaPeloTecnico.getStatus());

        service.excluirComAuditoria(
                vistoriaId,
                tecnicoId,
                "DUPLICIDADE_SINCRONIZACAO_PWA",
                "Laudo descartado pelo Perito Técnico por duplicidade operacional em campo.",
                "10.0.0.20"
        );
        Assertions.assertEquals(StatusVistoria.CANCELADA.name(), vistoriaSincronizada.getStatus());
    }
}


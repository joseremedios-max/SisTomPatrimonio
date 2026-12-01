package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.VistoriaDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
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

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class VistoriaServiceTest {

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

    private UUID bemId;
    private UUID responsavelId;
    private UUID organizacaoId;
    private UUID vistoriaId;
    private BemCultural bemMock;
    private Usuario responsavelMock;
    private Organizacao organizacaoMock;

    @BeforeEach
    void setup() {
        bemId = UUID.randomUUID();
        responsavelId = UUID.randomUUID();
        organizacaoId = UUID.randomUUID();
        vistoriaId = UUID.randomUUID();

        bemMock = BemCultural.builder()
                .id(bemId)
                .codigo("BEM-001")
                .nome("Teatro Arthur Azevedo")
                .natureza(NaturezaBem.MATERIAL_EDIFICADO.name())
                .status("PUBLICADO")
                .build();

        responsavelMock = Usuario.builder()
                .id(responsavelId)
                .nome("Engenheiro Roberto")
                .perfil(PerfilUsuario.TECNICO)
                .build();

        organizacaoMock = Organizacao.builder()
                .id(organizacaoId)
                .nome("SECMA")
                .build();
    }

    @Test
    @DisplayName("Deve criar vistoria com sucesso definindo status PLANEJADA")
    public void deveCriarVistoriaComSucesso() {
        VistoriaDTOs.Request request = VistoriaDTOs.Request.builder()
                .codigo("VIS-2026-001")
                .bemId(bemId)
                .responsavelId(responsavelId)
                .organizacaoId(organizacaoId)
                .agendadaEm(OffsetDateTime.now().plusDays(10))
                .situacaoConservacao("BOM")
                .nivelRisco("BAIXO")
                .resumo("Vistoria periódica preventiva.")
                .recomendacao("Manutenção ordinária das calhas.")
                .equipe(Map.of("coordenador", "Roberto"))
                .patologias(Map.of("infiltracao", "leve"))
                .build();

        Vistoria vistoriaSalva = Vistoria.builder()
                .id(vistoriaId)
                .codigo(request.getCodigo())
                .bem(bemMock)
                .responsavel(responsavelMock)
                .organizacao(organizacaoMock)
                .status(StatusVistoria.PLANEJADA.name())
                .agendadaEm(request.getAgendadaEm())
                .situacaoConservacao(request.getSituacaoConservacao())
                .nivelRisco(request.getNivelRisco())
                .homologada(false)
                .criadoEm(OffsetDateTime.now())
                .build();

        Mockito.when(bemCulturalRepository.findById(bemId)).thenReturn(Optional.of(bemMock));
        Mockito.when(usuarioRepository.findById(responsavelId)).thenReturn(Optional.of(responsavelMock));
        Mockito.when(organizacaoRepository.findById(organizacaoId)).thenReturn(Optional.of(organizacaoMock));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenReturn(vistoriaSalva);

        VistoriaDTOs.Response response = service.criar(request);

        Assertions.assertNotNull(response);
        Assertions.assertEquals(vistoriaId, response.getId());
        Assertions.assertEquals("VIS-2026-001", response.getCodigo());
        Assertions.assertEquals("PLANEJADA", response.getStatus());
        Assertions.assertEquals(false, response.getHomologada());
        Assertions.assertEquals("Teatro Arthur Azevedo", response.getBemNome());
        Assertions.assertEquals("Engenheiro Roberto", response.getResponsavelNome());
        verify(vistoriaRepository, times(1)).save(any(Vistoria.class));
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar criar vistoria para bem cultural inexistente")
    public void deveGerarErroAoCriarVistoriaQuandoBemNaoExistir() {
        VistoriaDTOs.Request request = VistoriaDTOs.Request.builder()
                .codigo("VIS-2026-002")
                .bemId(bemId)
                .build();

        Mockito.when(bemCulturalRepository.findById(bemId)).thenReturn(Optional.empty());

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.criar(request);
        });

        Assertions.assertEquals("Bem cultural não encontrado.", ex.getMessage());
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar criar vistoria com responsavel inexistente")
    public void deveGerarErroAoCriarVistoriaQuandoResponsavelNaoExistir() {
        VistoriaDTOs.Request request = VistoriaDTOs.Request.builder()
                .codigo("VIS-2026-003")
                .bemId(bemId)
                .responsavelId(responsavelId)
                .build();

        Mockito.when(bemCulturalRepository.findById(bemId)).thenReturn(Optional.of(bemMock));
        Mockito.when(usuarioRepository.findById(responsavelId)).thenReturn(Optional.empty());

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.criar(request);
        });

        Assertions.assertEquals("Usuário responsável não encontrado.", ex.getMessage());
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar criar vistoria com organizacao inexistente")
    public void deveGerarErroAoCriarVistoriaQuandoOrganizacaoNaoExistir() {
        VistoriaDTOs.Request request = VistoriaDTOs.Request.builder()
                .codigo("VIS-2026-004")
                .bemId(bemId)
                .organizacaoId(organizacaoId)
                .build();

        Mockito.when(bemCulturalRepository.findById(bemId)).thenReturn(Optional.of(bemMock));
        Mockito.when(organizacaoRepository.findById(organizacaoId)).thenReturn(Optional.empty());

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.criar(request);
        });

        Assertions.assertEquals("Organização não encontrada.", ex.getMessage());
    }

    @Test
    @DisplayName("Deve listar vistorias ordenadas por data agendada decrescente")
    public void deveListarVistoriasPorBem() {
        Vistoria v1 = Vistoria.builder()
                .id(UUID.randomUUID())
                .codigo("VIS-01")
                .bem(bemMock)
                .status("PLANEJADA")
                .agendadaEm(OffsetDateTime.now())
                .build();

        Mockito.when(vistoriaRepository.findByBemIdOrderByAgendadaEmDesc(bemId)).thenReturn(List.of(v1));

        List<VistoriaDTOs.Response> lista = service.listarPorBem(bemId);

        Assertions.assertEquals(1, lista.size());
        Assertions.assertEquals("VIS-01", lista.get(0).getCodigo());
        Assertions.assertEquals("Teatro Arthur Azevedo", lista.get(0).getBemNome());
    }

    @Test
    @DisplayName("Deve homologar vistoria com status REALIZADA e emitir evento de auditoria")
    public void deveHomologarVistoriaComSucessoEEmitirEventoAuditoria() {
        Usuario homologador = Usuario.builder()
                .id(UUID.randomUUID())
                .nome("Diretora Helena")
                .perfil(PerfilUsuario.ADMIN)
                .build();

        Vistoria vistoriaRealizada = Vistoria.builder()
                .id(vistoriaId)
                .codigo("VIS-2026-HOM")
                .bem(bemMock)
                .responsavel(responsavelMock)
                .status(StatusVistoria.REALIZADA.name())
                .realizadaEm(OffsetDateTime.now().minusDays(1))
                .homologada(false)
                .build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoriaRealizada));
        Mockito.when(usuarioRepository.findById(homologador.getId())).thenReturn(Optional.of(homologador));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenAnswer(invocation -> invocation.getArgument(0));

        VistoriaDTOs.Response response = service.homologar(vistoriaId, homologador.getId());

        Assertions.assertNotNull(response);
        Assertions.assertEquals(StatusVistoria.REALIZADA.name(), response.getStatus());
        Assertions.assertTrue(response.getHomologada());
        verify(vistoriaRepository, times(1)).save(any(Vistoria.class));
        verify(eventPublisher, times(1)).publishEvent(any(AuditoriaEvent.class));
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar homologar vistoria inexistente")
    public void deveGerarErroAoHomologarQuandoVistoriaNaoExistir() {
        UUID usuarioId = UUID.randomUUID();
        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.empty());

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.homologar(vistoriaId, usuarioId);
        });

        Assertions.assertEquals("Vistoria não encontrada.", ex.getMessage());
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar homologar vistoria com usuario inexistente")
    public void deveGerarErroAoHomologarQuandoHomologadorNaoExistir() {
        UUID usuarioId = UUID.randomUUID();
        Vistoria vistoria = Vistoria.builder().id(vistoriaId).status("REALIZADA").build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoria));
        Mockito.when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.empty());

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.homologar(vistoriaId, usuarioId);
        });

        Assertions.assertEquals("Usuário homologador não encontrado.", ex.getMessage());
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar homologar vistoria que nao esteja com status REALIZADA")
    public void deveGerarErroAoHomologarVistoriaNaoRealizada() {
        Usuario homologador = Usuario.builder().id(UUID.randomUUID()).nome("Diretora").build();
        Vistoria vistoriaPlanejada = Vistoria.builder()
                .id(vistoriaId)
                .status(StatusVistoria.PLANEJADA.name())
                .build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoriaPlanejada));
        Mockito.when(usuarioRepository.findById(homologador.getId())).thenReturn(Optional.of(homologador));

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.homologar(vistoriaId, homologador.getId());
        });

        Assertions.assertEquals("Apenas vistorias com status REALIZADA podem ser homologadas.", ex.getMessage());
    }

    @Test
    @DisplayName("Nao deve permitir registrar laudo tecnico em branco sem resumo ou recomendacao")
    public void naoDeveRegistrarLaudoEmBranco() {
        RegraNegocioRunTime exResumo = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.registrarLaudo(vistoriaId, Map.of(), "   ", "Recomendação válida", OffsetDateTime.now());
        });
        Assertions.assertEquals("O resumo da inspeção do laudo técnico é obrigatório.", exResumo.getMessage());

        RegraNegocioRunTime exRec = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.registrarLaudo(vistoriaId, Map.of(), "Resumo válido", "", OffsetDateTime.now());
        });
        Assertions.assertEquals("A recomendação técnica do laudo é obrigatória.", exRec.getMessage());
    }

    @Test
    @DisplayName("Deve registrar laudo com sucesso e retornar resumo, recomendacao e patologias no Response")
    public void deveRegistrarLaudoERetornarDadosCompletos() {
        Vistoria vistoriaPlanejada = Vistoria.builder()
                .id(vistoriaId)
                .codigo("VIS-2026-LAUDO")
                .bem(bemMock)
                .responsavel(responsavelMock)
                .status(StatusVistoria.PLANEJADA.name())
                .situacaoConservacao("REGULAR")
                .nivelRisco("MEDIO")
                .homologada(false)
                .build();

        Mockito.when(vistoriaRepository.findById(vistoriaId)).thenReturn(Optional.of(vistoriaPlanejada));
        Mockito.when(vistoriaRepository.save(any(Vistoria.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> patologias = Map.of("itens", List.of(Map.of("tipo", "Fissura", "severidade", "MEDIA")));
        VistoriaDTOs.Response resp = service.registrarLaudo(
                vistoriaId,
                patologias,
                "Inspeção estrutural realizada no telhado.",
                "Substituir caibros comprometidos.",
                OffsetDateTime.now(),
                "RUIM",
                "ALTO"
        );

        Assertions.assertEquals("REALIZADA", resp.getStatus());
        Assertions.assertEquals("Inspeção estrutural realizada no telhado.", resp.getResumo());
        Assertions.assertEquals("Substituir caibros comprometidos.", resp.getRecomendacao());
        Assertions.assertEquals("RUIM", resp.getSituacaoConservacao());
        Assertions.assertEquals("ALTO", resp.getNivelRisco());
        Assertions.assertNotNull(resp.getPatologias());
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

        // 1. Sem justificativa formal deve bloquear a exclusão
        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.excluirComAuditoria(vistoriaId, adminId, "DUPLICIDADE_PWA", "   ", "192.168.1.10");
        });

        // 2. Com justificativa formal deve executar Soft Delete (CANCELADA) e emitir AuditoriaEvent com IP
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

        // 1. CONSULTOR não pode alterar laudo já sincronizado/consolidado no servidor central
        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.registrarLaudo(
                    vistoriaId,
                    Map.of(),
                    "Tentativa de alteração pós-sincronização pelo Consultor",
                    "Nova recomendação",
                    OffsetDateTime.now(),
                    "REGULAR",
                    "MEDIO",
                    null,
                    consultorId
            );
        });

        // 2. CONSULTOR não pode excluir laudo já registrado no banco da SECMA
        Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.excluirComAuditoria(
                    vistoriaId,
                    consultorId,
                    "ERRO_OPERACIONAL_CAMPO",
                    "Tentativa de exclusão pelo Consultor",
                    "10.0.0.15"
            );
        });

        // 3. TECNICO possui hierarquia para revisar/complementar laudo enviado por Consultor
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

        // 4. TECNICO pode remover laudo não homologado por erro/duplicidade com registro na Trilha de Auditoria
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

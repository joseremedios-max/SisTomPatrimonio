package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DadosMaterialEdificadoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.LocalizacaoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BemCulturalServiceTest {

    @Mock
    private BemCulturalRepository bemCulturalRepository;

    @Mock
    private LocalizacaoBemRepository localizacaoBemRepository;

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private ProtecaoRepository protecaoRepository;

    @Mock
    private ProcessoBemRepository processoBemRepository;

    @Mock
    private DocumentoRepository documentoRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private BemCulturalService bemCulturalService;

    @Test
    @DisplayName("Deve salvar Bem Cultural Material Edificado convertendo o DTO específico em Map JSONB")
    void deveCriarBemCulturalComSucesso() {
        DadosMaterialEdificadoDTO dadosEdificado = new DadosMaterialEdificadoDTO();
        dadosEdificado.setTipoImovel("Casarão Histórico");
        dadosEdificado.setAreaConstruidaM2(450.0);
        dadosEdificado.setDominioAtual("PUBLICO");

        BemCulturalDTO dto = new BemCulturalDTO();
        dto.setNome("Palácio dos Leões");
        dto.setNatureza(NaturezaBem.MATERIAL_EDIFICADO);
        dto.setClassificacao("PUBLICA");
        dto.setDadosEspecificos(dadosEdificado);

        when(bemCulturalRepository.save(any(BemCultural.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BemCultural resultado = bemCulturalService.criar(dto);

        assertNotNull(resultado);
        assertEquals("Palácio dos Leões", resultado.getNome());
        assertEquals(NaturezaBem.MATERIAL_EDIFICADO, resultado.getNatureza());
        assertNotNull(resultado.getDadosEspecificos());
        assertEquals("Casarão Histórico", resultado.getDadosEspecificos().get("tipoImovel"));
        
        verify(bemCulturalRepository, times(1)).save(any(BemCultural.class));
        verify(eventPublisher, times(1)).publishEvent(any(AuditoriaEvent.class));
    }

    @Test
    @DisplayName("Deve lançar RegraNegocioRunTime quando dados específicos forem nulos")
    void deveLancarExcecaoQuandoDadosEspecificosForemNulos() {
        BemCulturalDTO dto = new BemCulturalDTO();
        dto.setNome("Festa do Bumba Meu Boi");
        dto.setNatureza(NaturezaBem.IMATERIAL);
        dto.setDadosEspecificos(null);

        assertThrows(RegraNegocioRunTime.class, () -> bemCulturalService.criar(dto));
        verify(bemCulturalRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve bloquear autopublicacao por TECNICO (Segregacao de Funcoes) e permitir contorno pelo ADMIN")
    void deveRespeitarSegregacaoDeFuncoesEPermitirSupervisaoDoAdmin() {
        java.util.UUID bemId = java.util.UUID.randomUUID();
        java.util.UUID tecnicoId = java.util.UUID.randomUUID();
        java.util.UUID adminId = java.util.UUID.randomUUID();

        br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario tecnico =
                br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario.builder()
                        .id(tecnicoId)
                        .nome("Perito Carlos")
                        .perfil(br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario.TECNICO)
                        .build();

        br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario admin =
                br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario.builder()
                        .id(adminId)
                        .nome("Diretora Helena (ADMIN)")
                        .perfil(br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario.ADMIN)
                        .build();

        BemCultural rascunho = BemCultural.builder()
                .id(bemId)
                .codigo("DEV-MAT-003")
                .nome("Sobrado da Rua do Giz")
                .natureza(NaturezaBem.MATERIAL_EDIFICADO.name())
                .status("RASCUNHO")
                .criadoPor(tecnico)
                .build();

        when(bemCulturalRepository.findById(bemId)).thenReturn(java.util.Optional.of(rascunho));
        when(usuarioRepository.findById(tecnicoId)).thenReturn(java.util.Optional.of(tecnico));
        when(usuarioRepository.findById(adminId)).thenReturn(java.util.Optional.of(admin));
        when(bemCulturalRepository.save(any(BemCultural.class))).thenAnswer(inv -> inv.getArgument(0));

        // 1. O próprio técnico autor não pode publicar sem revisão (Segregação de Funções)
        assertThrows(RegraNegocioRunTime.class, () ->
                bemCulturalService.publicar(bemId, tecnicoId, false, null));

        // 2. O ADMIN pode assumir o rascunho do técnico afastado/licença médica
        var rascunhoAssumido = bemCulturalService.assumirRascunho(
                bemId, adminId, "Perito Carlos entrou em licença médica.");
        assertEquals(adminId, rascunhoAssumido.getAtualizadoPorId());
        assertEquals(true, rascunhoAssumido.getDadosEspecificos().get("avocadoPorAdmin"));

        // 3. O ADMIN pode publicar contornando bloqueios de segregação para continuidade do serviço público
        var publicado = bemCulturalService.publicar(
                bemId, adminId, true, "Continuidade do serviço público durante licença médica do perito.");
        assertEquals(br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural.PUBLICADO, publicado.getStatus());
        assertEquals(true, publicado.getDadosEspecificos().get("publicadoViaSupervisaoAdmin"));
    }

    @Test
    @DisplayName("Deve permitir ao ADMIN editar e executar Soft Delete (EXCLUIDO_ADMINISTRATIVAMENTE) quando sem dependencias restritivas")
    void devePermitirAdminEditarEExcluirQualquerCadastro() {
        java.util.UUID bemId = java.util.UUID.randomUUID();
        java.util.UUID adminId = java.util.UUID.randomUUID();

        br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario admin =
                br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario.builder()
                        .id(adminId)
                        .nome("Admin Geral")
                        .email("admin@secma.ma.gov.br")
                        .perfil(br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario.ADMIN)
                        .build();

        BemCultural existente = BemCultural.builder()
                .id(bemId)
                .codigo("DEV-MAT-099")
                .nome("Casarão Antigo")
                .natureza(NaturezaBem.MATERIAL_EDIFICADO.name())
                .status("RASCUNHO")
                .build();

        when(bemCulturalRepository.findById(bemId)).thenReturn(java.util.Optional.of(existente));
        when(usuarioRepository.findById(adminId)).thenReturn(java.util.Optional.of(admin));
        when(bemCulturalRepository.save(any(BemCultural.class))).thenAnswer(inv -> inv.getArgument(0));
        lenient().when(processoBemRepository.findByBemCulturalId(bemId)).thenReturn(java.util.List.of());
        lenient().when(protecaoRepository.findByBemIdAndVigenteTrue(bemId)).thenReturn(java.util.List.of());
        lenient().when(documentoRepository.findByBemId(bemId)).thenReturn(java.util.List.of());

        br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO req =
                new br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO();
        req.setCodigo("DEV-MAT-099");
        req.setNome("Casarão Antigo Restaurado");
        req.setNatureza(NaturezaBem.MATERIAL_EDIFICADO);
        req.setResumoPublico("Resumo atualizado pelo ADMIN no Wizard de 10 Etapas.");
        req.setDadosEspecificos(java.util.Map.of("nivelRisco", "BAIXO"));

        var editado = bemCulturalService.atualizarBem(bemId, req, adminId);
        assertEquals("Casarão Antigo Restaurado", editado.getNome());

        var excluidoLogico = bemCulturalService.excluirSoftDelete(
                bemId, adminId, "Exclusão por duplicidade com o cadastro ID 1044", "192.168.10.25");
        assertEquals(
                br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural.EXCLUIDO_ADMINISTRATIVAMENTE,
                excluidoLogico.getStatus()
        );
        assertEquals(true, excluidoLogico.getDadosEspecificos().get("excluidoLogicamente"));
        verify(bemCulturalRepository, never()).delete(any(BemCultural.class));
    }
}
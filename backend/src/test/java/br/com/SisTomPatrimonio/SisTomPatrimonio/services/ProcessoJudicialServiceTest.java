package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.MovimentacaoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.MovimentacaoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MovimentacaoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoJudicialRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class ProcessoJudicialServiceTest {

    @InjectMocks
    private ProcessoJudicialService service;

    @Mock
    private ProcessoJudicialRepository repository;

    @Mock
    private ProcessoBemRepository processoBemRepository;

    @Mock
    private BemCulturalRepository bemCulturalRepository;

    @Mock
    private MovimentacaoJudicialRepository movimentacaoRepository;

    @AfterEach
    public void limparContextoSeguranca() {
        SecurityContextHolder.clearContext();
    }

    private void autenticarComo(String email, String role) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                )
        );
    }

    @Test
    @DisplayName("Deve cadastrar processo judicial com sucesso quando numero CNJ for unico e valido")
    public void deveCriarProcessoJudicialComSucesso() {
        UUID processoId = UUID.randomUUID();
        ProcessoJudicialDTO dto = ProcessoJudicialDTO.builder()
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .varaComarca("Vara de Interesses Difusos e Coletivos de São Luís")
                .fase(FaseProcessoJudicial.INICIAL)
                .dataDistribuicao(LocalDate.of(2026, 2, 10))
                .assunto("Ação Civil Pública para contenção de risco estrutural em casarão histórico")
                .build();

        ProcessoJudicial salvo = ProcessoJudicial.builder()
                .id(processoId)
                .numeroProcesso(dto.getNumeroProcesso())
                .tribunal(dto.getTribunal())
                .varaComarca(dto.getVaraComarca())
                .fase(dto.getFase())
                .dataDistribuicao(dto.getDataDistribuicao())
                .assunto(dto.getAssunto())
                .build();

        Mockito.when(repository.findByNumeroProcesso("0801234-56.2026.8.10.0001")).thenReturn(Optional.empty());
        Mockito.when(repository.save(any(ProcessoJudicial.class))).thenReturn(salvo);

        ProcessoJudicialDTO resultado = service.criar(dto);

        Assertions.assertNotNull(resultado);
        Assertions.assertEquals(processoId, resultado.getId());
        Assertions.assertEquals("0801234-56.2026.8.10.0001", resultado.getNumeroProcesso());
        Assertions.assertEquals(FaseProcessoJudicial.INICIAL, resultado.getFase());
        verify(repository, times(1)).save(any(ProcessoJudicial.class));
    }

    @Test
    @DisplayName("Deve gerar erro ao tentar cadastrar processo judicial com numero ja existente")
    public void deveGerarErroAoCriarProcessoJudicialDuplicado() {
        ProcessoJudicialDTO dto = ProcessoJudicialDTO.builder()
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INSTRUCAO)
                .build();

        ProcessoJudicial existente = ProcessoJudicial.builder()
                .id(UUID.randomUUID())
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .build();

        Mockito.when(repository.findByNumeroProcesso("0801234-56.2026.8.10.0001")).thenReturn(Optional.of(existente));

        RegraNegocioRunTime ex = Assertions.assertThrows(RegraNegocioRunTime.class, () -> {
            service.criar(dto);
        });

        Assertions.assertEquals("Processo judicial já cadastrado.", ex.getMessage());
        verify(repository, Mockito.never()).save(any(ProcessoJudicial.class));
    }

    @Test
    @DisplayName("Deve bloquear criacao quando numero do processo nao seguir mascara padrao CNJ")
    public void deveBloquearCriacaoForaDoPadraoCnj() {
        autenticarComo("procurador@pge.ma.gov.br", "JURIDICO");
        ProcessoJudicialDTO dto = ProcessoJudicialDTO.builder()
                .numeroProcesso("PROC-2026-INVALIDO")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INICIAL)
                .build();

        Mockito.when(repository.findByNumeroProcesso("PROC-2026-INVALIDO")).thenReturn(Optional.empty());

        Assertions.assertThrows(RegraNegocioRunTime.class, () -> service.criar(dto));
    }

    @Test
    @DisplayName("Deve listar processos judiciais ocultando Segredo de Justica para TECNICO, CONSULTOR e LEITOR")
    public void deveOcultarProcessosEmSegredoDeJusticaParaPerfisConsultivos() {
        ProcessoJudicial publico = ProcessoJudicial.builder()
                .id(UUID.randomUUID())
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INSTRUCAO)
                .segredoJustica(false)
                .build();

        ProcessoJudicial sigiloso = ProcessoJudicial.builder()
                .id(UUID.randomUUID())
                .numeroProcesso("0809999-11.2026.8.10.0001")
                .tribunal("TRF1")
                .fase(FaseProcessoJudicial.INICIAL)
                .segredoJustica(true)
                .build();

        Mockito.when(repository.findAll()).thenReturn(List.of(publico, sigiloso));

        // Perfil TECNICO vê apenas o processo público (1 item)
        autenticarComo("tecnico@secma.ma.gov.br", "TECNICO");
        List<ProcessoJudicialDTO> listaTecnico = service.listarTodos();
        Assertions.assertEquals(1, listaTecnico.size());
        Assertions.assertEquals("0801234-56.2026.8.10.0001", listaTecnico.get(0).getNumeroProcesso());

        // Perfil ADMIN vê ambos os processos para auditoria transversal (2 itens)
        autenticarComo("admin@secma.ma.gov.br", "ADMIN");
        List<ProcessoJudicialDTO> listaAdmin = service.listarTodos();
        Assertions.assertEquals(2, listaAdmin.size());
    }

    @Test
    @DisplayName("Deve bloquear remocao pelo JURIDICO quando processo ja possuir movimentacoes consolidadas")
    public void deveBloquearRemocaoJuridicoQuandoProcessoConsolidado() {
        autenticarComo("procurador@pge.ma.gov.br", "JURIDICO");
        service.setMovimentacaoRepository(movimentacaoRepository);

        UUID id = UUID.randomUUID();
        ProcessoJudicial processo = ProcessoJudicial.builder()
                .id(id)
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INSTRUCAO)
                .build();

        Mockito.when(repository.findById(id)).thenReturn(Optional.of(processo));
        Mockito.when(movimentacaoRepository.findByProcessoJudicialIdOrderByDataMovimentacaoDesc(id))
                .thenReturn(List.of(MovimentacaoJudicial.builder()
                        .id(UUID.randomUUID())
                        .dataMovimentacao(LocalDate.now())
                        .descricao("Liminar deferida")
                        .build()));

        Assertions.assertThrows(
                RegraNegocioRunTime.class,
                () -> service.removerProcesso(id, "Tentativa de remoção direta", "127.0.0.1")
        );
    }

    @Test
    @DisplayName("Deve permitir Soft Delete pelo ADMIN com justificativa obrigatoria")
    public void devePermitirSoftDeleteAdminComJustificativa() {
        autenticarComo("admin@secma.ma.gov.br", "ADMIN");
        service.setMovimentacaoRepository(movimentacaoRepository);

        UUID id = UUID.randomUUID();
        ProcessoJudicial processo = ProcessoJudicial.builder()
                .id(id)
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INSTRUCAO)
                .build();

        Mockito.when(repository.findById(id)).thenReturn(Optional.of(processo));
        Mockito.when(movimentacaoRepository.findByProcessoJudicialIdOrderByDataMovimentacaoDesc(id))
                .thenReturn(Collections.emptyList());

        service.removerProcesso(id, "Processo cadastrado em duplicidade na base da Procuradoria.", "192.168.1.15");

        Assertions.assertEquals("EXCLUIDO_ADMIN", processo.getClassificacao());
        verify(repository, times(1)).save(processo);
    }

    @Test
    @DisplayName("Deve bloquear escrita para TECNICO, CONSULTOR e LEITOR")
    public void deveBloquearEscritaParaPerfisConsultivos() {
        autenticarComo("consultor@secma.ma.gov.br", "CONSULTOR");
        ProcessoJudicialDTO dto = ProcessoJudicialDTO.builder()
                .numeroProcesso("0801234-56.2026.8.10.0001")
                .tribunal("TJMA")
                .fase(FaseProcessoJudicial.INICIAL)
                .build();

        Assertions.assertThrows(AccessDeniedException.class, () -> service.criar(dto));
    }
}

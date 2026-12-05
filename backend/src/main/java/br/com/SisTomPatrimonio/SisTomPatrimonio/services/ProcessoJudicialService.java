package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.MovimentacaoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoBemDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.MovimentacaoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoBemId;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MovimentacaoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoJudicialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class ProcessoJudicialService {

    public static final Pattern PADRAO_CNJ = Pattern.compile("^\\d{7}-\\d{2}\\.\\d{4}\\.\\d\\.\\d{2}\\.\\d{4}$");
    public static final Pattern PADRAO_SHA256 = Pattern.compile("^[a-fA-F0-9]{64}$");

    private final ProcessoJudicialRepository repository;
    private final ProcessoBemRepository processoBemRepository;
    private final BemCulturalRepository bemCulturalRepository;
    private MovimentacaoJudicialRepository movimentacaoRepository;
    private ApplicationEventPublisher eventPublisher;

    public ProcessoJudicialService(ProcessoJudicialRepository repository,
                                   ProcessoBemRepository processoBemRepository,
                                   BemCulturalRepository bemCulturalRepository) {
        this.repository = repository;
        this.processoBemRepository = processoBemRepository;
        this.bemCulturalRepository = bemCulturalRepository;
    }

    @Autowired(required = false)
    public void setMovimentacaoRepository(MovimentacaoJudicialRepository movimentacaoRepository) {
        this.movimentacaoRepository = movimentacaoRepository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ProcessoJudicialDTO criar(ProcessoJudicialDTO dto) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        String numeroLimpo = dto.getNumeroProcesso() != null ? dto.getNumeroProcesso().trim() : "";
        repository.findByNumeroProcesso(numeroLimpo).ifPresent(p -> {
            throw new RegraNegocioRunTime("Processo judicial já cadastrado.");
        });

        validarMascaraCnj(numeroLimpo);

        ProcessoJudicial entity = repository.save(ProcessoJudicialMapper.buildNovaEntidade(dto, numeroLimpo));
        ProcessoJudicialAuditoriaHelper.auditarCriacao(eventPublisher, entity);
        return toDto(entity);
    }

    @Transactional
    public ProcessoJudicialDTO atualizar(UUID id, ProcessoJudicialDTO dto, String justificativa) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoJudicial entity = buscarProcessoAtivo(id);

        if (dto.getNumeroProcesso() != null && !dto.getNumeroProcesso().trim().equals(entity.getNumeroProcesso())) {
            String novoNumero = dto.getNumeroProcesso().trim();
            validarMascaraCnj(novoNumero);
            repository.findByNumeroProcesso(novoNumero).ifPresent(existente -> {
                if (!existente.getId().equals(id)) {
                    throw new RegraNegocioRunTime("Processo judicial já cadastrado.");
                }
            });
            entity.setNumeroProcesso(novoNumero);
        }

        ProcessoJudicialMapper.aplicarCamposAtualizaveis(entity, dto);
        ProcessoJudicial salvo = repository.save(entity);
        ProcessoJudicialAuditoriaHelper.auditarAtualizacao(eventPublisher, salvo, justificativa);
        return toDto(salvo);
    }

    @Transactional
    public ProcessoJudicialDTO alternarSegredoJustica(UUID id, boolean segredoJustica, String justificativa) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoJudicial entity = buscarProcessoAtivo(id);
        boolean estadoAnterior = Boolean.TRUE.equals(entity.getSegredoJustica());
        entity.setSegredoJustica(segredoJustica);
        if (!"SOLICITA_EXCLUSAO".equalsIgnoreCase(entity.getClassificacao())) {
            entity.setClassificacao(segredoJustica ? "SIGILOSA" : "INTERNA");
        }

        ProcessoJudicial salvo = repository.save(entity);
        ProcessoJudicialAuditoriaHelper.auditarSegredoJustica(
                eventPublisher, salvo, estadoAnterior, segredoJustica, justificativa);
        return toDto(salvo);
    }

    @Transactional
    public ProcessoJudicialDTO solicitarExclusaoAdmin(UUID id, String motivo) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        if (motivo == null || motivo.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "Informe uma justificativa detalhada (mínimo de 10 caracteres) para solicitar a intervenção do Administrador na exclusão do processo consolidado.");
        }

        ProcessoJudicial entity = buscarProcessoAtivo(id);
        entity.setClassificacao("SOLICITA_EXCLUSAO");
        ProcessoJudicial salvo = repository.save(entity);

        if (movimentacaoRepository != null) {
            movimentacaoRepository.save(MovimentacaoJudicial.builder()
                    .processoJudicial(salvo)
                    .dataMovimentacao(LocalDate.now())
                    .descricao("SOLICITAÇÃO DE EXCLUSÃO ADMINISTRATIVA ENCAMINHADA AO ADMIN")
                    .observacao("Solicitante (" + ProcessoJudicialSecurityHelper.obterEmailAtual() + "): " + motivo.trim())
                    .build());
        }

        ProcessoJudicialAuditoriaHelper.auditarSolicitacaoExclusao(eventPublisher, salvo, motivo);
        return toDto(salvo);
    }

    @Transactional
    public void removerProcesso(UUID id, String justificativa, String ipOrigem) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoJudicial entity = buscarProcessoAtivo(id);
        List<MovimentacaoJudicial> movimentacoes =
                ProcessoJudicialMapper.listarEntidadesMovimentacao(movimentacaoRepository, id);
        int qtdDocsSha256 = ProcessoJudicialMapper.contarDocumentosSha256(movimentacoes);

        if (!ProcessoJudicialSecurityHelper.isUsuarioAdmin()) {
            // Perfil JURIDICO: pode remover apenas rascunhos iniciados por engano sem movimentações ou documentos
            boolean possuiMovimentacoesOuDocs = !movimentacoes.isEmpty() || qtdDocsSha256 > 0;
            boolean processoConsolidado = entity.getFase() != null && entity.getFase() != FaseProcessoJudicial.INICIAL;

            if (possuiMovimentacoesOuDocs || processoConsolidado) {
                throw new RegraNegocioRunTime(
                        "Bloqueio RBAC: O perfil JURIDICO pode remover apenas cadastros em rascunho iniciados por engano que ainda não receberam movimentações ou documentos probatórios. Para processos consolidados, solicite a intervenção do Administrador Geral (ADMIN).");
            }

            entity.setClassificacao("EXCLUIDO_RASCUNHO");
            repository.save(entity);
            ProcessoJudicialAuditoriaHelper.auditarRemocaoRascunho(eventPublisher, entity, justificativa, ipOrigem);
            return;
        }

        // Perfil ADMIN: Exclusão Lógica (Soft Delete) irrestrita com justificativa obrigatória na Trilha de Auditoria
        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "A exclusão lógica (Soft Delete) de um processo judicial pelo ADMIN exige justificativa obrigatória (mínimo de 10 caracteres) para registro na Trilha de Auditoria.");
        }

        entity.setClassificacao("EXCLUIDO_ADMIN");
        repository.save(entity);
        ProcessoJudicialAuditoriaHelper.auditarSoftDeleteAdmin(eventPublisher, entity, justificativa, ipOrigem);
    }

    @Transactional(readOnly = true)
    public List<ProcessoJudicialDTO> listarTodos() {
        boolean podeVerSigilosos = ProcessoJudicialSecurityHelper.possuiAcessoSigiloTotal();
        return repository.findAll().stream()
                .filter(p -> !ProcessoJudicialMapper.isExcluidoLogicamente(p))
                .filter(p -> podeVerSigilosos || !Boolean.TRUE.equals(p.getSegredoJustica()))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public void vincularBem(UUID processoId, ProcessoBemDTO dto) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        BemCultural bem = bemCulturalRepository.findById(dto.getBemId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
        ProcessoBemId id = new ProcessoBemId(processoId, dto.getBemId());
        if (processoBemRepository.existsById(id)) {
            throw new RegraNegocioRunTime("O bem já está vinculado ao processo.");
        }
        processoBemRepository.save(ProcessoBem.builder()
                .id(id)
                .processoJudicial(processo)
                .bemCultural(bem)
                .papelDoBem(dto.getPapelDoBem())
                .impactoConservacao(dto.getImpactoConservacao())
                .observacao(dto.getObservacao())
                .build());
    }

    @Transactional(readOnly = true)
    public List<ProcessoBemDTO> listarBens(UUID processoId) {
        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        ProcessoJudicialSecurityHelper.validarVisualizacaoCondicionalSigilo(processo);

        if (processoBemRepository == null) {
            return Collections.emptyList();
        }

        return processoBemRepository.findByProcessoJudicialId(processoId).stream()
                .map(ProcessoJudicialMapper::toProcessoBemDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MovimentacaoJudicialDTO> listarMovimentacoes(UUID processoId) {
        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        ProcessoJudicialSecurityHelper.validarVisualizacaoCondicionalSigilo(processo);

        return ProcessoJudicialMapper.listarEntidadesMovimentacao(movimentacaoRepository, processoId).stream()
                .map(this::toMovimentacaoDto)
                .toList();
    }

    @Transactional
    public MovimentacaoJudicialDTO registrarMovimentacao(UUID processoId, MovimentacaoJudicialDTO dto) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        if (movimentacaoRepository == null) {
            throw new RegraNegocioRunTime("Repositório de movimentações judiciais indisponível.");
        }

        String hashSha256 = dto.sha256() != null ? dto.sha256().trim().toLowerCase() : "";
        String observacaoFinal = ProcessoJudicialMapper.montarObservacaoMovimentacao(dto, hashSha256);

        MovimentacaoJudicial salvo = movimentacaoRepository.save(MovimentacaoJudicial.builder()
                .processoJudicial(processo)
                .dataMovimentacao(dto.dataMovimentacao())
                .descricao(dto.descricao().trim())
                .observacao(observacaoFinal)
                .build());

        ProcessoJudicialAuditoriaHelper.auditarMovimentacao(eventPublisher, processo, salvo, hashSha256);
        return toMovimentacaoDto(salvo);
    }

    @Transactional
    public void desvincularBem(UUID processoId, UUID bemId) {
        ProcessoJudicialSecurityHelper.exigirPermissaoEscritaJuridica();

        ProcessoBemId id = new ProcessoBemId(processoId, bemId);
        if (!processoBemRepository.existsById(id)) {
            throw new RegraNegocioRunTime("Vínculo entre processo e bem não encontrado.");
        }
        processoBemRepository.deleteById(id);
    }

    public MovimentacaoJudicialDTO toMovimentacaoDto(MovimentacaoJudicial entity) {
        return ProcessoJudicialMapper.toMovimentacaoDto(entity);
    }

    private ProcessoJudicialDTO toDto(ProcessoJudicial entity) {
        return ProcessoJudicialMapper.toDto(entity, movimentacaoRepository, processoBemRepository);
    }

    private void validarMascaraCnj(String numeroProcesso) {
        if (numeroProcesso == null || !PADRAO_CNJ.matcher(numeroProcesso.trim()).matches()) {
            throw new RegraNegocioRunTime(
                    "Número do processo inválido. Utilize obrigatoriamente a máscara oficial do padrão CNJ (NNNNNNN-DD.AAAA.J.TR.OOOO, ex: 0801234-56.2026.8.10.0001).");
        }
    }

    private ProcessoJudicial buscarProcessoAtivo(UUID id) {
        ProcessoJudicial processo = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Processo judicial não encontrado."));
        if (ProcessoJudicialMapper.isExcluidoLogicamente(processo)) {
            throw new RegraNegocioRunTime("Este processo judicial foi excluído logicamente da base ativa.");
        }
        return processo;
    }
}

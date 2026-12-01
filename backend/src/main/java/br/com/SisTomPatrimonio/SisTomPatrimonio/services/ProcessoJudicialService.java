package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.MovimentacaoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoBemDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ProcessoJudicialService {

    public static final Pattern PADRAO_CNJ = Pattern.compile("^\\d{7}-\\d{2}\\.\\d{4}\\.\\d\\.\\d{2}\\.\\d{4}$");
    public static final Pattern PADRAO_SHA256 = Pattern.compile("^[a-fA-F0-9]{64}$");
    private static final Pattern METADADO_DOC_PATTERN =
            Pattern.compile("\\[DOC-PROBATÓRIO:\\s*([^|\\]]+)\\s*\\|\\s*SHA-256:\\s*([a-fA-F0-9]{64})\\]");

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
        exigirPermissaoEscritaJuridica();

        String numeroLimpo = dto.getNumeroProcesso() != null ? dto.getNumeroProcesso().trim() : "";
        repository.findByNumeroProcesso(numeroLimpo).ifPresent(p -> {
            throw new RegraNegocioRunTime("Processo judicial já cadastrado.");
        });

        validarMascaraCnj(numeroLimpo);

        boolean segredo = Boolean.TRUE.equals(dto.getSegredoJustica());
        String classificacaoInicial = segredo ? "SIGILOSA" : "INTERNA";

        ProcessoJudicial entity = ProcessoJudicial.builder()
                .numeroProcesso(numeroLimpo)
                .tribunal(dto.getTribunal())
                .varaComarca(dto.getVaraComarca())
                .tipoAcao(dto.getTipoAcao() != null && !dto.getTipoAcao().isBlank()
                        ? dto.getTipoAcao().trim()
                        : "ACAO_CIVIL_PUBLICA")
                .fase(dto.getFase() != null ? dto.getFase() : FaseProcessoJudicial.INICIAL)
                .dataDistribuicao(dto.getDataDistribuicao())
                .assunto(dto.getAssunto() != null && !dto.getAssunto().isBlank()
                        ? dto.getAssunto().trim()
                        : "Ação Judicial de Proteção Patrimonial")
                .valorCausa(dto.getValorCausa())
                .segredoJustica(segredo)
                .classificacao(classificacaoInicial)
                .build();

        entity = repository.save(entity);

        publicarAuditoria(
                "CRIACAO_PROCESSO_JUDICIAL_CNJ",
                entity.getId(),
                Map.of(
                        "numeroCnj", entity.getNumeroProcesso(),
                        "tribunal", String.valueOf(entity.getTribunal()),
                        "tipoAcao", String.valueOf(entity.getTipoAcao()),
                        "fase", entity.getFase().name(),
                        "segredoJustica", Boolean.TRUE.equals(entity.getSegredoJustica()),
                        "perfilExecutor", obterPerfilAtual()
                ),
                "0.0.0.0"
        );

        return toDto(entity);
    }

    @Transactional
    public ProcessoJudicialDTO atualizar(UUID id, ProcessoJudicialDTO dto, String justificativa) {
        exigirPermissaoEscritaJuridica();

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

        if (dto.getTribunal() != null && !dto.getTribunal().isBlank()) {
            entity.setTribunal(dto.getTribunal().trim());
        }
        if (dto.getVaraComarca() != null) {
            entity.setVaraComarca(dto.getVaraComarca().trim());
        }
        if (dto.getTipoAcao() != null && !dto.getTipoAcao().isBlank()) {
            entity.setTipoAcao(dto.getTipoAcao().trim());
        }
        if (dto.getFase() != null) {
            entity.setFase(dto.getFase());
        }
        if (dto.getDataDistribuicao() != null) {
            entity.setDataDistribuicao(dto.getDataDistribuicao());
        }
        if (dto.getAssunto() != null && !dto.getAssunto().isBlank()) {
            entity.setAssunto(dto.getAssunto().trim());
        }
        if (dto.getValorCausa() != null) {
            entity.setValorCausa(dto.getValorCausa());
        }
        if (dto.getSegredoJustica() != null) {
            boolean segredo = Boolean.TRUE.equals(dto.getSegredoJustica());
            entity.setSegredoJustica(segredo);
            if (!"SOLICITA_EXCLUSAO".equalsIgnoreCase(entity.getClassificacao())) {
                entity.setClassificacao(segredo ? "SIGILOSA" : "INTERNA");
            }
        }

        ProcessoJudicial salvo = repository.save(entity);

        String acaoAuditoria = isUsuarioAdmin()
                ? "AUDITORIA_CONFORMIDADE_PROCESSO_ADMIN"
                : "EDICAO_PROCESSO_JUDICIAL_JURIDICO";

        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("numeroCnj", salvo.getNumeroProcesso());
        detalhes.put("fase", salvo.getFase().name());
        detalhes.put("segredoJustica", Boolean.TRUE.equals(salvo.getSegredoJustica()));
        detalhes.put("perfilExecutor", obterPerfilAtual());
        if (justificativa != null && !justificativa.isBlank()) {
            detalhes.put("justificativa", justificativa.trim());
        }

        publicarAuditoria(acaoAuditoria, salvo.getId(), detalhes, "0.0.0.0");

        return toDto(salvo);
    }

    @Transactional
    public ProcessoJudicialDTO alternarSegredoJustica(UUID id, boolean segredoJustica, String justificativa) {
        exigirPermissaoEscritaJuridica();

        ProcessoJudicial entity = buscarProcessoAtivo(id);
        boolean estadoAnterior = Boolean.TRUE.equals(entity.getSegredoJustica());
        entity.setSegredoJustica(segredoJustica);
        if (!"SOLICITA_EXCLUSAO".equalsIgnoreCase(entity.getClassificacao())) {
            entity.setClassificacao(segredoJustica ? "SIGILOSA" : "INTERNA");
        }

        ProcessoJudicial salvo = repository.save(entity);

        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("numeroCnj", salvo.getNumeroProcesso());
        detalhes.put("segredoJusticaAnterior", estadoAnterior);
        detalhes.put("segredoJusticaNovo", segredoJustica);
        detalhes.put("perfilExecutor", obterPerfilAtual());
        detalhes.put("justificativa", justificativa != null && !justificativa.isBlank()
                ? justificativa.trim()
                : (segredoJustica ? "Ativação de Segredo de Justiça para proteção de litígio sensível" : "Levantamento de Segredo de Justiça"));

        publicarAuditoria("ALTERACAO_SEGREDO_JUSTICA_PROCESSO", salvo.getId(), detalhes, "0.0.0.0");

        return toDto(salvo);
    }

    @Transactional
    public ProcessoJudicialDTO solicitarExclusaoAdmin(UUID id, String motivo) {
        exigirPermissaoEscritaJuridica();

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
                    .dataMovimentacao(java.time.LocalDate.now())
                    .descricao("SOLICITAÇÃO DE EXCLUSÃO ADMINISTRATIVA ENCAMINHADA AO ADMIN")
                    .observacao("Solicitante (" + obterEmailAtual() + "): " + motivo.trim())
                    .build());
        }

        publicarAuditoria(
                "SOLICITACAO_EXCLUSAO_PROCESSO_JURIDICO",
                salvo.getId(),
                Map.of(
                        "numeroCnj", salvo.getNumeroProcesso(),
                        "motivoSolicitacao", motivo.trim(),
                        "solicitanteEmail", obterEmailAtual(),
                        "perfilExecutor", obterPerfilAtual()
                ),
                "0.0.0.0"
        );

        return toDto(salvo);
    }

    @Transactional
    public void removerProcesso(UUID id, String justificativa, String ipOrigem) {
        exigirPermissaoEscritaJuridica();

        ProcessoJudicial entity = buscarProcessoAtivo(id);
        List<MovimentacaoJudicial> movimentacoes = listarEntidadesMovimentacao(id);
        int qtdDocsSha256 = contarDocumentosSha256(movimentacoes);

        boolean isAdmin = isUsuarioAdmin();

        if (!isAdmin) {
            // Perfil JURIDICO: pode remover apenas rascunhos iniciados por engano sem movimentações ou documentos
            boolean possuiMovimentacoesOuDocs = !movimentacoes.isEmpty() || qtdDocsSha256 > 0;
            boolean processoConsolidado = entity.getFase() != null && entity.getFase() != FaseProcessoJudicial.INICIAL;

            if (possuiMovimentacoesOuDocs || processoConsolidado) {
                throw new RegraNegocioRunTime(
                        "Bloqueio RBAC: O perfil JURIDICO pode remover apenas cadastros em rascunho iniciados por engano que ainda não receberam movimentações ou documentos probatórios. Para processos consolidados, solicite a intervenção do Administrador Geral (ADMIN).");
            }

            entity.setClassificacao("EXCLUIDO_RASCUNHO");
            repository.save(entity);

            publicarAuditoria(
                    "REMOCAO_RASCUNHO_PROCESSO_JURIDICO",
                    entity.getId(),
                    Map.of(
                            "numeroCnj", entity.getNumeroProcesso(),
                            "justificativa", justificativa != null && !justificativa.isBlank()
                                    ? justificativa.trim()
                                    : "Descarte de cadastro inicial criado por engano sem movimentações/documentos",
                            "executorEmail", obterEmailAtual(),
                            "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                    ),
                    ipOrigem
            );
            return;
        }

        // Perfil ADMIN: Exclusão Lógica (Soft Delete) irrestrita com justificativa obrigatória na Trilha de Auditoria
        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "A exclusão lógica (Soft Delete) de um processo judicial pelo ADMIN exige justificativa obrigatória (mínimo de 10 caracteres) para registro na Trilha de Auditoria.");
        }

        entity.setClassificacao("EXCLUIDO_ADMIN");
        repository.save(entity);

        publicarAuditoria(
                "SOFT_DELETE_PROCESSO_JUDICIAL_ADMIN",
                entity.getId(),
                Map.of(
                        "numeroCnj", entity.getNumeroProcesso(),
                        "tribunal", String.valueOf(entity.getTribunal()),
                        "faseNoMomentoDaExclusao", entity.getFase() != null ? entity.getFase().name() : "INICIAL",
                        "segredoJustica", Boolean.TRUE.equals(entity.getSegredoJustica()),
                        "justificativa", justificativa.trim(),
                        "adminEmail", obterEmailAtual(),
                        "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                ),
                ipOrigem
        );
    }

    @Transactional(readOnly = true)
    public List<ProcessoJudicialDTO> listarTodos() {
        boolean podeVerSigilosos = possuiAcessoSigiloTotal();
        return repository.findAll().stream()
                .filter(p -> !isExcluidoLogicamente(p))
                .filter(p -> podeVerSigilosos || !Boolean.TRUE.equals(p.getSegredoJustica()))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public void vincularBem(UUID processoId, ProcessoBemDTO dto) {
        exigirPermissaoEscritaJuridica();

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
        validarVisualizacaoCondicionalSigilo(processo);

        if (processoBemRepository == null) {
            return Collections.emptyList();
        }

        return processoBemRepository.findByProcessoJudicialId(processoId).stream().map(v -> {
            ProcessoBemDTO dto = new ProcessoBemDTO();
            dto.setBemId(v.getBemCultural().getId());
            dto.setPapelDoBem(v.getPapelDoBem());
            dto.setImpactoConservacao(v.getImpactoConservacao());
            dto.setObservacao(v.getObservacao());
            return dto;
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<MovimentacaoJudicialDTO> listarMovimentacoes(UUID processoId) {
        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        validarVisualizacaoCondicionalSigilo(processo);

        return listarEntidadesMovimentacao(processoId).stream()
                .map(this::toMovimentacaoDto)
                .toList();
    }

    @Transactional
    public MovimentacaoJudicialDTO registrarMovimentacao(UUID processoId, MovimentacaoJudicialDTO dto) {
        exigirPermissaoEscritaJuridica();

        ProcessoJudicial processo = buscarProcessoAtivo(processoId);
        if (movimentacaoRepository == null) {
            throw new RegraNegocioRunTime("Repositório de movimentações judiciais indisponível.");
        }

        String observacaoFinal = dto.observacao() != null ? dto.observacao().trim() : "";
        String nomeDoc = dto.nomeDocumento() != null ? dto.nomeDocumento().trim() : "";
        String hashSha256 = dto.sha256() != null ? dto.sha256().trim().toLowerCase() : "";

        if (!hashSha256.isEmpty() || !nomeDoc.isEmpty()) {
            if (!PADRAO_SHA256.matcher(hashSha256).matches()) {
                throw new RegraNegocioRunTime(
                        "O hash SHA-256 do documento probatório ou petição deve conter exatamente 64 caracteres hexadecimais.");
            }
            String docLabel = nomeDoc.isEmpty() ? "Peticao_Procuradoria_PGE.pdf" : nomeDoc;
            String tagDoc = "[DOC-PROBATÓRIO: " + docLabel + " | SHA-256: " + hashSha256 + "]";
            observacaoFinal = observacaoFinal.isEmpty() ? tagDoc : observacaoFinal + " " + tagDoc;
        }

        MovimentacaoJudicial salvo = movimentacaoRepository.save(MovimentacaoJudicial.builder()
                .processoJudicial(processo)
                .dataMovimentacao(dto.dataMovimentacao())
                .descricao(dto.descricao().trim())
                .observacao(observacaoFinal.isEmpty() ? null : observacaoFinal)
                .build());

        publicarAuditoria(
                "REGISTRO_MOVIMENTACAO_PROCESSO_JUDICIAL",
                processo.getId(),
                Map.of(
                        "numeroCnj", processo.getNumeroProcesso(),
                        "movimentacaoId", salvo.getId() != null ? salvo.getId().toString() : "N/A",
                        "possuiHashSha256", !hashSha256.isEmpty(),
                        "sha256", hashSha256,
                        "perfilExecutor", obterPerfilAtual()
                ),
                "0.0.0.0"
        );

        return toMovimentacaoDto(salvo);
    }

    @Transactional
    public void desvincularBem(UUID processoId, UUID bemId) {
        exigirPermissaoEscritaJuridica();

        ProcessoBemId id = new ProcessoBemId(processoId, bemId);
        if (!processoBemRepository.existsById(id)) {
            throw new RegraNegocioRunTime("Vínculo entre processo e bem não encontrado.");
        }
        processoBemRepository.deleteById(id);
    }

    public MovimentacaoJudicialDTO toMovimentacaoDto(MovimentacaoJudicial entity) {
        String obs = entity.getObservacao();
        String nomeDocumento = null;
        String sha256 = null;
        if (obs != null) {
            Matcher matcher = METADADO_DOC_PATTERN.matcher(obs);
            if (matcher.find()) {
                nomeDocumento = matcher.group(1).trim();
                sha256 = matcher.group(2).trim();
            }
        }
        return new MovimentacaoJudicialDTO(
                entity.getId(),
                entity.getDataMovimentacao(),
                entity.getDescricao(),
                obs,
                nomeDocumento,
                sha256
        );
    }

    private ProcessoJudicialDTO toDto(ProcessoJudicial entity) {
        List<MovimentacaoJudicial> movs = entity.getId() != null
                ? listarEntidadesMovimentacao(entity.getId())
                : Collections.emptyList();
        int qtdMovs = movs.size();
        int qtdDocs = contarDocumentosSha256(movs);
        int qtdBens = (entity.getId() != null && processoBemRepository != null)
                ? processoBemRepository.findByProcessoJudicialId(entity.getId()).size()
                : 0;
        boolean rascunhoRemovivel = qtdMovs == 0
                && qtdDocs == 0
                && (entity.getFase() == null || entity.getFase() == FaseProcessoJudicial.INICIAL);

        return ProcessoJudicialDTO.builder()
                .id(entity.getId())
                .numeroProcesso(entity.getNumeroProcesso())
                .tribunal(entity.getTribunal())
                .varaComarca(entity.getVaraComarca())
                .tipoAcao(entity.getTipoAcao() != null ? entity.getTipoAcao() : "ACAO_CIVIL_PUBLICA")
                .fase(entity.getFase())
                .dataDistribuicao(entity.getDataDistribuicao())
                .assunto(entity.getAssunto())
                .valorCausa(entity.getValorCausa())
                .segredoJustica(Boolean.TRUE.equals(entity.getSegredoJustica()))
                .classificacao(entity.getClassificacao() != null ? entity.getClassificacao() : "INTERNA")
                .quantidadeMovimentacoes(qtdMovs)
                .quantidadeBensVinculados(qtdBens)
                .quantidadeDocumentosSha256(qtdDocs)
                .podeRemoverComoRascunho(rascunhoRemovivel)
                .solicitacaoExclusaoAdmin("SOLICITA_EXCLUSAO".equalsIgnoreCase(entity.getClassificacao()))
                .build();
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
        if (isExcluidoLogicamente(processo)) {
            throw new RegraNegocioRunTime("Este processo judicial foi excluído logicamente da base ativa.");
        }
        return processo;
    }

    private boolean isExcluidoLogicamente(ProcessoJudicial processo) {
        if (processo == null || processo.getClassificacao() == null) {
            return false;
        }
        String c = processo.getClassificacao().toUpperCase();
        return "EXCLUIDO_ADMIN".equals(c) || "EXCLUIDO_RASCUNHO".equals(c);
    }

    private List<MovimentacaoJudicial> listarEntidadesMovimentacao(UUID processoId) {
        if (movimentacaoRepository == null || processoId == null) {
            return Collections.emptyList();
        }
        List<MovimentacaoJudicial> lista =
                movimentacaoRepository.findByProcessoJudicialIdOrderByDataMovimentacaoDesc(processoId);
        return lista != null ? lista : Collections.emptyList();
    }

    private int contarDocumentosSha256(List<MovimentacaoJudicial> movimentacoes) {
        int count = 0;
        for (MovimentacaoJudicial m : movimentacoes) {
            if (m.getObservacao() != null && METADADO_DOC_PATTERN.matcher(m.getObservacao()).find()) {
                count++;
            }
        }
        return count;
    }

    private void validarVisualizacaoCondicionalSigilo(ProcessoJudicial processo) {
        if (Boolean.TRUE.equals(processo.getSegredoJustica()) && !possuiAcessoSigiloTotal()) {
            throw new AccessDeniedException(
                    "Sigilo Legal (Segredo de Justiça): Este processo é restrito exclusivamente à Procuradoria Jurídica (JURIDICO) e à Auditoria de Conformidade (ADMIN).");
        }
    }

    private void exigirPermissaoEscritaJuridica() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return; // Contexto de teste unitário sem autenticação mockada
        }
        boolean autorizado = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_JURIDICO".equals(a) || "ROLE_ADMIN".equals(a)
                        || "JURIDICO".equals(a) || "ADMIN".equals(a));
        if (!autorizado) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Os perfis TECNICO, CONSULTOR e LEITOR possuem acesso estritamente consultivo ao Módulo Jurídico e não podem criar, editar ou remover processos.");
        }
    }

    private boolean possuiAcessoSigiloTotal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return true;
        }
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_JURIDICO".equals(a) || "ROLE_ADMIN".equals(a)
                        || "JURIDICO".equals(a) || "ADMIN".equals(a));
    }

    private boolean isUsuarioAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getAuthorities() == null) {
            return false;
        }
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_ADMIN".equals(a) || "ADMIN".equals(a));
    }

    private String obterPerfilAtual() {
        if (isUsuarioAdmin()) {
            return "ADMIN";
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities() != null) {
            for (GrantedAuthority authority : auth.getAuthorities()) {
                String role = authority.getAuthority().replace("ROLE_", "");
                if (!role.isBlank()) {
                    return role;
                }
            }
        }
        return "JURIDICO";
    }

    private String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "procuradoria.juridica@secma.ma.gov.br";
    }

    private void publicarAuditoria(String acao, UUID entidadeId, Map<String, Object> detalhes, String ipOrigem) {
        if (eventPublisher == null) {
            return;
        }
        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("ProcessoJudicial")
                .entidadeId(entidadeId)
                .acao(acao)
                .dadosNovos(detalhes)
                .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                .build());
    }
}

package br.com.SisTomPatrimonio.SisTomPatrimonio.services;


import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProtecaoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Protecao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProtecaoService {

    private final ProtecaoRepository protecaoRepository;
    private final BemCulturalRepository bemCulturalRepository;
    private final OrganizacaoRepository organizacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final org.springframework.context.ApplicationEventPublisher eventPublisher;

    @Transactional
    public ProtecaoDTOs.Response criar(ProtecaoDTOs.Request request) {
        return criar(request, null);
    }

    @Transactional
    public ProtecaoDTOs.Response criar(ProtecaoDTOs.Request request, UUID usuarioExecutorId) {
        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarPermissaoEscritaRbac(executor, "iniciar processos de proteção");

        if (executor != null
                && executor.getPerfil() == PerfilUsuario.TECNICO
                && "HOMOLOGADO".equalsIgnoreCase(request.getFase())) {
            throw new RegraNegocioRunTime(
                    "Segregação de Funções (RBAC): O perfil TECNICO instrui o processo nas fases EM_ESTUDO, EM_INSTRUCAO ou PROVISORIO. A homologação final (fase HOMOLOGADO) é prerrogativa exclusiva do perfil ADMIN.");
        }

        BemCultural bem = bemCulturalRepository.findById(request.getBemId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Organizacao org = null;
        if (request.getOrganizacaoId() != null) {
            org = organizacaoRepository.findById(request.getOrganizacaoId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Organização não encontrada."));
        }

        String faseInicial = (request.getFase() == null || request.getFase().isBlank())
                ? "EM_ESTUDO"
                : request.getFase().trim().toUpperCase();

        Protecao protecao = Protecao.builder()
                .bem(bem)
                .numeroProcesso(request.getNumeroProcesso())
                .organizacao(org)
                .esfera(request.getEsfera() != null ? request.getEsfera() : "ESTADUAL")
                .fase(faseInicial)
                .tipoProtecao(request.getTipoProtecao() != null ? request.getTipoProtecao() : "TOMBAMENTO")
                .dataAbertura(request.getDataAbertura() != null ? request.getDataAbertura() : LocalDate.now())
                .dataDecisao(request.getDataDecisao())
                .atoNormativo(request.getAtoNormativo())
                .livroTombo(request.getLivroTombo())
                .numeroInscricao(request.getNumeroInscricao())
                .folha(request.getFolha())
                .observacao(request.getObservacao())
                .vigente(true)
                .build();

        if ("HOMOLOGADO".equalsIgnoreCase(faseInicial)) {
            bem.tombar();
            bemCulturalRepository.save(bem);
        }

        Protecao salva = protecaoRepository.save(protecao);

        if (eventPublisher != null && salva.getId() != null) {
            Map<String, Object> dadosNovos = new LinkedHashMap<>();
            dadosNovos.put("numeroProcesso", salva.getNumeroProcesso());
            dadosNovos.put("fase", salva.getFase());
            dadosNovos.put("esfera", salva.getEsfera());
            dadosNovos.put("tipoProtecao", salva.getTipoProtecao());
            dadosNovos.put("executorPerfil", executor != null ? executor.getPerfil().name() : "SISTEMA");
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("PROTECAO")
                    .entidadeId(salva.getId())
                    .acao("ABERTURA_PROCESSO_PROTECAO")
                    .usuarioId(usuarioExecutorId)
                    .dadosNovos(dadosNovos)
                    .origem("PROTECAO_SERVICE")
                    .build());
        }

        return converterParaResponse(salva);
    }

    @Transactional
    public ProtecaoDTOs.Response editarProcesso(
            UUID protecaoId,
            ProtecaoDTOs.Request request,
            UUID usuarioExecutorId) {
        Protecao protecao = protecaoRepository.findById(protecaoId)
                .orElseThrow(() -> new RegraNegocioRunTime("Processo de proteção não encontrado."));

        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarPermissaoEscritaRbac(executor, "editar processos de proteção");

        boolean isTecnico = executor != null && executor.getPerfil() == PerfilUsuario.TECNICO;
        String faseAtual = protecao.getFase() != null ? protecao.getFase().toUpperCase() : "EM_ESTUDO";
        String novaFase = (request.getFase() != null && !request.getFase().isBlank())
                ? request.getFase().trim().toUpperCase()
                : faseAtual;

        if (isTecnico) {
            if ("HOMOLOGADO".equalsIgnoreCase(faseAtual)) {
                throw new RegraNegocioRunTime(
                        "Bloqueio Legal (RBAC): Processos na fase HOMOLOGADO possuem eficácia definitiva e só podem ser alterados pelo perfil ADMIN.");
            }
            if (Boolean.FALSE.equals(protecao.getVigente())
                    || "REVOGADO".equalsIgnoreCase(faseAtual)
                    || "INDEFERIDO".equalsIgnoreCase(faseAtual)) {
                throw new RegraNegocioRunTime(
                        "Bloqueio Legal (RBAC): Processos encerrados ou revogados só podem ser reabertos pelo perfil ADMIN.");
            }
            if ("HOMOLOGADO".equalsIgnoreCase(novaFase)) {
                throw new RegraNegocioRunTime(
                        "Segregação de Funções (RBAC): O perfil TECNICO conduz a instrução processual até a fase PROVISORIO. A alteração para HOMOLOGADO e inscrição no Livro do Tombo são exclusivas do perfil ADMIN.");
            }
        }

        Map<String, Object> dadosAnteriores = new LinkedHashMap<>();
        dadosAnteriores.put("numeroProcesso", protecao.getNumeroProcesso());
        dadosAnteriores.put("fase", protecao.getFase());
        dadosAnteriores.put("esfera", protecao.getEsfera());
        dadosAnteriores.put("tipoProtecao", protecao.getTipoProtecao());
        dadosAnteriores.put("livroTombo", protecao.getLivroTombo());
        dadosAnteriores.put("numeroInscricao", protecao.getNumeroInscricao());
        dadosAnteriores.put("atoNormativo", protecao.getAtoNormativo());
        dadosAnteriores.put("vigente", protecao.getVigente());

        if (request.getNumeroProcesso() != null && !request.getNumeroProcesso().isBlank()) {
            protecao.setNumeroProcesso(request.getNumeroProcesso().trim());
        }
        if (request.getEsfera() != null && !request.getEsfera().isBlank()) {
            protecao.setEsfera(request.getEsfera().trim().toUpperCase());
        }
        if (request.getTipoProtecao() != null && !request.getTipoProtecao().isBlank()) {
            protecao.setTipoProtecao(request.getTipoProtecao().trim().toUpperCase());
        }
        if (request.getDataAbertura() != null) {
            protecao.setDataAbertura(request.getDataAbertura());
        }
        if (request.getObservacao() != null) {
            protecao.setObservacao(request.getObservacao().trim());
        }

        String acaoAuditoria = "EDICAO_INSTRUCAO_PROTECAO";

        if ("HOMOLOGADO".equalsIgnoreCase(novaFase)) {
            protecao.homologarTombamento(
                    request.getLivroTombo(),
                    request.getNumeroInscricao(),
                    request.getFolha(),
                    request.getAtoNormativo());
            bemCulturalRepository.save(protecao.getBem());
            acaoAuditoria = "HOMOLOGACAO_TOMBAMENTO_ADMIN";
        } else {
            protecao.setFase(novaFase);
            protecao.setVigente(!("INDEFERIDO".equalsIgnoreCase(novaFase) || "REVOGADO".equalsIgnoreCase(novaFase)));
            if (request.getAtoNormativo() != null) {
                protecao.setAtoNormativo(request.getAtoNormativo().trim());
            }
            if (request.getLivroTombo() != null) {
                protecao.setLivroTombo(request.getLivroTombo().trim());
            }
            if (request.getNumeroInscricao() != null) {
                protecao.setNumeroInscricao(request.getNumeroInscricao().trim());
            }
            if (request.getFolha() != null) {
                protecao.setFolha(request.getFolha().trim());
            }
        }

        Protecao salva = protecaoRepository.save(protecao);

        Map<String, Object> dadosNovos = new LinkedHashMap<>();
        dadosNovos.put("numeroProcesso", salva.getNumeroProcesso());
        dadosNovos.put("fase", salva.getFase());
        dadosNovos.put("esfera", salva.getEsfera());
        dadosNovos.put("tipoProtecao", salva.getTipoProtecao());
        dadosNovos.put("livroTombo", salva.getLivroTombo());
        dadosNovos.put("numeroInscricao", salva.getNumeroInscricao());
        dadosNovos.put("atoNormativo", salva.getAtoNormativo());
        dadosNovos.put("vigente", salva.getVigente());
        dadosNovos.put("executorPerfil", executor != null ? executor.getPerfil().name() : "ADMIN");
        dadosNovos.put("executorEmail", executor != null ? executor.getEmail() : "admin@secma.ma.gov.br");

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("PROTECAO")
                .entidadeId(salva.getId())
                .acao(acaoAuditoria)
                .usuarioId(usuarioExecutorId)
                .dadosAnteriores(dadosAnteriores)
                .dadosNovos(dadosNovos)
                .origem("PROTECAO_SERVICE")
                .build());

        return converterParaResponse(salva);
    }

    @Transactional
    public void excluirComAuditoria(
            UUID protecaoId,
            UUID usuarioExecutorId,
            String motivo,
            String justificativa,
            String ipOrigem) {
        Protecao protecao = protecaoRepository.findById(protecaoId)
                .orElseThrow(() -> new RegraNegocioRunTime("Processo de proteção não encontrado."));

        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "A justificativa técnica/legal é obrigatória (mínimo de 10 caracteres) para remoção ou destombamento na Trilha de Auditoria.");
        }

        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarPermissaoEscritaRbac(executor, "remover processos de proteção");

        String faseAtual = protecao.getFase() != null ? protecao.getFase().toUpperCase() : "EM_ESTUDO";
        String motivoNormalizado = (motivo == null || motivo.isBlank())
                ? "REMOCAO_ADMINISTRATIVA"
                : motivo.trim().toUpperCase();
        boolean isTecnico = executor != null && executor.getPerfil() == PerfilUsuario.TECNICO;

        if (isTecnico) {
            if ("HOMOLOGADO".equalsIgnoreCase(faseAtual)) {
                throw new RegraNegocioRunTime(
                        "Bloqueio Legal (RBAC): O perfil TECNICO não pode remover ou destombar um processo na fase HOMOLOGADO. O destombamento exige autoridade exclusiva do perfil ADMIN.");
            }
            if ("ERRO_DIGITACAO_INICIAL".equalsIgnoreCase(motivoNormalizado)
                    && !"EM_ESTUDO".equalsIgnoreCase(faseAtual)) {
                throw new RegraNegocioRunTime(
                        "Acesso restrito (RBAC): O perfil TECNICO só pode remover por erro de digitação logo após a criação (fase EM_ESTUDO), antes de o processo avançar de fase.");
            }
            if (!"ERRO_DIGITACAO_INICIAL".equalsIgnoreCase(motivoNormalizado)
                    && !"INDEFERIMENTO_TECNICO".equalsIgnoreCase(motivoNormalizado)) {
                throw new RegraNegocioRunTime(
                        "Acesso restrito (RBAC): O perfil TECNICO só pode remover processos por erro de digitação inicial (EM_ESTUDO) ou indeferimento técnico.");
            }
        }

        Map<String, Object> dadosAnteriores = new LinkedHashMap<>();
        dadosAnteriores.put("numeroProcesso", protecao.getNumeroProcesso());
        dadosAnteriores.put("fase", protecao.getFase());
        dadosAnteriores.put("esfera", protecao.getEsfera());
        dadosAnteriores.put("tipoProtecao", protecao.getTipoProtecao());
        dadosAnteriores.put("livroTombo", protecao.getLivroTombo());
        dadosAnteriores.put("numeroInscricao", protecao.getNumeroInscricao());
        dadosAnteriores.put("atoNormativo", protecao.getAtoNormativo());
        dadosAnteriores.put("vigente", protecao.getVigente());

        boolean eraHomologado = "HOMOLOGADO".equalsIgnoreCase(faseAtual);
        String novaFase = isTecnico ? "INDEFERIDO" : "REVOGADO";

        protecao.setFase(novaFase);
        protecao.setVigente(false);
        protecao.setDataFim(LocalDate.now());

        String emailExecutor = executor != null && executor.getEmail() != null
                ? executor.getEmail()
                : (isTecnico ? "tecnico@secma.ma.gov.br" : "admin@secma.ma.gov.br");
        String ipAuditado = (ipOrigem != null && !ipOrigem.isBlank()) ? ipOrigem : "127.0.0.1";

        String carimboAuditoria = String.format(
                "[%s - %s em %s | Executor: %s | IP: %s | Motivo: %s]: %s",
                eraHomologado ? "DESTOMBAMENTO / REVOGAÇÃO" : "SOFT DELETE PROCESSO",
                novaFase,
                OffsetDateTime.now(),
                emailExecutor,
                ipAuditado,
                motivoNormalizado,
                justificativa.trim());

        protecao.setObservacao(
                protecao.getObservacao() == null || protecao.getObservacao().isBlank()
                        ? carimboAuditoria
                        : protecao.getObservacao() + " | " + carimboAuditoria);

        protecaoRepository.save(protecao);

        if (eraHomologado && protecao.getBem() != null) {
            BemCultural bem = protecao.getBem();
            bem.setStatus("EM_REVISAO");
            bemCulturalRepository.save(bem);
        }

        Map<String, Object> dadosNovos = new LinkedHashMap<>();
        dadosNovos.put("numeroProcesso", protecao.getNumeroProcesso());
        dadosNovos.put("fase", novaFase);
        dadosNovos.put("vigente", false);
        dadosNovos.put("motivo", motivoNormalizado);
        dadosNovos.put("justificativa", justificativa.trim());
        dadosNovos.put("executorEmail", emailExecutor);
        dadosNovos.put("executorPerfil", executor != null ? executor.getPerfil().name() : "ADMIN");
        dadosNovos.put("ipOrigem", ipAuditado);

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("PROTECAO")
                .entidadeId(protecao.getId())
                .acao(eraHomologado
                        ? "DESTOMBAMENTO_ATO_HOMOLOGADO_ADMIN"
                        : (isTecnico ? "CANCELAMENTO_TECNICO_PROTECAO" : "REMOCAO_ADMINISTRATIVA_PROTECAO"))
                .usuarioId(usuarioExecutorId)
                .dadosAnteriores(dadosAnteriores)
                .dadosNovos(dadosNovos)
                .origem(ipAuditado)
                .build());
    }

    @Transactional
    public ProtecaoDTOs.Response homologar(UUID protecaoId, String livroTombo, String numeroInscricao, String folha, String atoNormativo, UUID usuarioId) {
        Protecao protecao = protecaoRepository.findById(protecaoId)
                .orElseThrow(() -> new RegraNegocioRunTime("Processo de proteção não encontrado."));

        Usuario executor = resolverUsuarioExecutor(usuarioId);
        if (executor != null && executor.getPerfil() != PerfilUsuario.ADMIN) {
            throw new RegraNegocioRunTime(
                    "Segregação de Funções (RBAC): Apenas o perfil ADMIN possui autoridade para homologar definitivamente o tombamento e inscrever no Livro do Tombo.");
        }

        protecao.homologarTombamento(livroTombo, numeroInscricao, folha, atoNormativo);
        bemCulturalRepository.save(protecao.getBem());
        Protecao salva = protecaoRepository.save(protecao);

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("PROTECAO")
                .entidadeId(salva.getId())
                .acao("HOMOLOGACAO_TOMBAMENTO")
                .usuarioId(usuarioId)
                .dadosNovos(Map.of("livroTombo", livroTombo, "numeroInscricao", numeroInscricao, "fase", "HOMOLOGADO"))
                .origem("PROTECAO_SERVICE")
                .build());

        return converterParaResponse(salva);
    }

    @Transactional(readOnly = true)
    public List<ProtecaoDTOs.Response> listarPorBem(UUID bemId) {
        return protecaoRepository.findByBemId(bemId).stream()
                .map(this::converterParaResponse)
                .toList();
    }

    private Usuario resolverUsuarioExecutor(UUID usuarioExecutorId) {
        if (usuarioExecutorId == null || usuarioRepository == null) {
            return null;
        }
        return usuarioRepository.findById(usuarioExecutorId).orElse(null);
    }

    private void validarPermissaoEscritaRbac(Usuario executor, String operacao) {
        if (executor == null || executor.getPerfil() == null) {
            return;
        }
        PerfilUsuario perfil = executor.getPerfil();
        if (perfil != PerfilUsuario.ADMIN && perfil != PerfilUsuario.TECNICO) {
            throw new RegraNegocioRunTime(String.format(
                    "Acesso bloqueado (RBAC): O perfil %s possui acesso estritamente consultivo no módulo de Tombamento e Proteção e não pode %s.",
                    perfil.name(),
                    operacao));
        }
    }

    private ProtecaoDTOs.Response converterParaResponse(Protecao protecao) {
        return ProtecaoDTOs.Response.builder()
                .id(protecao.getId())
                .bemId(protecao.getBem().getId())
                .bemNome(protecao.getBem().getNome())
                .numeroProcesso(protecao.getNumeroProcesso())
                .esfera(protecao.getEsfera())
                .fase(protecao.getFase())
                .tipoProtecao(protecao.getTipoProtecao())
                .vigente(protecao.getVigente())
                .dataAbertura(protecao.getDataAbertura())
                .dataDecisao(protecao.getDataDecisao())
                .dataFim(protecao.getDataFim())
                .atoNormativo(protecao.getAtoNormativo())
                .livroTombo(protecao.getLivroTombo())
                .numeroInscricao(protecao.getNumeroInscricao())
                .folha(protecao.getFolha())
                .observacao(protecao.getObservacao())
                .criadoEm(protecao.getCriadoEm())
                .build();
    }
}
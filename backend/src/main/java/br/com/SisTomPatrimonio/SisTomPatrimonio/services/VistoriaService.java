package br.com.SisTomPatrimonio.SisTomPatrimonio.services;


import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.VistoriaDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusVistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.UUID;
import java.time.OffsetDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VistoriaService {

    private final VistoriaRepository vistoriaRepository;
    private final BemCulturalRepository bemCulturalRepository;
    private final UsuarioRepository usuarioRepository;
    private final OrganizacaoRepository organizacaoRepository;
    private final org.springframework.context.ApplicationEventPublisher eventPublisher;

    @Transactional(readOnly = true)
    public List<VistoriaDTOs.ResponsavelResumo> listarResponsaveisElegiveis() {
        return usuarioRepository.findAll().stream()
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
                .filter(u -> u.getPerfil() == PerfilUsuario.TECNICO
                        || u.getPerfil() == PerfilUsuario.CONSULTOR
                        || u.getPerfil() == PerfilUsuario.ADMIN)
                .map(u -> VistoriaDTOs.ResponsavelResumo.builder()
                        .id(u.getId())
                        .nome(u.getNome())
                        .email(u.getEmail())
                        .perfil(u.getPerfil().name())
                        .build())
                .toList();
    }

    @Transactional
    public VistoriaDTOs.Response criar(VistoriaDTOs.Request request) {
        BemCultural bem = bemCulturalRepository.findById(request.getBemId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Usuario responsavel = null;
        if (request.getResponsavelId() != null) {
            responsavel = usuarioRepository.findById(request.getResponsavelId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Usuário responsável não encontrado."));
        }

        Organizacao org = null;
        if (request.getOrganizacaoId() != null) {
            org = organizacaoRepository.findById(request.getOrganizacaoId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Organização não encontrada."));
        }

        boolean ehLaudoEmergencia = Boolean.TRUE.equals(request.getEmergencia());
        if (ehLaudoEmergencia) {
            if (request.getResumo() == null || request.getResumo().isBlank()
                    || request.getRecomendacao() == null || request.getRecomendacao().isBlank()) {
                throw new RegraNegocioRunTime("Para criar um Laudo de Emergência, informe obrigatoriamente o Resumo e a Recomendação Técnica.");
            }
        }

        Vistoria vistoria = Vistoria.builder()
                .codigo(request.getCodigo())
                .bem(bem)
                .status(ehLaudoEmergencia ? StatusVistoria.REALIZADA.name() : StatusVistoria.PLANEJADA.name())
                .agendadaEm(request.getAgendadaEm() != null ? request.getAgendadaEm() : OffsetDateTime.now())
                .realizadaEm(ehLaudoEmergencia ? OffsetDateTime.now() : null)
                .responsavel(responsavel)
                .organizacao(org)
                .situacaoConservacao(request.getSituacaoConservacao())
                .nivelRisco(request.getNivelRisco())
                .resumo(request.getResumo())
                .recomendacao(request.getRecomendacao())
                .proximaVistoria(request.getProximaVistoria())
                .equipe(request.getEquipe())
                .patologias(request.getPatologias())
                .homologada(false)
                .build();

        Vistoria salva = vistoriaRepository.save(vistoria);

        if (ehLaudoEmergencia && eventPublisher != null) {
            eventPublisher.publishEvent(br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent.builder()
                    .entidade("VISTORIA")
                    .entidadeId(salva.getId())
                    .acao("CRIACAO_LAUDO_EMERGENCIA_ADMIN")
                    .usuarioId(responsavel != null ? responsavel.getId() : null)
                    .dadosNovos(Map.of("codigo", salva.getCodigo(), "status", salva.getStatus(), "emergencia", true))
                    .origem("VISTORIA_SERVICE")
                    .build());
        }

        return converterParaResponse(salva);
    }

    @Transactional(readOnly = true)
    public List<VistoriaDTOs.Response> listarPorBem(UUID bemId) {
        return vistoriaRepository.findByBemIdOrderByAgendadaEmDesc(bemId).stream()
                .filter(v -> !StatusVistoria.CANCELADA.name().equalsIgnoreCase(v.getStatus()))
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VistoriaDTOs.Response> listarTodas() {
        return vistoriaRepository.findAllByOrderByAgendadaEmDesc().stream()
                .filter(v -> !StatusVistoria.CANCELADA.name().equalsIgnoreCase(v.getStatus()))
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional
    public VistoriaDTOs.Response registrarLaudo(UUID vistoriaId, Map<String, Object> patologias,
                                                String resumo, String recomendacao,
                                                OffsetDateTime realizadaEm) {
        return registrarLaudo(vistoriaId, patologias, resumo, recomendacao, realizadaEm, null, null, null, null);
    }

    @Transactional
    public VistoriaDTOs.Response registrarLaudo(UUID vistoriaId, Map<String, Object> patologias,
                                                String resumo, String recomendacao,
                                                OffsetDateTime realizadaEm,
                                                String situacaoConservacao,
                                                String nivelRisco) {
        return registrarLaudo(vistoriaId, patologias, resumo, recomendacao, realizadaEm, situacaoConservacao, nivelRisco, null, null);
    }

    @Transactional
    public VistoriaDTOs.Response registrarLaudo(UUID vistoriaId, Map<String, Object> patologias,
                                                String resumo, String recomendacao,
                                                OffsetDateTime realizadaEm,
                                                String situacaoConservacao,
                                                String nivelRisco,
                                                String origemSincronizacao) {
        return registrarLaudo(vistoriaId, patologias, resumo, recomendacao, realizadaEm, situacaoConservacao, nivelRisco, origemSincronizacao, null);
    }

    @Transactional
    public VistoriaDTOs.Response registrarLaudo(UUID vistoriaId, Map<String, Object> patologias,
                                                String resumo, String recomendacao,
                                                OffsetDateTime realizadaEm,
                                                String situacaoConservacao,
                                                String nivelRisco,
                                                String origemSincronizacao,
                                                UUID usuarioExecutorId) {
        if (resumo == null || resumo.isBlank()) {
            throw new RegraNegocioRunTime("O resumo da inspeção do laudo técnico é obrigatório.");
        }
        if (recomendacao == null || recomendacao.isBlank()) {
            throw new RegraNegocioRunTime("A recomendação técnica do laudo é obrigatória.");
        }

        Vistoria vistoria = vistoriaRepository.findById(vistoriaId)
                .orElseThrow(() -> new RegraNegocioRunTime("Vistoria não encontrada."));

        boolean laudoJaSincronizadoNoServidor =
                StatusVistoria.REALIZADA.name().equalsIgnoreCase(vistoria.getStatus())
                        || StatusVistoria.EM_ANALISE.name().equalsIgnoreCase(vistoria.getStatus())
                        || Boolean.TRUE.equals(vistoria.getHomologada())
                        || (vistoria.getResumo() != null && !vistoria.getResumo().isBlank());

        if (usuarioExecutorId != null && laudoJaSincronizadoNoServidor) {
            Usuario executor = usuarioRepository.findById(usuarioExecutorId).orElse(null);
            if (executor != null && executor.getPerfil() == PerfilUsuario.CONSULTOR) {
                throw new RegraNegocioRunTime(
                        "Após o laudo ser sincronizado e consolidado no servidor central, o Consultor perde o direito de o alterar livremente para evitar fraudes em perícias.");
            }
        }

        Map<String, Object> patologiasEnriquecidas = new LinkedHashMap<>();
        if (patologias != null) {
            patologiasEnriquecidas.putAll(patologias);
        }
        boolean veioDoPwaOffline = "PWA_OFFLINE".equalsIgnoreCase(origemSincronizacao)
                || Boolean.TRUE.equals(patologiasEnriquecidas.get("sincronizadoPwa"));
        if (veioDoPwaOffline) {
            patologiasEnriquecidas.put("sincronizadoPwa", true);
            patologiasEnriquecidas.put("statusSincronizacaoPwa", "EM_REVISAO");
            patologiasEnriquecidas.put("sincronizadoEm", OffsetDateTime.now().toString());
        }

        vistoria.setPatologias(patologiasEnriquecidas);
        String novaSituacao = (situacaoConservacao != null && !situacaoConservacao.isBlank())
                ? situacaoConservacao
                : vistoria.getSituacaoConservacao();
        String novoRisco = (nivelRisco != null && !nivelRisco.isBlank())
                ? nivelRisco
                : vistoria.getNivelRisco();
        vistoria.registrarRealizacao(realizadaEm, novaSituacao, novoRisco, resumo.trim(), recomendacao.trim());
        if (veioDoPwaOffline) {
            vistoria.setStatus(StatusVistoria.EM_ANALISE.name());
        }
        return converterParaResponse(vistoriaRepository.save(vistoria));
    }

    @Transactional
    public VistoriaDTOs.Response revisarLaudoAdmin(UUID vistoriaId,
                                                   UUID adminId,
                                                   Map<String, Object> patologias,
                                                   String resumo,
                                                   String recomendacao,
                                                   String situacaoConservacao,
                                                   String nivelRisco,
                                                   UUID novoResponsavelId,
                                                   String novoStatus,
                                                   boolean consolidarHomologacao) {
        Vistoria vistoria = vistoriaRepository.findById(vistoriaId)
                .orElseThrow(() -> new RegraNegocioRunTime("Vistoria não encontrada."));

        Usuario revisor = null;
        if (adminId != null) {
            revisor = usuarioRepository.findById(adminId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Usuário revisor não encontrado."));
            if (revisor.getPerfil() == PerfilUsuario.CONSULTOR
                    || revisor.getPerfil() == PerfilUsuario.JURIDICO
                    || revisor.getPerfil() == PerfilUsuario.LEITOR) {
                throw new RegraNegocioRunTime(
                        "Apenas os perfis ADMIN e TECNICO possuem hierarquia para revisar ou alterar laudos já consolidados no servidor central.");
            }
            if (revisor.getPerfil() == PerfilUsuario.TECNICO && Boolean.TRUE.equals(vistoria.getHomologada())) {
                throw new RegraNegocioRunTime(
                        "Apenas o perfil ADMIN possui governança irrestrita para alterar uma vistoria já homologada.");
            }
        }

        if (novoResponsavelId != null) {
            Usuario novoResp = usuarioRepository.findById(novoResponsavelId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Responsável designado não encontrado."));
            vistoria.setResponsavel(novoResp);
        }

        Map<String, Object> patologiasAtualizadas = new LinkedHashMap<>();
        if (vistoria.getPatologias() != null) {
            patologiasAtualizadas.putAll(vistoria.getPatologias());
        }
        if (patologias != null) {
            patologiasAtualizadas.putAll(patologias);
        }
        patologiasAtualizadas.put("revisadoQaAdminEm", OffsetDateTime.now().toString());
        if (revisor != null) {
            patologiasAtualizadas.put("revisadoQaPor", revisor.getNome());
        }
        if (consolidarHomologacao || "REALIZADA".equalsIgnoreCase(novoStatus)) {
            if (Boolean.TRUE.equals(patologiasAtualizadas.get("sincronizadoPwa"))) {
                patologiasAtualizadas.put("statusSincronizacaoPwa", "APROVADO_CONSOLIDADO");
            }
        }
        vistoria.setPatologias(patologiasAtualizadas);

        if (resumo != null && !resumo.isBlank()) {
            vistoria.setResumo(resumo.trim());
        }
        if (recomendacao != null && !recomendacao.isBlank()) {
            vistoria.setRecomendacao(recomendacao.trim());
        }
        if (situacaoConservacao != null && !situacaoConservacao.isBlank()) {
            vistoria.setSituacaoConservacao(situacaoConservacao.trim());
        }
        if (nivelRisco != null && !nivelRisco.isBlank()) {
            vistoria.setNivelRisco(nivelRisco.trim());
        }
        if (vistoria.getRealizadaEm() == null) {
            vistoria.setRealizadaEm(OffsetDateTime.now());
        }

        if (consolidarHomologacao) {
            vistoria.setStatus(StatusVistoria.REALIZADA.name());
            vistoria.setHomologada(true);
            vistoria.setHomologadaPor(revisor);
            vistoria.setHomologadaEm(OffsetDateTime.now());
        } else if (novoStatus != null && !novoStatus.isBlank()) {
            vistoria.setStatus(novoStatus.trim().toUpperCase());
        }

        Vistoria salva = vistoriaRepository.save(vistoria);

        if (eventPublisher != null) {
            eventPublisher.publishEvent(br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent.builder()
                    .entidade("VISTORIA")
                    .entidadeId(salva.getId())
                    .acao(consolidarHomologacao ? "CONSOLIDACAO_QA_PWA_ADMIN" : "EDICAO_MATRIZ_PATOLOGIAS_ADMIN")
                    .usuarioId(adminId)
                    .dadosNovos(Map.of(
                            "codigo", salva.getCodigo(),
                            "status", salva.getStatus(),
                            "homologada", Boolean.TRUE.equals(salva.getHomologada())))
                    .origem("VISTORIA_SERVICE")
                    .build());
        }

        return converterParaResponse(salva);
    }

    @Transactional
    public void excluirComAuditoria(UUID vistoriaId,
                                    UUID adminId,
                                    String motivoCategoria,
                                    String justificativaFormal,
                                    String ipOrigem) {
        if (justificativaFormal == null || justificativaFormal.isBlank() || justificativaFormal.trim().length() < 5) {
            throw new RegraNegocioRunTime(
                    "A exclusão de um laudo de vistoria exige obrigatoriamente uma justificativa formal detalhada para a Trilha de Auditoria.");
        }

        Vistoria vistoria = vistoriaRepository.findById(vistoriaId)
                .orElseThrow(() -> new RegraNegocioRunTime("Vistoria não encontrada."));

        Usuario executor = null;
        if (adminId != null) {
            executor = usuarioRepository.findById(adminId).orElse(null);
            if (executor != null) {
                if (executor.getPerfil() == PerfilUsuario.CONSULTOR
                        || executor.getPerfil() == PerfilUsuario.JURIDICO
                        || executor.getPerfil() == PerfilUsuario.LEITOR) {
                    throw new RegraNegocioRunTime(
                            "O perfil CONSULTOR não tem permissão para excluir laudos já enviados e registrados no banco de dados da SECMA. Pode apenas descartar laudos não finalizados no dispositivo móvel (IndexedDB).");
                }
                if (executor.getPerfil() == PerfilUsuario.TECNICO && Boolean.TRUE.equals(vistoria.getHomologada())) {
                    throw new RegraNegocioRunTime(
                            "O perfil TECNICO pode remover apenas laudos não homologados criados por erro ou duplicidade. Para laudos homologados, acione a exclusão lógica (Soft Delete) do ADMIN.");
                }
            }
        }

        String perfilExecutor = executor != null && executor.getPerfil() != null
                ? executor.getPerfil().name()
                : "ADMIN";

        Map<String, Object> snapshotDescartado = new LinkedHashMap<>();
        snapshotDescartado.put("codigo", vistoria.getCodigo());
        snapshotDescartado.put("bemId", vistoria.getBem() != null ? String.valueOf(vistoria.getBem().getId()) : "");
        snapshotDescartado.put("bemNome", vistoria.getBem() != null ? String.valueOf(vistoria.getBem().getNome()) : "");
        snapshotDescartado.put("statusAnterior", vistoria.getStatus());
        snapshotDescartado.put("resumoDescartado", String.valueOf(vistoria.getResumo()));

        Map<String, Object> metadadosAuditoria = new LinkedHashMap<>();
        metadadosAuditoria.put("tipoExclusao", "SOFT_DELETE_LOGICO");
        metadadosAuditoria.put("statusResultante", StatusVistoria.CANCELADA.name());
        metadadosAuditoria.put("perfilResponsavelDescarte", perfilExecutor);
        if (executor != null) {
            metadadosAuditoria.put("responsavelNome", executor.getNome());
            metadadosAuditoria.put("responsavelEmail", executor.getEmail());
        }
        metadadosAuditoria.put("motivoCategoria",
                (motivoCategoria != null && !motivoCategoria.isBlank()) ? motivoCategoria.trim() : "DESCARTE_ADMINISTRATIVO");
        metadadosAuditoria.put("justificativaFormal", justificativaFormal.trim());
        metadadosAuditoria.put("ipExecutor", (ipOrigem != null && !ipOrigem.isBlank()) ? ipOrigem : "127.0.0.1");
        metadadosAuditoria.put("removidoEm", OffsetDateTime.now().toString());

        // Exclusão Lógica (Soft Delete): altera o status para CANCELADA e sela os metadados de descarte no JSONB
        Map<String, Object> patologiasSoftDelete = new LinkedHashMap<>();
        if (vistoria.getPatologias() != null) {
            patologiasSoftDelete.putAll(vistoria.getPatologias());
        }
        patologiasSoftDelete.put("excluidoLogicamente", true);
        patologiasSoftDelete.put("statusSoftDelete", "EXCLUIDO_ADMINISTRATIVAMENTE");
        patologiasSoftDelete.put("motivoExclusao", metadadosAuditoria.get("motivoCategoria"));
        patologiasSoftDelete.put("justificativaExclusao", justificativaFormal.trim());
        patologiasSoftDelete.put("excluidoPorPerfil", perfilExecutor);
        patologiasSoftDelete.put("excluidoEm", metadadosAuditoria.get("removidoEm"));
        vistoria.setPatologias(patologiasSoftDelete);
        vistoria.setStatus(StatusVistoria.CANCELADA.name());
        vistoriaRepository.save(vistoria);

        if (eventPublisher != null) {
            String acaoAuditoria = "TECNICO".equals(perfilExecutor)
                    ? "EXCLUSAO_LAUDO_VISTORIA_TECNICO"
                    : "SOFT_DELETE_LAUDO_VISTORIA_ADMIN";
            eventPublisher.publishEvent(br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent.builder()
                    .entidade("VISTORIA")
                    .entidadeId(vistoria.getId())
                    .acao(acaoAuditoria)
                    .usuarioId(adminId)
                    .dadosAnteriores(snapshotDescartado)
                    .dadosNovos(metadadosAuditoria)
                    .origem("VISTORIA_RBAC_" + perfilExecutor + "_IP_" + metadadosAuditoria.get("ipExecutor"))
                    .build());
        }
    }

    @Transactional
    public VistoriaDTOs.Response homologar(UUID vistoriaId, UUID usuarioHomologadorId) {
        Vistoria vistoria = vistoriaRepository.findById(vistoriaId)
                .orElseThrow(() -> new RegraNegocioRunTime("Vistoria não encontrada."));

        Usuario homologador = usuarioRepository.findById(usuarioHomologadorId)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário homologador não encontrado."));

        if (StatusVistoria.EM_ANALISE.name().equals(vistoria.getStatus())) {
            vistoria.setStatus(StatusVistoria.REALIZADA.name());
        }
        vistoria.homologar(homologador);
        Vistoria salva = vistoriaRepository.save(vistoria);

        eventPublisher.publishEvent(br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent.builder()
                .entidade("VISTORIA")
                .entidadeId(salva.getId())
                .acao("HOMOLOGACAO")
                .usuarioId(homologador.getId())
                .dadosNovos(java.util.Map.of("status", salva.getStatus(), "homologada", true))
                .origem("VISTORIA_SERVICE")
                .build());

        return converterParaResponse(salva);
    }

    private VistoriaDTOs.Response converterParaResponse(Vistoria vistoria) {
        return VistoriaDTOs.Response.builder()
                .id(vistoria.getId())
                .codigo(vistoria.getCodigo())
                .bemId(vistoria.getBem().getId())
                .bemNome(vistoria.getBem().getNome())
                .status(vistoria.getStatus())
                .responsavelId(vistoria.getResponsavel() != null ? vistoria.getResponsavel().getId() : null)
                .responsavelNome(vistoria.getResponsavel() != null ? vistoria.getResponsavel().getNome() : null)
                .responsavelPerfil(vistoria.getResponsavel() != null && vistoria.getResponsavel().getPerfil() != null
                        ? vistoria.getResponsavel().getPerfil().name()
                        : null)
                .agendadaEm(vistoria.getAgendadaEm())
                .realizadaEm(vistoria.getRealizadaEm())
                .situacaoConservacao(vistoria.getSituacaoConservacao())
                .nivelRisco(vistoria.getNivelRisco())
                .resumo(vistoria.getResumo())
                .recomendacao(vistoria.getRecomendacao())
                .proximaVistoria(vistoria.getProximaVistoria())
                .equipe(vistoria.getEquipe())
                .patologias(vistoria.getPatologias())
                .homologada(vistoria.getHomologada())
                .homologadaPorNome(vistoria.getHomologadaPor() != null ? vistoria.getHomologadaPor().getNome() : null)
                .homologadaEm(vistoria.getHomologadaEm())
                .criadoEm(vistoria.getCriadoEm())
                .build();
    }
}
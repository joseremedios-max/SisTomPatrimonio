package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Documento;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

final class DocumentoLifecycleHelper {

    private DocumentoLifecycleHelper() {
    }

    static Documento buscarDocumentoAtivo(DocumentoRepository documentoRepository, UUID documentoId) {
        Documento doc = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new RegraNegocioRunTime("Documento não encontrado."));
        if (DocumentoSecurityHelper.isExcluidoLogicamente(doc)) {
            throw new RegraNegocioRunTime(
                    "Este documento foi inativado logicamente (Soft Delete) e está arquivado na Trilha de Auditoria.");
        }
        return doc;
    }

    static DocumentoDTOs.Response atualizarMetadados(
            DocumentoRepository documentoRepository,
            ProtecaoRepository protecaoRepository,
            ApplicationEventPublisher eventPublisher,
            UUID documentoId,
            DocumentoDTOs.AtualizacaoMetadadosRequest req) {
        String perfil = DocumentoSecurityHelper.obterPerfilAtual();
        if ("LEITOR".equals(perfil) || "CONSULTOR".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Os perfis CONSULTOR (após sincronização) e LEITOR não podem editar metadados de documentos.");
        }

        Documento doc = buscarDocumentoAtivo(documentoRepository, documentoId);
        if (DocumentoSecurityHelper.isDocumentoSigiloso(doc) && !DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            throw new AccessDeniedException(
                    "Sigilo Legal: Apenas os perfis JURIDICO e ADMIN podem acessar ou editar documentos em Segredo de Justiça.");
        }

        Map<String, Object> metadados = doc.getMetadados() != null
                ? new HashMap<>(doc.getMetadados())
                : new HashMap<>();

        if (req.getTitulo() != null && !req.getTitulo().isBlank()) {
            doc.setTitulo(req.getTitulo().trim());
        }
        if (req.getCategoria() != null && !req.getCategoria().isBlank()) {
            doc.setCategoria(req.getCategoria().trim());
        }
        if (req.getAutoriaExterna() != null) {
            doc.setAutoriaExterna(req.getAutoriaExterna().trim());
        }
        if (req.getDescricao() != null) {
            doc.setDescricao(req.getDescricao().trim());
        }
        if (req.getDataDocumento() != null) {
            doc.setDataDocumento(req.getDataDocumento());
        }

        if (req.getClassificacao() != null || req.getSegredoJustica() != null) {
            String novaClassificacao = req.getClassificacao() != null
                    ? DocumentoSecurityHelper.normalizarClassificacao(req.getClassificacao())
                    : (Boolean.TRUE.equals(req.getSegredoJustica()) ? "SIGILOSA" : "INTERNA");

            boolean alterandoParaSigilo = "SIGILOSA".equals(novaClassificacao)
                    || "RESTRITA".equals(novaClassificacao)
                    || Boolean.TRUE.equals(req.getSegredoJustica());

            if (alterandoParaSigilo && !DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
                throw new AccessDeniedException(
                        "Apenas o perfil JURIDICO ou ADMIN pode ativar as flags de Segredo de Justiça ou Acesso Restrito.");
            }
            doc.setClassificacao(novaClassificacao);
            metadados.put("segredoJustica", "SIGILOSA".equals(novaClassificacao) || Boolean.TRUE.equals(req.getSegredoJustica()));
            doc.setPublicacaoAutorizada("PUBLICA".equals(novaClassificacao));
        }

        if (req.getProcessoJudicialNumero() != null && DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            metadados.put("processoJudicialNumero", req.getProcessoJudicialNumero().trim());
        }
        if (req.getRascunhoPeticao() != null && DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            metadados.put("rascunhoPeticao", req.getRascunhoPeticao());
        }

        doc.setMetadados(metadados);
        Documento salvo = documentoRepository.save(doc);

        publicarAuditoria(
                eventPublisher,
                "EDICAO_METADADOS_DOCUMENTO",
                salvo.getId(),
                Map.of(
                        "titulo", String.valueOf(salvo.getTitulo()),
                        "classificacao", String.valueOf(salvo.getClassificacao()),
                        "perfilExecutor", perfil
                ),
                "0.0.0.0"
        );

        return DocumentoMapper.converterParaResponse(salvo, protecaoRepository);
    }

    static DocumentoDTOs.Response sobreporQuarentenaClamAv(
            DocumentoRepository documentoRepository,
            ProtecaoRepository protecaoRepository,
            ApplicationEventPublisher eventPublisher,
            UUID documentoId,
            String justificativa,
            String ipOrigem) {
        if (!DocumentoSecurityHelper.isUsuarioAdmin()) {
            throw new AccessDeniedException(
                    "Autoridade exclusiva: Apenas o perfil ADMIN pode acessar a quarentena ClamAV, sobrepor falso-positivo e forçar a validação.");
        }
        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "Informe uma justificativa técnica detalhada (mínimo de 10 caracteres) para sobrepor o bloqueio do antivírus ClamAV.");
        }

        Documento doc = buscarDocumentoAtivo(documentoRepository, documentoId);
        Map<String, Object> metadados = doc.getMetadados() != null
                ? new HashMap<>(doc.getMetadados())
                : new HashMap<>();

        metadados.put("antivirusStatus", "OVERRIDDEN_BY_ADMIN");
        metadados.put("clamavSobrepostoPorAdmin", true);
        metadados.put("clamavSobrepostoEm", OffsetDateTime.now().toString());
        metadados.put("clamavSobrepostoEmail", DocumentoSecurityHelper.obterEmailAtual());
        metadados.put("clamavSobrepostoJustificativa", justificativa.trim());

        doc.setStatusValidacao("VALIDADO");
        doc.setMetadados(metadados);

        Documento salvo = documentoRepository.save(doc);

        publicarAuditoria(
                eventPublisher,
                "SOBREPOSICAO_QUARENTENA_CLAMAV_ADMIN",
                salvo.getId(),
                Map.of(
                        "nomeArquivo", String.valueOf(salvo.getNomeArquivo()),
                        "sha256", String.valueOf(salvo.getSha256()),
                        "assinaturaOriginal", String.valueOf(metadados.getOrDefault("antivirusAssinatura", "N/A")),
                        "justificativa", justificativa.trim(),
                        "adminEmail", DocumentoSecurityHelper.obterEmailAtual(),
                        "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                ),
                ipOrigem
        );

        return DocumentoMapper.converterParaResponse(salvo, protecaoRepository);
    }

    static DocumentoDTOs.Response solicitarRemocaoAdmin(
            DocumentoRepository documentoRepository,
            ProtecaoRepository protecaoRepository,
            ApplicationEventPublisher eventPublisher,
            UUID documentoId,
            String motivo) {
        String perfil = DocumentoSecurityHelper.obterPerfilAtual();
        if (!"TECNICO".equals(perfil) && !"JURIDICO".equals(perfil) && !"ADMIN".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Este perfil não pode solicitar remoção de documentos.");
        }
        if (motivo == null || motivo.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "Informe o motivo da solicitação de remoção (mínimo de 10 caracteres) para análise do ADMIN.");
        }

        Documento doc = buscarDocumentoAtivo(documentoRepository, documentoId);
        Map<String, Object> metadados = doc.getMetadados() != null
                ? new HashMap<>(doc.getMetadados())
                : new HashMap<>();

        metadados.put("solicitacaoRemocaoAdmin", true);
        metadados.put("motivoSolicitacaoRemocao", motivo.trim());
        metadados.put("solicitanteRemocaoEmail", DocumentoSecurityHelper.obterEmailAtual());
        metadados.put("solicitanteRemocaoPerfil", perfil);

        doc.setMetadados(metadados);
        Documento salvo = documentoRepository.save(doc);

        publicarAuditoria(
                eventPublisher,
                "SOLICITACAO_REMOCAO_DOCUMENTO_ADMIN",
                salvo.getId(),
                Map.of(
                        "titulo", String.valueOf(salvo.getTitulo()),
                        "sha256", String.valueOf(salvo.getSha256()),
                        "motivo", motivo.trim(),
                        "perfilSolicitante", perfil,
                        "solicitanteEmail", DocumentoSecurityHelper.obterEmailAtual()
                ),
                "0.0.0.0"
        );

        return DocumentoMapper.converterParaResponse(salvo, protecaoRepository);
    }

    static void removerDocumento(
            DocumentoRepository documentoRepository,
            ProtecaoRepository protecaoRepository,
            ApplicationEventPublisher eventPublisher,
            UUID documentoId,
            String justificativa,
            String ipOrigem) {
        String perfil = DocumentoSecurityHelper.obterPerfilAtual();
        if ("LEITOR".equals(perfil) || "CONSULTOR".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Os perfis CONSULTOR e LEITOR não podem apagar documentos ou fotografias submetidas ao servidor.");
        }

        Documento doc = buscarDocumentoAtivo(documentoRepository, documentoId);

        if ("JURIDICO".equals(perfil)) {
            boolean vinculadoProcesso = DocumentoSecurityHelper.isVinculadoProcessoEmAndamento(doc);
            boolean rascunhoPeticao = DocumentoSecurityHelper.isRascunhoPeticao(doc);
            if (vinculadoProcesso || !rascunhoPeticao) {
                throw new RegraNegocioRunTime(
                        "Bloqueio Legal (RBAC): O perfil JURIDICO não pode remover ficheiros associados a um processo judicial em andamento para evitar supressão de documentos públicos. Somente anexos em rascunho de petição podem ser descartados.");
            }
            aplicarSoftDeletePreservandoSha256(
                    documentoRepository,
                    eventPublisher,
                    doc,
                    justificativa != null && !justificativa.isBlank()
                            ? justificativa.trim()
                            : "Descarte de anexo incluído por engano na fase de rascunho de petição",
                    "REMOCAO_RASCUNHO_PETICAO_JURIDICO",
                    ipOrigem
            );
            return;
        }

        if ("TECNICO".equals(perfil)) {
            if (DocumentoSecurityHelper.isDocumentoSigiloso(doc)) {
                throw new AccessDeniedException("Documento sob Segredo de Justiça: operação bloqueada para TECNICO.");
            }
            if (DocumentoSecurityHelper.isBemHomologado(doc, protecaoRepository)) {
                throw new RegraNegocioRunTime(
                        "Bloqueio Patrimonial (RBAC): O Bem Cultural associado já está HOMOLOGADO/TOMBADO. Os documentos tornaram-se acervo imutável do Estado; solicite a remoção ao Administrador Geral (ADMIN).");
            }
            aplicarSoftDeletePreservandoSha256(
                    documentoRepository,
                    eventPublisher,
                    doc,
                    justificativa != null && !justificativa.isBlank()
                            ? justificativa.trim()
                            : "Remoção técnica de documento vinculado a bem ainda não homologado",
                    "REMOCAO_DOCUMENTO_ACERVO_TECNICO",
                    ipOrigem
            );
            return;
        }

        // Perfil ADMIN: Soft Delete auditado que preserva o Hash SHA-256 no banco de dados
        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "A remoção (Soft Delete) pelo ADMIN exige justificativa obrigatória (mínimo de 10 caracteres) para registro na Trilha de Auditoria.");
        }

        aplicarSoftDeletePreservandoSha256(
                documentoRepository,
                eventPublisher,
                doc,
                justificativa.trim(),
                "SOFT_DELETE_DOCUMENTO_SHA256_ADMIN",
                ipOrigem
        );
    }

    private static void aplicarSoftDeletePreservandoSha256(
            DocumentoRepository documentoRepository,
            ApplicationEventPublisher eventPublisher,
            Documento doc,
            String justificativa,
            String acaoAuditoria,
            String ipOrigem) {
        Map<String, Object> metadados = doc.getMetadados() != null
                ? new HashMap<>(doc.getMetadados())
                : new HashMap<>();

        // Preserva integralmente o Hash SHA-256 original no banco de dados (não quebra integridade)
        metadados.put("excluidoLogicamente", true);
        metadados.put("excluidoEm", OffsetDateTime.now().toString());
        metadados.put("excluidoPorEmail", DocumentoSecurityHelper.obterEmailAtual());
        metadados.put("excluidoPorPerfil", DocumentoSecurityHelper.obterPerfilAtual());
        metadados.put("justificativaExclusao", justificativa);
        metadados.put("ipExclusao", ipOrigem != null ? ipOrigem : "0.0.0.0");
        metadados.put("sha256Preservado", doc.getSha256());

        doc.setPublicacaoAutorizada(false);
        doc.setMetadados(metadados);
        documentoRepository.save(doc);

        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("titulo", String.valueOf(doc.getTitulo()));
        detalhes.put("nomeArquivo", String.valueOf(doc.getNomeArquivo()));
        detalhes.put("sha256Preservado", String.valueOf(doc.getSha256()));
        detalhes.put("justificativa", justificativa);
        detalhes.put("executorEmail", DocumentoSecurityHelper.obterEmailAtual());
        detalhes.put("perfilExecutor", DocumentoSecurityHelper.obterPerfilAtual());
        detalhes.put("ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0");

        publicarAuditoria(eventPublisher, acaoAuditoria, doc.getId(), detalhes, ipOrigem);
    }

    static void publicarAuditoria(
            ApplicationEventPublisher eventPublisher,
            String acao,
            UUID entidadeId,
            Map<String, Object> detalhes,
            String ipOrigem) {
        if (eventPublisher == null) return;
        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("Documento")
                .entidadeId(entidadeId)
                .acao(acao)
                .dadosNovos(detalhes)
                .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                .build());
    }
}

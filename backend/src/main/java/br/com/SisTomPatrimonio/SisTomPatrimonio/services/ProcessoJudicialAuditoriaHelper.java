package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.MovimentacaoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import org.springframework.context.ApplicationEventPublisher;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

final class ProcessoJudicialAuditoriaHelper {

    private ProcessoJudicialAuditoriaHelper() {
    }

    static void auditarCriacao(ApplicationEventPublisher publisher, ProcessoJudicial entity) {
        publicarAuditoria(
                publisher,
                "CRIACAO_PROCESSO_JUDICIAL_CNJ",
                entity.getId(),
                Map.of(
                        "numeroCnj", entity.getNumeroProcesso(),
                        "tribunal", String.valueOf(entity.getTribunal()),
                        "tipoAcao", String.valueOf(entity.getTipoAcao()),
                        "fase", entity.getFase().name(),
                        "segredoJustica", Boolean.TRUE.equals(entity.getSegredoJustica()),
                        "perfilExecutor", ProcessoJudicialSecurityHelper.obterPerfilAtual()
                ),
                "0.0.0.0"
        );
    }

    static void auditarAtualizacao(ApplicationEventPublisher publisher,
                                   ProcessoJudicial salvo,
                                   String justificativa) {
        String acaoAuditoria = ProcessoJudicialSecurityHelper.isUsuarioAdmin()
                ? "AUDITORIA_CONFORMIDADE_PROCESSO_ADMIN"
                : "EDICAO_PROCESSO_JUDICIAL_JURIDICO";

        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("numeroCnj", salvo.getNumeroProcesso());
        detalhes.put("fase", salvo.getFase().name());
        detalhes.put("segredoJustica", Boolean.TRUE.equals(salvo.getSegredoJustica()));
        detalhes.put("perfilExecutor", ProcessoJudicialSecurityHelper.obterPerfilAtual());
        if (justificativa != null && !justificativa.isBlank()) {
            detalhes.put("justificativa", justificativa.trim());
        }

        publicarAuditoria(publisher, acaoAuditoria, salvo.getId(), detalhes, "0.0.0.0");
    }

    static void auditarSegredoJustica(ApplicationEventPublisher publisher,
                                      ProcessoJudicial salvo,
                                      boolean estadoAnterior,
                                      boolean segredoJustica,
                                      String justificativa) {
        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("numeroCnj", salvo.getNumeroProcesso());
        detalhes.put("segredoJusticaAnterior", estadoAnterior);
        detalhes.put("segredoJusticaNovo", segredoJustica);
        detalhes.put("perfilExecutor", ProcessoJudicialSecurityHelper.obterPerfilAtual());
        detalhes.put("justificativa", justificativa != null && !justificativa.isBlank()
                ? justificativa.trim()
                : (segredoJustica
                        ? "Ativação de Segredo de Justiça para proteção de litígio sensível"
                        : "Levantamento de Segredo de Justiça"));

        publicarAuditoria(publisher, "ALTERACAO_SEGREDO_JUSTICA_PROCESSO", salvo.getId(), detalhes, "0.0.0.0");
    }

    static void auditarSolicitacaoExclusao(ApplicationEventPublisher publisher,
                                           ProcessoJudicial salvo,
                                           String motivo) {
        publicarAuditoria(
                publisher,
                "SOLICITACAO_EXCLUSAO_PROCESSO_JURIDICO",
                salvo.getId(),
                Map.of(
                        "numeroCnj", salvo.getNumeroProcesso(),
                        "motivoSolicitacao", motivo.trim(),
                        "solicitanteEmail", ProcessoJudicialSecurityHelper.obterEmailAtual(),
                        "perfilExecutor", ProcessoJudicialSecurityHelper.obterPerfilAtual()
                ),
                "0.0.0.0"
        );
    }

    static void auditarRemocaoRascunho(ApplicationEventPublisher publisher,
                                       ProcessoJudicial entity,
                                       String justificativa,
                                       String ipOrigem) {
        publicarAuditoria(
                publisher,
                "REMOCAO_RASCUNHO_PROCESSO_JURIDICO",
                entity.getId(),
                Map.of(
                        "numeroCnj", entity.getNumeroProcesso(),
                        "justificativa", justificativa != null && !justificativa.isBlank()
                                ? justificativa.trim()
                                : "Descarte de cadastro inicial criado por engano sem movimentações/documentos",
                        "executorEmail", ProcessoJudicialSecurityHelper.obterEmailAtual(),
                        "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                ),
                ipOrigem
        );
    }

    static void auditarSoftDeleteAdmin(ApplicationEventPublisher publisher,
                                       ProcessoJudicial entity,
                                       String justificativa,
                                       String ipOrigem) {
        publicarAuditoria(
                publisher,
                "SOFT_DELETE_PROCESSO_JUDICIAL_ADMIN",
                entity.getId(),
                Map.of(
                        "numeroCnj", entity.getNumeroProcesso(),
                        "tribunal", String.valueOf(entity.getTribunal()),
                        "faseNoMomentoDaExclusao", entity.getFase() != null ? entity.getFase().name() : "INICIAL",
                        "segredoJustica", Boolean.TRUE.equals(entity.getSegredoJustica()),
                        "justificativa", justificativa.trim(),
                        "adminEmail", ProcessoJudicialSecurityHelper.obterEmailAtual(),
                        "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                ),
                ipOrigem
        );
    }

    static void auditarMovimentacao(ApplicationEventPublisher publisher,
                                    ProcessoJudicial processo,
                                    MovimentacaoJudicial salvo,
                                    String hashSha256) {
        publicarAuditoria(
                publisher,
                "REGISTRO_MOVIMENTACAO_PROCESSO_JUDICIAL",
                processo.getId(),
                Map.of(
                        "numeroCnj", processo.getNumeroProcesso(),
                        "movimentacaoId", salvo.getId() != null ? salvo.getId().toString() : "N/A",
                        "possuiHashSha256", !hashSha256.isEmpty(),
                        "sha256", hashSha256,
                        "perfilExecutor", ProcessoJudicialSecurityHelper.obterPerfilAtual()
                ),
                "0.0.0.0"
        );
    }

    static void publicarAuditoria(ApplicationEventPublisher eventPublisher,
                                  String acao,
                                  UUID entidadeId,
                                  Map<String, Object> detalhes,
                                  String ipOrigem) {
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

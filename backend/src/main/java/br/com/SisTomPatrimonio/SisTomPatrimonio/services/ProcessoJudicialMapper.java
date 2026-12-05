package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.MovimentacaoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoBemDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.MovimentacaoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MovimentacaoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ProcessoJudicialMapper {

    static final Pattern METADADO_DOC_PATTERN =
            Pattern.compile("\\[DOC-PROBATÓRIO:\\s*([^|\\]]+)\\s*\\|\\s*SHA-256:\\s*([a-fA-F0-9]{64})\\]");

    private ProcessoJudicialMapper() {
    }

    static ProcessoJudicial buildNovaEntidade(ProcessoJudicialDTO dto, String numeroLimpo) {
        boolean segredo = Boolean.TRUE.equals(dto.getSegredoJustica());
        String classificacaoInicial = segredo ? "SIGILOSA" : "INTERNA";

        return ProcessoJudicial.builder()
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
    }

    static void aplicarCamposAtualizaveis(ProcessoJudicial entity, ProcessoJudicialDTO dto) {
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
    }

    static ProcessoJudicialDTO toDto(ProcessoJudicial entity,
                                     MovimentacaoJudicialRepository movimentacaoRepository,
                                     ProcessoBemRepository processoBemRepository) {
        List<MovimentacaoJudicial> movs = entity.getId() != null
                ? listarEntidadesMovimentacao(movimentacaoRepository, entity.getId())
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

    static ProcessoBemDTO toProcessoBemDto(ProcessoBem vinculo) {
        ProcessoBemDTO dto = new ProcessoBemDTO();
        dto.setBemId(vinculo.getBemCultural().getId());
        dto.setPapelDoBem(vinculo.getPapelDoBem());
        dto.setImpactoConservacao(vinculo.getImpactoConservacao());
        dto.setObservacao(vinculo.getObservacao());
        return dto;
    }

    static MovimentacaoJudicialDTO toMovimentacaoDto(MovimentacaoJudicial entity) {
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

    static String montarObservacaoMovimentacao(MovimentacaoJudicialDTO dto, String hashSha256) {
        String observacaoFinal = dto.observacao() != null ? dto.observacao().trim() : "";
        String nomeDoc = dto.nomeDocumento() != null ? dto.nomeDocumento().trim() : "";

        if (!hashSha256.isEmpty() || !nomeDoc.isEmpty()) {
            if (!ProcessoJudicialService.PADRAO_SHA256.matcher(hashSha256).matches()) {
                throw new RegraNegocioRunTime(
                        "O hash SHA-256 do documento probatório ou petição deve conter exatamente 64 caracteres hexadecimais.");
            }
            String docLabel = nomeDoc.isEmpty() ? "Peticao_Procuradoria_PGE.pdf" : nomeDoc;
            String tagDoc = "[DOC-PROBATÓRIO: " + docLabel + " | SHA-256: " + hashSha256 + "]";
            observacaoFinal = observacaoFinal.isEmpty() ? tagDoc : observacaoFinal + " " + tagDoc;
        }

        return observacaoFinal.isEmpty() ? null : observacaoFinal;
    }

    static List<MovimentacaoJudicial> listarEntidadesMovimentacao(
            MovimentacaoJudicialRepository movimentacaoRepository, UUID processoId) {
        if (movimentacaoRepository == null || processoId == null) {
            return Collections.emptyList();
        }
        List<MovimentacaoJudicial> lista =
                movimentacaoRepository.findByProcessoJudicialIdOrderByDataMovimentacaoDesc(processoId);
        return lista != null ? lista : Collections.emptyList();
    }

    static int contarDocumentosSha256(List<MovimentacaoJudicial> movimentacoes) {
        int count = 0;
        for (MovimentacaoJudicial m : movimentacoes) {
            if (m.getObservacao() != null && METADADO_DOC_PATTERN.matcher(m.getObservacao()).find()) {
                count++;
            }
        }
        return count;
    }

    static boolean isExcluidoLogicamente(ProcessoJudicial processo) {
        if (processo == null || processo.getClassificacao() == null) {
            return false;
        }
        String c = processo.getClassificacao().toUpperCase();
        return "EXCLUIDO_ADMIN".equals(c) || "EXCLUIDO_RASCUNHO".equals(c);
    }
}

package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

public class RiscoDTOs {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OcorrenciaRiscoDTO {
        private String id;
        private UUID referenciaId;
        private String origem; // VISTORIA_CAMPO, OUVIDORIA_CIDADA, ALERTA_EXECUTIVO_ADMIN
        private String protocolo;
        private UUID bemId;
        private String bemCodigo;
        private String bemNome;
        private String natureza;
        private String nivelRisco; // BAIXO, MEDIO, ALTO, CRITICO
        private String situacaoConservacao;
        private String statusTriagem; // ABERTO, EM_ANALISE, RESOLVIDO, ARQUIVADO
        private String titulo;
        private String descricao;
        private List<String> patologias;
        private String criadoEm;
        private long diasEmAberto;
        private String responsavelPerfil;
        private String justificativaIntervencao;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CriarAlertaManualRequest {
        @NotNull(message = "Selecione o bem cultural.")
        private UUID bemId;

        @NotBlank(message = "Informe o nível de risco.")
        private String nivelRisco;

        private String situacaoConservacao;

        @NotBlank(message = "Informe a origem do ofício ou alerta (ex: Defesa Civil).")
        private String origemExterna;

        @NotBlank(message = "Descreva a situação de risco extremo.")
        private String descricao;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AtualizarRiscoRequest {
        private String nivelRisco;
        private String situacaoConservacao;
        private String statusTriagem;
        private String justificativa;
    }
}

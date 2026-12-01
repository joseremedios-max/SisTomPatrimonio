package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

public class RelatorioDTOs {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TemplateRelatorioDTO {
        private String id;
        @NotBlank(message = "Informe o nome do template de relatório.")
        private String nome;
        private String descricao;
        @NotBlank(message = "Informe o tipo de consulta do template.")
        private String tipoConsulta;
        private Map<String, Object> filtros;
        private Boolean oficialAdmin;
        private String criadoPorEmail;
        private String atualizadoEm;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConsultaRelatorioRequest {
        @NotBlank(message = "Informe o tipo de consulta BI.")
        private String tipoConsulta;
        private String nivelRisco;
        private Integer anoReferencia;
        private Integer mesReferencia;
        private Boolean incluirSegredoJustica;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResultadoRelatorioDTO {
        private String titulo;
        private String tipoConsulta;
        private String perfilExecutor;
        private String geradoEm;
        private Boolean sanitizado;
        private List<String> colunas;
        private List<Map<String, Object>> linhas;
        private int totalRegistros;
    }
}

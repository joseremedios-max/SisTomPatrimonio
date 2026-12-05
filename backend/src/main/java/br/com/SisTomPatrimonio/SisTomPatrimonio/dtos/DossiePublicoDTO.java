package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class DossiePublicoDTO {

    private BemCulturalPublicoDTO bem;
    private List<ProtecaoPublicaDTO> protecoes;
    private List<EventoHistoricoPublicoDTO> eventos;
    private List<DocumentoPublicoDTO> documentos;
    private List<SalvaguardaPublicaDTO> salvaguardas;

    @Data
    @Builder
    public static class ProtecaoPublicaDTO {
        private UUID id;
        private String numeroProcesso;
        private String esfera;
        private String tipoProtecao;
        private String fase;
        private String atoNormativo;
        private String livroTombo;
        private String numeroInscricao;
        private String folha;
        private LocalDate dataAbertura;
        private LocalDate dataDecisao;
        private String observacao;
    }

    @Data
    @Builder
    public static class EventoHistoricoPublicoDTO {
        private UUID id;
        private String tipo;
        private String titulo;
        private String descricao;
        private Short anoInicio;
        private Short anoFim;
        private LocalDate dataInicio;
        private LocalDate dataFim;
        private String organizacaoNome;
    }

    @Data
    @Builder
    public static class SalvaguardaPublicaDTO {
        private UUID id;
        private String titulo;
        private String versao;
        private String status;
        private LocalDate vigenciaInicio;
        private LocalDate vigenciaFim;
        private String objetivo;
    }
}


package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public class GisDTOs {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PontoGpsVistoriaDTO {
        private String id;
        private String vistoriaCodigo;
        private Double latitude;
        private Double longitude;
        private Double precisaoMetros;
        private String descricaoFoto;
        private String registradoPorEmail;
        private String registradoEm;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CamadaEspacialDTO {
        private UUID bemId;
        private String bemCodigo;
        private String bemNome;
        private String natureza;
        private String status;
        private Double latitudeExata;
        private Double longitudeExata;
        private Boolean sigilosoArqueologico;
        private String datum;
        private String tipoFeicao;
        private String tipoZonaCartografica; // POLIGONAL_TOMBAMENTO | AREA_ENTORNO
        private Map<String, Object> poligonalTombamento;
        private Boolean validadaParaPublicacao;
        private String observacaoCartografica;
        private String atualizadoPorPerfil;
        private List<PontoGpsVistoriaDTO> pontosVistoriaGps;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SalvarPoligonalRequest {
        private String tipoFeicao; // POLYGON, LINESTRING, POINT
        private String tipoZonaCartografica; // POLIGONAL_TOMBAMENTO | AREA_ENTORNO
        @NotNull(message = "A geometria GeoJSON em SIRGAS 2000 (EPSG:4326) é obrigatória.")
        private Map<String, Object> geojson;
        private Double latitudeExata;
        private Double longitudeExata;
        private String observacaoCartografica;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegistrarPontoGpsVistoriaRequest {
        @NotNull(message = "Selecione o bem cultural da vistoria.")
        private UUID bemId;
        private String vistoriaCodigo;
        @NotNull(message = "A latitude GPS é obrigatória.")
        private Double latitude;
        @NotNull(message = "A longitude GPS é obrigatória.")
        private Double longitude;
        private Double precisaoMetros;
        private String descricaoFoto;
    }
}

package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import lombok.Builder;
import lombok.Data;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
public class BemCulturalResponseDTO {

    private UUID id;
    private String codigo;
    private NaturezaBem natureza;
    private String nome;
    private String resumoPublico;
    private String descricao;
    private String observacoesInternas;
    private String classificacao;
    private StatusBemCultural status;
    private UUID organizacaoResponsavelId;
    private String organizacaoNome;
    private UUID criadoPorId;
    private String criadoPorNome;
    private UUID atualizadoPorId;
    private String atualizadoPorNome;

    // Coordenadas para renderização em mapas (Leaflet/MapLibre no frontend)
    private Double latitude;
    private Double longitude;

    private Map<String, Object> dadosEspecificos;
    private OffsetDateTime criadoEm;
    private OffsetDateTime atualizadoEm;
    private OffsetDateTime publicadoEm;
}
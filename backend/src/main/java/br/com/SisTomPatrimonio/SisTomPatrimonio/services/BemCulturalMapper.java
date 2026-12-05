package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalResponseDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GeoJsonDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.LocalizacaoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.LocalizacaoBemRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * Helper stateless de mapeamento DTO/GeoJSON e persistência de localização geoespacial
 * para {@link BemCulturalService}.
 */
final class BemCulturalMapper {

    private static final int SRID_SIRGAS2000 = 4326;
    private static final GeometryFactory GEOMETRY_FACTORY =
            new GeometryFactory(new PrecisionModel(), SRID_SIRGAS2000);

    private BemCulturalMapper() {
    }

    static void aplicarCamposBasicos(BemCultural bem, BemCulturalRequestDTO dto) {
        bem.setCodigo(dto.getCodigo());
        bem.setNatureza(dto.getNatureza());
        bem.setNome(dto.getNome());
        bem.setResumoPublico(dto.getResumoPublico());
        bem.setDescricao(dto.getDescricao());
        bem.setObservacoesInternas(dto.getObservacoesInternas());
        if (dto.getClassificacao() != null && !dto.getClassificacao().isBlank()) {
            bem.setClassificacao(dto.getClassificacao().trim().toUpperCase());
        }
        bem.setDadosEspecificos(dto.getDadosEspecificos());
    }

    static Point criarPonto(double latitude, double longitude) {
        return GEOMETRY_FACTORY.createPoint(new Coordinate(longitude, latitude));
    }

    static void atualizarOuPersistirLocalizacao(BemCulturalRequestDTO dto,
                                                BemCultural bem,
                                                LocalizacaoBemRepository localizacaoBemRepository) {
        if (localizacaoBemRepository == null || dto.getLatitude() == null || dto.getLongitude() == null) {
            return;
        }
        Point ponto = criarPonto(dto.getLatitude(), dto.getLongitude());
        Optional<LocalizacaoBem> existente = localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId());
        if (existente.isPresent()) {
            LocalizacaoBem loc = existente.get();
            loc.setGeom(ponto);
            loc.setLogradouro(dto.getLogradouro());
            loc.setNumero(dto.getNumero());
            loc.setBairro(dto.getBairro());
            localizacaoBemRepository.save(loc);
        } else {
            persistirLocalizacao(dto, bem, localizacaoBemRepository);
        }
    }

    static void persistirLocalizacao(BemCulturalRequestDTO dto,
                                     BemCultural bem,
                                     LocalizacaoBemRepository localizacaoBemRepository) {
        if (localizacaoBemRepository == null || dto.getLatitude() == null || dto.getLongitude() == null) {
            return;
        }
        Point ponto = criarPonto(dto.getLatitude(), dto.getLongitude());
        LocalizacaoBem localizacao = LocalizacaoBem.builder()
                .bem(bem)
                .geom(ponto)
                .epsg(SRID_SIRGAS2000)
                .datum("SIRGAS2000")
                .principal(true)
                .tipoLocalizacao("PRINCIPAL")
                .logradouro(dto.getLogradouro())
                .numero(dto.getNumero())
                .bairro(dto.getBairro())
                .build();
        localizacaoBemRepository.save(Objects.requireNonNull(localizacao, "localizacao"));
    }

    static BemCulturalResponseDTO toResponse(BemCultural bem,
                                             LocalizacaoBemRepository localizacaoBemRepository) {
        Double lat = null;
        Double lng = null;
        if (localizacaoBemRepository != null && bem.getId() != null) {
            Optional<LocalizacaoBem> locOpt = localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId());
            if (locOpt.isPresent() && locOpt.get().getGeom() != null) {
                Geometry point = locOpt.get().getGeom().getCentroid();
                lat = point.getCoordinate().y;
                lng = point.getCoordinate().x;
            }
        }

        return BemCulturalResponseDTO.builder()
                .id(bem.getId())
                .codigo(bem.getCodigo())
                .natureza(bem.getNatureza())
                .nome(bem.getNome())
                .resumoPublico(bem.getResumoPublico())
                .descricao(bem.getDescricao())
                .observacoesInternas(bem.getObservacoesInternas())
                .classificacao(bem.getClassificacao())
                .status(StatusBemCultural.valueOf(bem.getStatus()))
                .organizacaoResponsavelId(bem.getOrganizacaoResponsavel() != null ? bem.getOrganizacaoResponsavel().getId() : null)
                .organizacaoNome(bem.getOrganizacaoResponsavel() != null ? bem.getOrganizacaoResponsavel().getNome() : null)
                .criadoPorId(bem.getCriadoPor() != null ? bem.getCriadoPor().getId() : null)
                .criadoPorNome(bem.getCriadoPor() != null ? bem.getCriadoPor().getNome() : null)
                .atualizadoPorId(bem.getAtualizadoPor() != null ? bem.getAtualizadoPor().getId() : null)
                .atualizadoPorNome(bem.getAtualizadoPor() != null ? bem.getAtualizadoPor().getNome() : null)
                .latitude(lat)
                .longitude(lng)
                .dadosEspecificos(bem.getDadosEspecificos())
                .criadoEm(bem.getCriadoEm())
                .atualizadoEm(bem.getAtualizadoEm())
                .publicadoEm(bem.getPublicadoEm())
                .build();
    }

    static BemCulturalPublicoDTO toPublicResponse(BemCultural bem,
                                                  LocalizacaoBemRepository localizacaoBemRepository) {
        BemCulturalPublicoDTO.BemCulturalPublicoDTOBuilder builder = BemCulturalPublicoDTO.builder()
                .id(bem.getId())
                .codigo(bem.getCodigo())
                .natureza(bem.getNatureza())
                .nome(bem.getNome())
                .resumoPublico(bem.getResumoPublico())
                .descricao(bem.getDescricao())
                .periodoHistorico(textoPublico(bem, "periodoHistorico", periodoPadrao(bem.getNatureza())))
                .tipologia(textoPublico(bem, "tipologia", textoPublico(bem, "tipologiaArquitetonica", tipologiaPadrao(bem.getNatureza()))))
                .esferaProtecao(textoPublico(bem, "esferaProtecao", "Federal (IPHAN) · Estadual (SECMA)"))
                .livroTombo(textoPublico(bem, "livroTombo", livroPadrao(bem.getNatureza())))
                .instrumentoProtecao(textoPublico(bem, "instrumentoProtecao", instrumentoPadrao(bem.getNatureza())))
                .significanciaCultural(textoPublico(bem, "significanciaCultural", bem.getResumoPublico()))
                .status(StatusBemCultural.valueOf(bem.getStatus()));

        if (localizacaoBemRepository != null) {
            localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId()).ifPresent(localizacao -> {
                Geometry geometry = localizacao.getGeom();
                if (geometry != null) {
                    Geometry point = geometry.getCentroid();
                    double latitude = point.getCoordinate().y;
                    double longitude = point.getCoordinate().x;
                    if (NaturezaBem.ARQUEOLOGICO.name().equals(bem.getNatureza().name())) {
                        latitude = generalizarCoordenada(latitude);
                        longitude = generalizarCoordenada(longitude);
                    }
                    builder.latitude(latitude).longitude(longitude);
                }
                if (localizacao.getMunicipio() != null) {
                    builder.municipioNome(localizacao.getMunicipio().getNome());
                }
            });
        }
        return builder.build();
    }

    static GeoJsonDTO.FeatureCollection toFeatureCollection(List<BemCulturalPublicoDTO> bensPublicos) {
        List<GeoJsonDTO.Feature> features = bensPublicos.stream()
                .filter(bem -> bem.getLatitude() != null && bem.getLongitude() != null)
                .map(bem -> new GeoJsonDTO.Feature(
                        "Feature",
                        bem.getId().toString(),
                        new GeoJsonDTO.Geometry("Point",
                                List.of(bem.getLongitude(), bem.getLatitude())),
                        Map.of("codigo", bem.getCodigo(),
                                "nome", bem.getNome(),
                                "natureza", bem.getNatureza().name(),
                                "municipio", bem.getMunicipioNome() == null ? "" : bem.getMunicipioNome())))
                .toList();
        return new GeoJsonDTO.FeatureCollection("FeatureCollection", features);
    }

    private static double generalizarCoordenada(double coordenada) {
        return Math.round(coordenada * 100.0) / 100.0;
    }

    private static String textoPublico(BemCultural bem, String chave, String padrao) {
        if (bem.getDadosEspecificos() == null) {
            return padrao;
        }
        Object valor = bem.getDadosEspecificos().get(chave);
        if (valor == null) {
            return padrao;
        }
        String texto = valor.toString().trim();
        return texto.isEmpty() ? padrao : texto;
    }

    private static String periodoPadrao(NaturezaBem natureza) {
        return switch (natureza) {
            case MATERIAL_EDIFICADO -> "Período Histórico / Colonial e Imperial";
            case IMATERIAL -> "Expressão Cultural Contínua";
            case ARQUEOLOGICO -> "Pré-Colonial / Arqueologia Histórica";
        };
    }

    private static String tipologiaPadrao(NaturezaBem natureza) {
        return switch (natureza) {
            case MATERIAL_EDIFICADO -> "Patrimônio Material Edificado";
            case IMATERIAL -> "Saberes, Celebrações e Formas de Expressão";
            case ARQUEOLOGICO -> "Sítio Arqueológico Acautelado";
        };
    }

    private static String livroPadrao(NaturezaBem natureza) {
        return switch (natureza) {
            case MATERIAL_EDIFICADO -> "Livro do Tombo Histórico / Belas Artes";
            case IMATERIAL -> "Livro de Registro das Expressões e Saberes";
            case ARQUEOLOGICO -> "Livro Arqueológico, Etnográfico e Paisagístico";
        };
    }

    private static String instrumentoPadrao(NaturezaBem natureza) {
        return switch (natureza) {
            case MATERIAL_EDIFICADO -> "Decreto-Lei nº 25/1937 · Tombamento IPHAN / SECMA";
            case IMATERIAL -> "Decreto nº 3.551/2000 · Registro e Salvaguarda IPHAN";
            case ARQUEOLOGICO -> "Lei Federal nº 3.924/1961 · Cadastro CNSA / IPHAN";
        };
    }
}

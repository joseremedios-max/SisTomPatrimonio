package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GisDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class GisService {

    private static final String DATUM_OFICIAL = "SIRGAS 2000 (EPSG:4326)";

    private final BemCulturalRepository bemRepository;
    private ApplicationEventPublisher eventPublisher;

    public GisService(BemCulturalRepository bemRepository) {
        this.bemRepository = bemRepository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    /**
     * Ambiente administrativo GIS: retorna coordenadas exatas (geom_exata) SEM mascaramento
     * de sítios arqueológicos para os 5 perfis institucionais (ADMIN, TECNICO, JURIDICO, CONSULTOR, LEITOR).
     */
    @Transactional(readOnly = true)
    public List<GisDTOs.CamadaEspacialDTO> listarCamadasExatas() {
        return bemRepository.findAll().stream()
                .filter(b -> !"EXCLUIDO_ADMINISTRATIVAMENTE".equalsIgnoreCase(b.getStatus()))
                .map(this::toCamadaDto)
                .toList();
    }

    @Transactional
    public GisDTOs.CamadaEspacialDTO salvarPoligonal(
            UUID bemId,
            GisDTOs.SalvarPoligonalRequest req,
            String ipOrigem) {
        String perfil = obterPerfilAtual();
        if (!"ADMIN".equals(perfil) && !"TECNICO".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Apenas TECNICO e ADMIN podem desenhar ou ajustar vértices da Poligonal de Tombamento.");
        }

        BemCultural bem = bemRepository.findById(bemId)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        dados.put("poligonalTombamento", req.getGeojson());
        dados.put("tipoFeicaoGis", req.getTipoFeicao() != null ? req.getTipoFeicao().toUpperCase() : "POLYGON");
        String zona = req.getTipoZonaCartografica() != null && !req.getTipoZonaCartografica().isBlank()
                ? req.getTipoZonaCartografica().trim().toUpperCase()
                : "POLIGONAL_TOMBAMENTO";
        dados.put("tipoZonaCartografica", zona);
        dados.put("datumOficial", DATUM_OFICIAL);
        if (req.getLatitudeExata() != null) {
            dados.put("latitudeExata", req.getLatitudeExata());
        }
        if (req.getLongitudeExata() != null) {
            dados.put("longitudeExata", req.getLongitudeExata());
        }
        if (req.getObservacaoCartografica() != null) {
            dados.put("observacaoCartografica", req.getObservacaoCartografica().trim());
        }
        dados.put("camadaValidadaParaPublicacao", "ADMIN".equals(perfil) && Boolean.TRUE.equals(dados.get("camadaValidadaParaPublicacao")));
        dados.put("gisAtualizadoPorPerfil", perfil);
        dados.put("gisAtualizadoPorEmail", obterEmailAtual());
        dados.put("gisAtualizadoEm", OffsetDateTime.now().toString());

        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        publicarAuditoria(
                "EDICAO_POLIGONAL_GIS_" + perfil,
                bem.getId(),
                Map.of(
                        "bemCodigo", bem.getCodigo(),
                        "tipoFeicao", dados.get("tipoFeicaoGis"),
                        "datum", DATUM_OFICIAL,
                        "executorEmail", obterEmailAtual()
                ),
                ipOrigem
        );

        return toCamadaDto(bem);
    }

    @Transactional
    public void removerPoligonal(UUID bemId, String justificativa, String ipOrigem) {
        String perfil = obterPerfilAtual();
        if (!"ADMIN".equals(perfil) && !"TECNICO".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Apenas TECNICO e ADMIN podem remover poligonais ou marcações cartográficas.");
        }

        BemCultural bem = bemRepository.findById(bemId)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        boolean validada = Boolean.TRUE.equals(dados.get("camadaValidadaParaPublicacao"));
        if ("TECNICO".equals(perfil) && validada && "TOMBADO".equalsIgnoreCase(bem.getStatus())) {
            throw new RegraNegocioRunTime(
                    "Poligonal já validada e homologada em bem TOMBADO: solicite ao ADMIN a remoção definitiva.");
        }

        dados.remove("poligonalTombamento");
        dados.remove("tipoFeicaoGis");
        dados.put("camadaValidadaParaPublicacao", false);
        dados.put("gisRemovidoPorPerfil", perfil);
        dados.put("gisRemovidoEm", OffsetDateTime.now().toString());

        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        publicarAuditoria(
                "REMOCAO_POLIGONAL_GIS_" + perfil,
                bem.getId(),
                Map.of(
                        "bemCodigo", bem.getCodigo(),
                        "justificativa", justificativa != null ? justificativa.trim() : "Limpeza de poligonal em instrução",
                        "executorEmail", obterEmailAtual()
                ),
                ipOrigem
        );
    }

    @Transactional
    public GisDTOs.CamadaEspacialDTO validarCamadaParaPublicacaoAdmin(UUID bemId, String ipOrigem) {
        if (!"ADMIN".equals(obterPerfilAtual())) {
            throw new AccessDeniedException(
                    "Autoridade exclusiva: Apenas o perfil ADMIN atua como validador final de camadas geográficas.");
        }

        BemCultural bem = bemRepository.findById(bemId)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        if (!dados.containsKey("poligonalTombamento")) {
            throw new RegraNegocioRunTime("Desenhe uma poligonal de tombamento antes de validar a camada.");
        }

        dados.put("camadaValidadaParaPublicacao", true);
        dados.put("gisValidadoPorAdmin", obterEmailAtual());
        dados.put("gisValidadoEm", OffsetDateTime.now().toString());

        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        publicarAuditoria(
                "VALIDACAO_CAMADA_GIS_ADMIN",
                bem.getId(),
                Map.of(
                        "bemCodigo", bem.getCodigo(),
                        "adminEmail", obterEmailAtual(),
                        "datum", DATUM_OFICIAL
                ),
                ipOrigem
        );

        return toCamadaDto(bem);
    }

    @Transactional
    public GisDTOs.PontoGpsVistoriaDTO registrarPontoGpsVistoria(
            GisDTOs.RegistrarPontoGpsVistoriaRequest req,
            String ipOrigem) {
        String perfil = obterPerfilAtual();
        if (!"CONSULTOR".equals(perfil) && !"TECNICO".equals(perfil) && !"ADMIN".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Apenas CONSULTOR, TECNICO e ADMIN podem registrar coordenadas GPS de vistoria em campo.");
        }

        BemCultural bem = bemRepository.findById(req.getBemId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> pontos = dados.get("pontosVistoriaGps") instanceof List<?> existente
                ? new ArrayList<>((List<Map<String, Object>>) existente)
                : new ArrayList<>();

        String pontoId = "GPS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String agora = OffsetDateTime.now().toString();

        Map<String, Object> novoPonto = new LinkedHashMap<>();
        novoPonto.put("id", pontoId);
        novoPonto.put("vistoriaCodigo", req.getVistoriaCodigo() != null ? req.getVistoriaCodigo().trim() : "VIST-CAMPO");
        novoPonto.put("latitude", req.getLatitude());
        novoPonto.put("longitude", req.getLongitude());
        novoPonto.put("precisaoMetros", req.getPrecisaoMetros() != null ? req.getPrecisaoMetros() : 5.0);
        novoPonto.put("descricaoFoto", req.getDescricaoFoto() != null ? req.getDescricaoFoto().trim() : "Comprovação GPS em campo");
        novoPonto.put("registradoPorEmail", obterEmailAtual());
        novoPonto.put("registradoEm", agora);

        pontos.add(novoPonto);
        dados.put("pontosVistoriaGps", pontos);
        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        publicarAuditoria(
                "REGISTRO_GPS_VISTORIA_" + perfil,
                bem.getId(),
                Map.of(
                        "pontoId", pontoId,
                        "latitude", req.getLatitude(),
                        "longitude", req.getLongitude(),
                        "executorEmail", obterEmailAtual()
                ),
                ipOrigem
        );

        return GisDTOs.PontoGpsVistoriaDTO.builder()
                .id(pontoId)
                .vistoriaCodigo(String.valueOf(novoPonto.get("vistoriaCodigo")))
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .precisaoMetros((Double) novoPonto.get("precisaoMetros"))
                .descricaoFoto(String.valueOf(novoPonto.get("descricaoFoto")))
                .registradoPorEmail(obterEmailAtual())
                .registradoEm(agora)
                .build();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportarGeoJsonInteroperabilidadeAdmin(String ipOrigem) {
        if (!"ADMIN".equals(obterPerfilAtual())) {
            throw new AccessDeniedException(
                    "Prerrogativa exclusiva: Apenas o perfil ADMIN pode exportar a base vetorial fechada em GeoJSON para interoperabilidade estadual.");
        }

        List<Map<String, Object>> features = new ArrayList<>();
        for (BemCultural bem : bemRepository.findAll()) {
            if ("EXCLUIDO_ADMINISTRATIVAMENTE".equalsIgnoreCase(bem.getStatus())) continue;
            Map<String, Object> dados = bem.getDadosEspecificos();
            if (dados == null || !(dados.get("poligonalTombamento") instanceof Map<?, ?>)) continue;

            Map<String, Object> feature = new LinkedHashMap<>();
            feature.put("type", "Feature");
            feature.put("id", bem.getId().toString());
            feature.put("geometry", dados.get("poligonalTombamento"));

            Map<String, Object> props = new LinkedHashMap<>();
            props.put("codigo", bem.getCodigo());
            props.put("nome", bem.getNome());
            props.put("natureza", bem.getNatureza() != null ? bem.getNatureza().name() : null);
            props.put("status", bem.getStatus());
            props.put("tipoZona", dados.get("tipoZonaCartografica") != null
                    ? String.valueOf(dados.get("tipoZonaCartografica"))
                    : "POLIGONAL_TOMBAMENTO");
            props.put("datum", DATUM_OFICIAL);
            props.put("validadaParaPublicacao", Boolean.TRUE.equals(dados.get("camadaValidadaParaPublicacao")));
            feature.put("properties", props);

            features.add(feature);
        }

        Map<String, Object> featureCollection = new LinkedHashMap<>();
        featureCollection.put("type", "FeatureCollection");
        featureCollection.put("crs", Map.of("type", "name", "properties", Map.of("name", "EPSG:4326")));
        featureCollection.put("metadata", Map.of(
                "sistema", "SIP-MA (SECMA / IPHAN-MA)",
                "datum", DATUM_OFICIAL,
                "exportadoPor", obterEmailAtual(),
                "exportadoEm", OffsetDateTime.now().toString(),
                "totalFeicoes", features.size()
        ));
        featureCollection.put("features", features);

        publicarAuditoria(
                "EXPORTACAO_GEOJSON_INTEROPERABILIDADE_ADMIN",
                null,
                Map.of("totalFeicoes", features.size(), "adminEmail", obterEmailAtual()),
                ipOrigem
        );

        return featureCollection;
    }

    @SuppressWarnings("unchecked")
    private GisDTOs.CamadaEspacialDTO toCamadaDto(BemCultural bem) {
        Map<String, Object> dados = bem.getDadosEspecificos();
        Double lat = extrairDouble(dados, "latitudeExata", -2.53073);
        Double lng = extrairDouble(dados, "longitudeExata", -44.30680);
        Map<String, Object> poligonal = dados != null && dados.get("poligonalTombamento") instanceof Map<?, ?> m
                ? (Map<String, Object>) m
                : null;

        List<GisDTOs.PontoGpsVistoriaDTO> pontos = new ArrayList<>();
        if (dados != null && dados.get("pontosVistoriaGps") instanceof List<?> lista) {
            for (Object item : lista) {
                if (item instanceof Map<?, ?> pm) {
                    pontos.add(GisDTOs.PontoGpsVistoriaDTO.builder()
                            .id(String.valueOf(pm.get("id")))
                            .vistoriaCodigo(String.valueOf(pm.get("vistoriaCodigo")))
                            .latitude(pm.get("latitude") instanceof Number n ? n.doubleValue() : null)
                            .longitude(pm.get("longitude") instanceof Number n ? n.doubleValue() : null)
                            .precisaoMetros(pm.get("precisaoMetros") instanceof Number n ? n.doubleValue() : null)
                            .descricaoFoto(pm.get("descricaoFoto") != null ? String.valueOf(pm.get("descricaoFoto")) : null)
                            .registradoPorEmail(pm.get("registradoPorEmail") != null ? String.valueOf(pm.get("registradoPorEmail")) : null)
                            .registradoEm(pm.get("registradoEm") != null ? String.valueOf(pm.get("registradoEm")) : null)
                            .build());
                }
            }
        }

        return GisDTOs.CamadaEspacialDTO.builder()
                .bemId(bem.getId())
                .bemCodigo(bem.getCodigo())
                .bemNome(bem.getNome())
                .natureza(bem.getNatureza() != null ? bem.getNatureza().name() : null)
                .status(bem.getStatus())
                .latitudeExata(lat)
                .longitudeExata(lng)
                .sigilosoArqueologico(bem.getNatureza() == NaturezaBem.ARQUEOLOGICO)
                .datum(DATUM_OFICIAL)
                .tipoFeicao(dados != null && dados.get("tipoFeicaoGis") != null ? String.valueOf(dados.get("tipoFeicaoGis")) : "POLYGON")
                .tipoZonaCartografica(dados != null && dados.get("tipoZonaCartografica") != null
                        ? String.valueOf(dados.get("tipoZonaCartografica"))
                        : "POLIGONAL_TOMBAMENTO")
                .poligonalTombamento(poligonal)
                .validadaParaPublicacao(dados != null && Boolean.TRUE.equals(dados.get("camadaValidadaParaPublicacao")))
                .observacaoCartografica(dados != null && dados.get("observacaoCartografica") != null
                        ? String.valueOf(dados.get("observacaoCartografica"))
                        : null)
                .atualizadoPorPerfil(dados != null && dados.get("gisAtualizadoPorPerfil") != null
                        ? String.valueOf(dados.get("gisAtualizadoPorPerfil"))
                        : null)
                .pontosVistoriaGps(pontos)
                .build();
    }

    private Double extrairDouble(Map<String, Object> dados, String chave, Double padrao) {
        if (dados == null || dados.get(chave) == null) return padrao;
        Object val = dados.get(chave);
        if (val instanceof Number n) return n.doubleValue();
        try {
            return Double.parseDouble(String.valueOf(val));
        } catch (NumberFormatException ignored) {
            return padrao;
        }
    }

    private String obterPerfilAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return "ADMIN";
        }
        for (GrantedAuthority authority : auth.getAuthorities()) {
            String role = authority.getAuthority().replace("ROLE_", "");
            if (!role.isBlank()) return role;
        }
        return "LEITOR";
    }

    private String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "cartografia.gis@secma.ma.gov.br";
    }

    private void publicarAuditoria(String acao, UUID entidadeId, Map<String, Object> detalhes, String ipOrigem) {
        if (eventPublisher == null) return;
        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("GeorreferenciamentoGIS")
                .entidadeId(entidadeId)
                .acao(acao)
                .dadosNovos(detalhes)
                .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                .build());
    }
}

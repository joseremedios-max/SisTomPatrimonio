package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GisDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GisServiceTest {

    @Mock
    private BemCulturalRepository bemRepository;

    @InjectMocks
    private GisService gisService;

    @AfterEach
    void limpar() {
        SecurityContextHolder.clearContext();
    }

    private void autenticar(String email, String role) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                )
        );
    }

    @Test
    @DisplayName("TECNICO deve desenhar, ajustar e remover poligonal de tombamento em SIRGAS 2000")
    void tecnicoDeveSalvarERemoverPoligonal() {
        autenticar("cartografo@secma.ma.gov.br", "TECNICO");
        UUID bemId = UUID.randomUUID();
        BemCultural bem = BemCultural.builder()
                .id(bemId)
                .codigo("SLZ-001")
                .nome("Centro Histórico")
                .natureza("MATERIAL_EDIFICADO")
                .status("EM_INSTRUCAO")
                .build();

        when(bemRepository.findById(bemId)).thenReturn(Optional.of(bem));
        when(bemRepository.save(any(BemCultural.class))).thenAnswer(i -> i.getArgument(0));

        Map<String, Object> geojson = Map.of("type", "Polygon", "coordinates", List.of());
        GisDTOs.CamadaEspacialDTO salvo = gisService.salvarPoligonal(
                bemId,
                GisDTOs.SalvarPoligonalRequest.builder().tipoFeicao("POLYGON").geojson(geojson).build(),
                "127.0.0.1"
        );

        assertEquals("SIRGAS 2000 (EPSG:4326)", salvo.getDatum());
        assertNotNull(salvo.getPoligonalTombamento());

        gisService.removerPoligonal(bemId, "Correção de instrução", "127.0.0.1");
        assertNull(bem.getDadosEspecificos().get("poligonalTombamento"));
    }

    @Test
    @DisplayName("CONSULTOR e bloqueado de editar poligonal oficial mas registra ponto GPS de vistoria")
    void consultorBloqueadoNaPoligonalMasRegistraGpsVistoria() {
        autenticar("consultor@secma.ma.gov.br", "CONSULTOR");
        UUID bemId = UUID.randomUUID();
        BemCultural bem = BemCultural.builder()
                .id(bemId)
                .codigo("ARQ-01")
                .nome("Sítio Sambaqui")
                .natureza("ARQUEOLOGICO")
                .build();

        assertThrows(AccessDeniedException.class, () -> gisService.salvarPoligonal(
                bemId,
                GisDTOs.SalvarPoligonalRequest.builder().geojson(Map.of("type", "Polygon")).build(),
                "127.0.0.1"
        ));

        when(bemRepository.findById(bemId)).thenReturn(Optional.of(bem));
        when(bemRepository.save(any(BemCultural.class))).thenAnswer(i -> i.getArgument(0));

        GisDTOs.PontoGpsVistoriaDTO gps = gisService.registrarPontoGpsVistoria(
                GisDTOs.RegistrarPontoGpsVistoriaRequest.builder()
                        .bemId(bemId)
                        .vistoriaCodigo("VIST-2026-09")
                        .latitude(-2.541122)
                        .longitude(-44.289911)
                        .precisaoMetros(3.2)
                        .build(),
                "10.0.0.5"
        );
        assertEquals(-2.541122, gps.getLatitude());
    }

    @Test
    @DisplayName("Apenas ADMIN pode exportar GeoJSON fechado de interoperabilidade estadual")
    void apenasAdminExportaGeoJson() {
        autenticar("tecnico@secma.ma.gov.br", "TECNICO");
        assertThrows(AccessDeniedException.class, () -> gisService.exportarGeoJsonInteroperabilidadeAdmin("127.0.0.1"));

        autenticar("admin@secma.ma.gov.br", "ADMIN");
        BemCultural bem = BemCultural.builder()
                .id(UUID.randomUUID())
                .codigo("SLZ-010")
                .nome("Palácio dos Leões")
                .natureza("MATERIAL_EDIFICADO")
                .status("TOMBADO")
                .dadosEspecificos(new HashMap<>(Map.of("poligonalTombamento", Map.of("type", "Polygon"))))
                .build();
        when(bemRepository.findAll()).thenReturn(List.of(bem));

        Map<String, Object> fc = gisService.exportarGeoJsonInteroperabilidadeAdmin("127.0.0.1");
        assertEquals("FeatureCollection", fc.get("type"));
        assertEquals(1, ((List<?>) fc.get("features")).size());
    }

    @Test
    @DisplayName("LEITOR e JURIDICO visualizam geom_exata sem mascaramento mas sao bloqueados de editar")
    void leitorEJuridicoVisualizamCoordenadasExatasSemEscrita() {
        UUID bemId = UUID.randomUUID();
        BemCultural sitio = BemCultural.builder()
                .id(bemId)
                .codigo("ARQ-99")
                .nome("Sítio Arqueológico Sigiloso")
                .natureza("ARQUEOLOGICO")
                .dadosEspecificos(Map.of("latitudeExata", -2.612345, "longitudeExata", -44.198765))
                .build();
        when(bemRepository.findAll()).thenReturn(List.of(sitio));

        for (String role : List.of("LEITOR", "JURIDICO")) {
            autenticar(role.toLowerCase() + "@ma.gov.br", role);
            List<GisDTOs.CamadaEspacialDTO> camadas = gisService.listarCamadasExatas();
            assertEquals(1, camadas.size());
            assertEquals(-2.612345, camadas.get(0).getLatitudeExata());
            assertTrue(camadas.get(0).getSigilosoArqueologico());

            assertThrows(AccessDeniedException.class, () -> gisService.removerPoligonal(bemId, "teste", "127.0.0.1"));
        }
    }
}

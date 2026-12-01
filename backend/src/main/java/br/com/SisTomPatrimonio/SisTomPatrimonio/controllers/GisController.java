package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GisDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.GisService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/gis")
@RequiredArgsConstructor
public class GisController {

    private final GisService gisService;

    @GetMapping("/camadas")
    public ResponseEntity<List<GisDTOs.CamadaEspacialDTO>> listarCamadas() {
        return ResponseEntity.ok(gisService.listarCamadasExatas());
    }

    @PutMapping("/camadas/{bemId}")
    public ResponseEntity<GisDTOs.CamadaEspacialDTO> salvarPoligonal(
            @PathVariable UUID bemId,
            @Valid @RequestBody GisDTOs.SalvarPoligonalRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(gisService.salvarPoligonal(bemId, request, ip));
    }

    @DeleteMapping("/camadas/{bemId}")
    public ResponseEntity<Void> removerPoligonal(
            @PathVariable UUID bemId,
            @RequestParam(required = false) String justificativa,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        gisService.removerPoligonal(bemId, justificativa, ip);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/camadas/{bemId}/validar")
    public ResponseEntity<GisDTOs.CamadaEspacialDTO> validarCamadaAdmin(
            @PathVariable UUID bemId,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(gisService.validarCamadaParaPublicacaoAdmin(bemId, ip));
    }

    @PostMapping("/ponto-vistoria")
    public ResponseEntity<GisDTOs.PontoGpsVistoriaDTO> registrarPontoGps(
            @Valid @RequestBody GisDTOs.RegistrarPontoGpsVistoriaRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.status(HttpStatus.CREATED).body(gisService.registrarPontoGpsVistoria(request, ip));
    }

    @GetMapping("/exportar-geojson")
    public ResponseEntity<Map<String, Object>> exportarGeoJsonAdmin(HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(gisService.exportarGeoJsonInteroperabilidadeAdmin(ip));
    }
}

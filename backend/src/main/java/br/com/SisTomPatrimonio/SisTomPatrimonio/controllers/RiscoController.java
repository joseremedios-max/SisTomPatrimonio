package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RiscoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.RiscoService;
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
@RequestMapping("/api/v1/risco")
@RequiredArgsConstructor
public class RiscoController {

    private final RiscoService riscoService;

    @GetMapping("/painel")
    public ResponseEntity<List<RiscoDTOs.OcorrenciaRiscoDTO>> listarPainel(
            @RequestParam(defaultValue = "false") boolean incluirArquivados) {
        return ResponseEntity.ok(riscoService.listarPainelSituacao(incluirArquivados));
    }

    @PostMapping("/alerta-manual")
    public ResponseEntity<RiscoDTOs.OcorrenciaRiscoDTO> criarAlertaManual(
            @Valid @RequestBody RiscoDTOs.CriarAlertaManualRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.status(HttpStatus.CREATED).body(riscoService.criarAlertaManualAdmin(request, ip));
    }

    @PatchMapping("/bens/{bemId}/classificacao")
    public ResponseEntity<RiscoDTOs.OcorrenciaRiscoDTO> atualizarClassificacao(
            @PathVariable UUID bemId,
            @RequestBody RiscoDTOs.AtualizarRiscoRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(riscoService.atualizarClassificacaoRisco(bemId, request, ip));
    }

    @PatchMapping("/ouvidoria/{relatoId}/triagem")
    public ResponseEntity<Void> triarOuvidoria(
            @PathVariable UUID relatoId,
            @RequestBody Map<String, String> payload,
            HttpServletRequest httpRequest) {
        String status = payload != null ? payload.get("statusTriagem") : "EM_ANALISE";
        String justificativa = payload != null ? payload.get("justificativa") : null;
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        riscoService.triarOuvidoria(relatoId, status, justificativa, ip);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/ocorrencias/{origem}/{referenciaId}")
    public ResponseEntity<Void> arquivarFalsoAlerta(
            @PathVariable String origem,
            @PathVariable UUID referenciaId,
            @RequestParam String justificativa,
            HttpServletRequest httpRequest) {
        String ip = httpRequest != null ? httpRequest.getRemoteAddr() : "0.0.0.0";
        riscoService.arquivarFalsoAlertaAdmin(origem, referenciaId, justificativa, ip);
        return ResponseEntity.noContent().build();
    }
}

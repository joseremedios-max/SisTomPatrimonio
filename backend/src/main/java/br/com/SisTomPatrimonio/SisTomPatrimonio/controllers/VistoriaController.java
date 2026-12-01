package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.VistoriaDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.VistoriaService;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.List;
import java.util.UUID;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/vistorias")
public class VistoriaController {

    private final VistoriaService vistoriaService;

    public VistoriaController(VistoriaService vistoriaService) {
        this.vistoriaService = vistoriaService;
    }

    @GetMapping("/responsaveis")
    public ResponseEntity<List<VistoriaDTOs.ResponsavelResumo>> listarResponsaveis() {
        return ResponseEntity.ok(vistoriaService.listarResponsaveisElegiveis());
    }

    @PostMapping
    public ResponseEntity<VistoriaDTOs.Response> criar(@Valid @RequestBody VistoriaDTOs.Request request) {
        VistoriaDTOs.Response response = vistoriaService.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/bem/{bemId}")
    public ResponseEntity<List<VistoriaDTOs.Response>> listarPorBem(@PathVariable UUID bemId) {
        return ResponseEntity.ok(vistoriaService.listarPorBem(bemId));
    }

    @GetMapping
    public ResponseEntity<List<VistoriaDTOs.Response>> listarTodas() {
        return ResponseEntity.ok(vistoriaService.listarTodas());
    }

    @PostMapping("/{id}/laudo")
    public ResponseEntity<VistoriaDTOs.Response> registrarLaudo(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        Map<String, Object> patologias = extrairMapaPatologias(payload.get("patologias"));
        return ResponseEntity.ok(vistoriaService.registrarLaudo(
                id,
                patologias,
                (String) payload.get("resumo"),
                (String) payload.get("recomendacao"),
                parseDateTime(payload.get("realizadaEm")),
                (String) payload.get("situacaoConservacao"),
                (String) payload.get("nivelRisco"),
                (String) payload.get("origemSincronizacao"),
                usuarioExecutorId));
    }

    @PutMapping("/{id}/revisao-qa")
    public ResponseEntity<VistoriaDTOs.Response> revisarLaudoAdmin(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID adminId = parseUuidSilencioso(usuarioPrincipal);
        Map<String, Object> patologias = extrairMapaPatologias(payload.get("patologias"));
        UUID novoResponsavelId = payload.get("responsavelId") != null
                ? parseUuidSilencioso(String.valueOf(payload.get("responsavelId")))
                : null;
        boolean consolidarHomologacao = Boolean.TRUE.equals(payload.get("consolidarHomologacao"));
        return ResponseEntity.ok(vistoriaService.revisarLaudoAdmin(
                id,
                adminId,
                patologias,
                (String) payload.get("resumo"),
                (String) payload.get("recomendacao"),
                (String) payload.get("situacaoConservacao"),
                (String) payload.get("nivelRisco"),
                novoResponsavelId,
                (String) payload.get("novoStatus"),
                consolidarHomologacao));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluirVistoriaAuditada(
            @PathVariable UUID id,
            @RequestParam(value = "motivo", required = false) String motivoParam,
            @RequestParam(value = "justificativa", required = false) String justificativaParam,
            @RequestBody(required = false) Map<String, Object> body,
            @AuthenticationPrincipal String usuarioPrincipal,
            HttpServletRequest httpRequest) {
        UUID adminId = parseUuidSilencioso(usuarioPrincipal);
        String motivo = motivoParam != null
                ? motivoParam
                : (body != null && body.get("motivo") != null ? String.valueOf(body.get("motivo")) : "DESCARTE_ADMIN");
        String justificativa = justificativaParam != null
                ? justificativaParam
                : (body != null && body.get("justificativa") != null ? String.valueOf(body.get("justificativa")) : "");
        String ipOrigem = httpRequest != null
                ? (httpRequest.getHeader("X-Forwarded-For") != null
                        ? httpRequest.getHeader("X-Forwarded-For")
                        : httpRequest.getRemoteAddr())
                : "127.0.0.1";
        vistoriaService.excluirComAuditoria(id, adminId, motivo, justificativa, ipOrigem);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> extrairMapaPatologias(Object patologiasPayload) {
        if (patologiasPayload != null && !(patologiasPayload instanceof Map<?, ?>)) {
            throw new RegraNegocioRunTime("O campo patologias deve ser um objeto JSON.");
        }
        Map<String, Object> patologias = null;
        if (patologiasPayload instanceof Map<?, ?> patologiasMap) {
            patologias = new LinkedHashMap<>();
            for (Map.Entry<?, ?> entry : patologiasMap.entrySet()) {
                if (!(entry.getKey() instanceof String key)) {
                    throw new RegraNegocioRunTime("As chaves de patologias devem ser textos.");
                }
                patologias.put(key, entry.getValue());
            }
        }
        return patologias;
    }

    private UUID parseUuidSilencioso(String valor) {
        if (valor == null || valor.isBlank()) return null;
        try {
            return UUID.fromString(valor.trim());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private OffsetDateTime parseDateTime(Object value) {
        return value == null ? null : OffsetDateTime.parse(value.toString());
    }

    @PostMapping("/{id}/homologar")
    public ResponseEntity<VistoriaDTOs.Response> homologar(
            @PathVariable UUID id,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioId;
        try {
            usuarioId = UUID.fromString(usuarioPrincipal);
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new RegraNegocioRunTime("Usuário autenticado inválido.");
        }
        return ResponseEntity.ok(vistoriaService.homologar(id, usuarioId));
    }
}
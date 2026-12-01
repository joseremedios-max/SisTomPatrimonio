package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.SalvaguardaDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.SalvaguardaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping({"/api/salvaguardas", "/api/v1/salvaguardas"})
public class SalvaguardaController {

    private final SalvaguardaService service;

    public SalvaguardaController(SalvaguardaService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<SalvaguardaDTO> criar(
            @RequestBody @Valid SalvaguardaDTO dto,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto, usuarioExecutorId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SalvaguardaDTO> editarPlano(
            @PathVariable UUID id,
            @RequestBody SalvaguardaDTO dto,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        return ResponseEntity.ok(service.editarPlano(id, dto, usuarioExecutorId));
    }

    @PostMapping("/{id}/solicitar-remocao")
    public ResponseEntity<SalvaguardaDTO> solicitarRemocaoAdmin(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        String motivo = body != null && body.get("motivo") != null ? String.valueOf(body.get("motivo")) : "";
        return ResponseEntity.ok(service.solicitarRemocaoAdmin(id, usuarioExecutorId, motivo));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluirAdministrativamente(
            @PathVariable UUID id,
            @RequestParam(value = "motivo", required = false) String motivoParam,
            @RequestParam(value = "justificativa", required = false) String justificativaParam,
            @RequestBody(required = false) Map<String, Object> body,
            @AuthenticationPrincipal String usuarioPrincipal,
            HttpServletRequest httpRequest) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        String motivo = motivoParam != null
                ? motivoParam
                : (body != null && body.get("motivo") != null ? String.valueOf(body.get("motivo")) : "EXCLUSAO_ADMINISTRATIVA_ADMIN");
        String justificativa = justificativaParam != null
                ? justificativaParam
                : (body != null && body.get("justificativa") != null ? String.valueOf(body.get("justificativa")) : "");
        String ipOrigem = httpRequest != null
                ? (httpRequest.getHeader("X-Forwarded-For") != null
                        ? httpRequest.getHeader("X-Forwarded-For")
                        : httpRequest.getRemoteAddr())
                : "127.0.0.1";
        service.excluirAdministrativamente(id, usuarioExecutorId, motivo, justificativa, ipOrigem);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bem/{bemId}")
    public ResponseEntity<List<SalvaguardaDTO>> listarPorBem(@PathVariable UUID bemId) {
        return ResponseEntity.ok(service.listarPorBem(bemId));
    }

    private UUID parseUuidSilencioso(String valor) {
        if (valor == null || valor.isBlank()) return null;
        try {
            return UUID.fromString(valor.trim());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
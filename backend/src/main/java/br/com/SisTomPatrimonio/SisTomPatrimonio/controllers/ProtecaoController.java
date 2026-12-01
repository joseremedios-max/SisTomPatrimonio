package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProtecaoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.ProtecaoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/protecoes")
@RequiredArgsConstructor
public class ProtecaoController {

    private final ProtecaoService protecaoService;

    @PostMapping
    public ResponseEntity<ProtecaoDTOs.Response> criar(
            @Valid @RequestBody ProtecaoDTOs.Request request,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        ProtecaoDTOs.Response response = protecaoService.criar(request, usuarioExecutorId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProtecaoDTOs.Response> editarProcesso(
            @PathVariable UUID id,
            @RequestBody ProtecaoDTOs.Request request,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        return ResponseEntity.ok(protecaoService.editarProcesso(id, request, usuarioExecutorId));
    }

    @PostMapping("/{id}/homologar")
    public ResponseEntity<ProtecaoDTOs.Response> homologar(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal String usuarioPrincipal) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        String livroTombo = body.get("livroTombo") != null ? String.valueOf(body.get("livroTombo")) : null;
        String numeroInscricao = body.get("numeroInscricao") != null ? String.valueOf(body.get("numeroInscricao")) : null;
        String folha = body.get("folha") != null ? String.valueOf(body.get("folha")) : null;
        String atoNormativo = body.get("atoNormativo") != null ? String.valueOf(body.get("atoNormativo")) : null;
        return ResponseEntity.ok(protecaoService.homologar(
                id,
                livroTombo,
                numeroInscricao,
                folha,
                atoNormativo,
                usuarioExecutorId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluirProcessoAuditado(
            @PathVariable UUID id,
            @RequestParam(value = "motivo", required = false) String motivoParam,
            @RequestParam(value = "justificativa", required = false) String justificativaParam,
            @RequestBody(required = false) Map<String, Object> body,
            @AuthenticationPrincipal String usuarioPrincipal,
            HttpServletRequest httpRequest) {
        UUID usuarioExecutorId = parseUuidSilencioso(usuarioPrincipal);
        String motivo = motivoParam != null
                ? motivoParam
                : (body != null && body.get("motivo") != null ? String.valueOf(body.get("motivo")) : "REMOCAO_ADMINISTRATIVA");
        String justificativa = justificativaParam != null
                ? justificativaParam
                : (body != null && body.get("justificativa") != null ? String.valueOf(body.get("justificativa")) : "");
        String ipOrigem = httpRequest != null
                ? (httpRequest.getHeader("X-Forwarded-For") != null
                        ? httpRequest.getHeader("X-Forwarded-For")
                        : httpRequest.getRemoteAddr())
                : "127.0.0.1";
        protecaoService.excluirComAuditoria(id, usuarioExecutorId, motivo, justificativa, ipOrigem);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bem/{bemId}")
    public ResponseEntity<List<ProtecaoDTOs.Response>> listarPorBem(@PathVariable UUID bemId) {
        return ResponseEntity.ok(protecaoService.listarPorBem(bemId));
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
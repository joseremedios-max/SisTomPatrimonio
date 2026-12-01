package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;


import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalResponseDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.BemCulturalService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/bens-culturais")
@RequiredArgsConstructor
public class BemCulturalController {

    private final BemCulturalService bemCulturalService;

    private UUID resolverUsuarioId(UUID headerUsuarioId, String usuarioPrincipal) {
        if (headerUsuarioId != null) {
            return headerUsuarioId;
        }
        if (usuarioPrincipal != null && !usuarioPrincipal.isBlank()) {
            try {
                return UUID.fromString(usuarioPrincipal.trim());
            } catch (IllegalArgumentException ignored) {
                return null;
            }
        }
        return null;
    }

    @PostMapping
    public ResponseEntity<BemCulturalResponseDTO> cadastrar(
            @Valid @RequestBody BemCulturalRequestDTO dto,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        BemCulturalResponseDTO response = bemCulturalService.cadastrarBem(dto, usuarioId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/sincronizar-etapa")
    public ResponseEntity<BemCulturalResponseDTO> sincronizarEtapaWizard(
            @RequestParam(value = "id", required = false) UUID idExistente,
            @RequestParam(value = "etapa", defaultValue = "1") int etapaAtual,
            @Valid @RequestBody BemCulturalRequestDTO dto,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        return ResponseEntity.ok(
                bemCulturalService.sincronizarEtapaWizard(idExistente, dto, etapaAtual, usuarioId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BemCulturalResponseDTO> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody BemCulturalRequestDTO dto,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        return ResponseEntity.ok(bemCulturalService.atualizarBem(id, dto, usuarioId));
    }

    @GetMapping("/{id}/dependencias-exclusao")
    public ResponseEntity<Map<String, Object>> verificarDependenciasExclusao(@PathVariable UUID id) {
        return ResponseEntity.ok(bemCulturalService.verificarDependenciasExclusao(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BemCulturalResponseDTO> excluirSoftDelete(
            @PathVariable UUID id,
            @RequestParam(value = "justificativa", required = false) String justificativaParam,
            @RequestBody(required = false) Map<String, Object> body,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal,
            HttpServletRequest httpRequest) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        String justificativa = justificativaParam != null
                ? justificativaParam
                : (body != null && body.get("justificativa") != null
                        ? String.valueOf(body.get("justificativa"))
                        : "Exclusão administrativa supervisionada pelo ADMIN.");
        String ipOrigem = httpRequest != null
                ? (httpRequest.getHeader("X-Forwarded-For") != null
                        ? httpRequest.getHeader("X-Forwarded-For")
                        : httpRequest.getRemoteAddr())
                : "127.0.0.1";
        return ResponseEntity.ok(bemCulturalService.excluirSoftDelete(id, usuarioId, justificativa, ipOrigem));
    }

    @GetMapping
    public ResponseEntity<Page<BemCulturalResponseDTO>> listar(
            @RequestParam(value = "incluirExcluidos", defaultValue = "false") boolean incluirExcluidos,
            Pageable pageable) {
        return ResponseEntity.ok(bemCulturalService.listar(incluirExcluidos, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BemCulturalResponseDTO> buscar(@PathVariable UUID id) {
        return ResponseEntity.ok(bemCulturalService.buscar(id));
    }

    @GetMapping("/proximidade")
    public ResponseEntity<Page<BemCulturalResponseDTO>> buscarPorProximidade(
            @RequestParam("latitude") double latitude,
            @RequestParam("longitude") double longitude,
            @RequestParam(value = "raioMetros", defaultValue = "1000") double raioMetros,
            Pageable pageable) {

        Page<BemCulturalResponseDTO> result = bemCulturalService.buscarPorProximidade(latitude, longitude, raioMetros, pageable);
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/{id}/assumir-rascunho")
    public ResponseEntity<BemCulturalResponseDTO> assumirRascunho(
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, Object> payload,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        String motivo = payload != null && payload.get("motivo") != null
                ? String.valueOf(payload.get("motivo"))
                : null;
        return ResponseEntity.ok(bemCulturalService.assumirRascunho(id, usuarioId, motivo));
    }

    @PatchMapping("/{id}/publicar")
    public ResponseEntity<BemCulturalResponseDTO> publicar(
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, Object> payload,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        boolean contornarSegregacao = payload != null && Boolean.TRUE.equals(payload.get("contornarSegregacao"));
        String justificativa = payload != null && payload.get("justificativa") != null
                ? String.valueOf(payload.get("justificativa"))
                : null;
        return ResponseEntity.ok(bemCulturalService.publicar(id, usuarioId, contornarSegregacao, justificativa));
    }

    @PatchMapping("/{id}/arquivar")
    public ResponseEntity<BemCulturalResponseDTO> arquivar(
            @PathVariable UUID id,
            @RequestHeader(value = "X-Usuario-Id", required = false) UUID headerUsuarioId,
            @AuthenticationPrincipal String usuarioPrincipal) {

        UUID usuarioId = resolverUsuarioId(headerUsuarioId, usuarioPrincipal);
        return ResponseEntity.ok(bemCulturalService.arquivar(id, usuarioId));
    }
}
package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.AuditoriaDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.AuditoriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Controlador estritamente Append-Only (somente leitura via HTTP GET).
 * Nenhum perfil possui endpoints de edição ou exclusão na Trilha de Auditoria.
 */
@RestController
@RequestMapping("/api/v1/auditorias")
@RequiredArgsConstructor
public class AuditoriaController {

    private final AuditoriaService auditoriaService;

    @GetMapping
    public ResponseEntity<Page<AuditoriaDTO>> listar(Pageable pageable) {
        return ResponseEntity.ok(auditoriaService.listar(pageable));
    }

    @GetMapping("/investigar")
    public ResponseEntity<List<AuditoriaDTO>> investigar(
            @RequestParam(required = false) String ator,
            @RequestParam(required = false) String entidade,
            @RequestParam(required = false) String entidadeId,
            @RequestParam(required = false) String metodoHttp,
            @RequestParam(required = false) String ip,
            @RequestParam(required = false) String correlationId,
            @RequestParam(required = false) String termo) {
        return ResponseEntity.ok(
                auditoriaService.investigarForense(ator, entidade, entidadeId, metodoHttp, ip, correlationId, termo));
    }

    @GetMapping("/correlacao/{correlationId}")
    public ResponseEntity<List<AuditoriaDTO>> buscarPorCorrelacao(@PathVariable UUID correlationId) {
        return ResponseEntity.ok(auditoriaService.buscarPorCorrelacao(correlationId));
    }

    @GetMapping("/entidade/{entidade}/{entidadeId}")
    public ResponseEntity<Page<AuditoriaDTO>> buscarPorEntidade(
            @PathVariable String entidade,
            @PathVariable UUID entidadeId,
            Pageable pageable) {
        return ResponseEntity.ok(auditoriaService.buscarPorEntidade(entidade, entidadeId, pageable));
    }
}

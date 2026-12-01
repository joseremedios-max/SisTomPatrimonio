package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.MovimentacaoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoBemDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ProcessoJudicialDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.ProcessoJudicialService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping({"/api/processos-judiciais", "/api/v1/processos-judiciais"})
public class ProcessoJudicialController {

    private final ProcessoJudicialService service;

    public ProcessoJudicialController(ProcessoJudicialService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProcessoJudicialDTO> criar(@RequestBody @Valid ProcessoJudicialDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto));
    }

    @PutMapping("/{processoId}")
    public ResponseEntity<ProcessoJudicialDTO> atualizar(
            @PathVariable UUID processoId,
            @RequestBody @Valid ProcessoJudicialDTO dto,
            @RequestParam(required = false) String justificativa) {
        return ResponseEntity.ok(service.atualizar(processoId, dto, justificativa));
    }

    @PatchMapping("/{processoId}/segredo-justica")
    public ResponseEntity<ProcessoJudicialDTO> alternarSegredoJustica(
            @PathVariable UUID processoId,
            @RequestBody Map<String, Object> payload) {
        boolean segredo = Boolean.parseBoolean(String.valueOf(payload.getOrDefault("segredoJustica", false)));
        String justificativa = payload.get("justificativa") != null ? String.valueOf(payload.get("justificativa")) : null;
        return ResponseEntity.ok(service.alternarSegredoJustica(processoId, segredo, justificativa));
    }

    @PostMapping("/{processoId}/solicitar-exclusao")
    public ResponseEntity<ProcessoJudicialDTO> solicitarExclusaoAdmin(
            @PathVariable UUID processoId,
            @RequestBody Map<String, String> payload) {
        String motivo = payload != null ? payload.get("motivo") : null;
        return ResponseEntity.ok(service.solicitarExclusaoAdmin(processoId, motivo));
    }

    @DeleteMapping("/{processoId}")
    public ResponseEntity<Void> removerProcesso(
            @PathVariable UUID processoId,
            @RequestParam(required = false) String justificativa,
            HttpServletRequest request) {
        String ipOrigem = request != null ? request.getRemoteAddr() : "0.0.0.0";
        service.removerProcesso(processoId, justificativa, ipOrigem);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<ProcessoJudicialDTO>> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @PostMapping("/{processoId}/bens")
    public ResponseEntity<Void> vincularBem(@PathVariable UUID processoId,
                                            @RequestBody @Valid ProcessoBemDTO dto) {
        service.vincularBem(processoId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/{processoId}/bens")
    public ResponseEntity<List<ProcessoBemDTO>> listarBens(@PathVariable UUID processoId) {
        return ResponseEntity.ok(service.listarBens(processoId));
    }

    @GetMapping("/{processoId}/movimentacoes")
    public ResponseEntity<List<MovimentacaoJudicialDTO>> listarMovimentacoes(@PathVariable UUID processoId) {
        return ResponseEntity.ok(service.listarMovimentacoes(processoId));
    }

    @PostMapping("/{processoId}/movimentacoes")
    public ResponseEntity<MovimentacaoJudicialDTO> criarMovimentacao(
            @PathVariable UUID processoId,
            @RequestBody @Valid MovimentacaoJudicialDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.registrarMovimentacao(processoId, dto));
    }

    @DeleteMapping("/{processoId}/bens/{bemId}")
    public ResponseEntity<Void> desvincularBem(@PathVariable UUID processoId,
                                                @PathVariable UUID bemId) {
        service.desvincularBem(processoId, bemId);
        return ResponseEntity.noContent().build();
    }
}

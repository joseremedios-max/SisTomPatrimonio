package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioResumoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.RelatorioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/relatorios")
@RequiredArgsConstructor
public class RelatorioController {

    private final RelatorioService relatorioService;

    @GetMapping("/resumo")
    public RelatorioResumoDTO resumo() {
        return relatorioService.obterResumoPorPerfil();
    }

    @GetMapping("/templates")
    public ResponseEntity<List<RelatorioDTOs.TemplateRelatorioDTO>> listarTemplates() {
        return ResponseEntity.ok(relatorioService.listarTemplates());
    }

    @PostMapping("/templates")
    public ResponseEntity<RelatorioDTOs.TemplateRelatorioDTO> criarTemplate(
            @Valid @RequestBody RelatorioDTOs.TemplateRelatorioDTO dto,
            HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.status(HttpStatus.CREATED).body(relatorioService.criarTemplateAdmin(dto, ip));
    }

    @PutMapping("/templates/{id}")
    public ResponseEntity<RelatorioDTOs.TemplateRelatorioDTO> editarTemplate(
            @PathVariable String id,
            @RequestBody RelatorioDTOs.TemplateRelatorioDTO dto,
            HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(relatorioService.editarTemplateAdmin(id, dto, ip));
    }

    @DeleteMapping("/templates/{id}")
    public ResponseEntity<Void> removerTemplate(
            @PathVariable String id,
            HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        relatorioService.removerTemplateAdmin(id, ip);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/consultar")
    public ResponseEntity<RelatorioDTOs.ResultadoRelatorioDTO> consultar(
            @Valid @RequestBody RelatorioDTOs.ConsultaRelatorioRequest req,
            HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(relatorioService.executarConsultaDinamica(req, ip));
    }

    @GetMapping("/exportar/tce")
    public ResponseEntity<byte[]> exportarCsvTce(HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        byte[] csvBytes = ("\uFEFF" + relatorioService.exportarCsvTceAdmin(ip)).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"sipma-prestacao-contas-tce.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(csvBytes);
    }

    @GetMapping("/exportar/transparencia")
    public ResponseEntity<byte[]> exportarCsvTransparencia(HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        byte[] csvBytes = ("\uFEFF" + relatorioService.exportarCsvTransparenciaSanitizadoAdmin(ip)).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"sipma-portal-transparencia-dados-abertos.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(csvBytes);
    }
}

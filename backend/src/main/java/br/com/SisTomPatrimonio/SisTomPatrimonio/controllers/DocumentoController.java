package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Documento;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.DocumentoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documentos")
@RequiredArgsConstructor
public class DocumentoController {

    private final DocumentoService documentoService;

    @PostMapping
    public ResponseEntity<DocumentoDTOs.Response> cadastrar(@Valid @RequestBody DocumentoDTOs.Request request) {
        DocumentoDTOs.Response response = documentoService.cadastrar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("titulo") String titulo,
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String classificacao,
            @RequestParam(required = false) UUID bemId,
            @RequestParam(required = false) UUID vistoriaId,
            @RequestParam(required = false) String sha256,
            @RequestParam(required = false) String autoriaExterna,
            @RequestParam(required = false) String descricao,
            @RequestParam(required = false) String processoJudicialNumero,
            @RequestParam(required = false, defaultValue = "false") boolean rascunhoPeticao) throws java.io.IOException {

        if (categoria != null || classificacao != null || bemId != null || vistoriaId != null
                || sha256 != null || autoriaExterna != null || processoJudicialNumero != null || rascunhoPeticao) {
            DocumentoDTOs.Response response = documentoService.armazenarEDocumentarCompleto(
                    bemId, vistoriaId, titulo, categoria, classificacao,
                    file.getOriginalFilename(), file.getContentType(), file.getBytes(),
                    sha256, autoriaExterna, descricao, processoJudicialNumero, rascunhoPeticao);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(documentoService.salvarDocumento(file, titulo));
    }

    @GetMapping
    public ResponseEntity<List<DocumentoDTOs.Response>> listarTodos() {
        return ResponseEntity.ok(documentoService.listarTodos());
    }

    @GetMapping("/quarentena-clamav")
    public ResponseEntity<List<DocumentoDTOs.Response>> listarQuarentenaClamAv() {
        return ResponseEntity.ok(documentoService.listarQuarentenaClamAv());
    }

    @GetMapping("/bem/{bemId}")
    public ResponseEntity<List<DocumentoDTOs.Response>> listarPorBem(@PathVariable UUID bemId) {
        return ResponseEntity.ok(documentoService.listarPorBem(bemId));
    }

    @GetMapping("/publicos/bem/{bemId}")
    public ResponseEntity<List<DocumentoPublicoDTO>> listarPublicosPorBem(@PathVariable UUID bemId) {
        return ResponseEntity.ok(documentoService.listarPublicosPorBem(bemId));
    }

    @PutMapping("/{documentoId}")
    public ResponseEntity<DocumentoDTOs.Response> atualizarMetadados(
            @PathVariable UUID documentoId,
            @RequestBody DocumentoDTOs.AtualizacaoMetadadosRequest request) {
        return ResponseEntity.ok(documentoService.atualizarMetadados(documentoId, request));
    }

    @PatchMapping("/{documentoId}/sobrepor-clamav")
    public ResponseEntity<DocumentoDTOs.Response> sobreporQuarentenaClamAv(
            @PathVariable UUID documentoId,
            @RequestBody Map<String, String> payload,
            HttpServletRequest request) {
        String justificativa = payload != null ? payload.get("justificativa") : null;
        String ipOrigem = request != null ? request.getRemoteAddr() : "0.0.0.0";
        return ResponseEntity.ok(documentoService.sobreporQuarentenaClamAv(documentoId, justificativa, ipOrigem));
    }

    @PostMapping("/{documentoId}/solicitar-remocao")
    public ResponseEntity<DocumentoDTOs.Response> solicitarRemocaoAdmin(
            @PathVariable UUID documentoId,
            @RequestBody Map<String, String> payload) {
        String motivo = payload != null ? payload.get("motivo") : null;
        return ResponseEntity.ok(documentoService.solicitarRemocaoAdmin(documentoId, motivo));
    }

    @DeleteMapping("/{documentoId}")
    public ResponseEntity<Void> removerDocumento(
            @PathVariable UUID documentoId,
            @RequestParam(required = false) String justificativa,
            HttpServletRequest request) {
        String ipOrigem = request != null ? request.getRemoteAddr() : "0.0.0.0";
        documentoService.removerDocumento(documentoId, justificativa, ipOrigem);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/publicos/{documentoId}/download")
    public ResponseEntity<ByteArrayResource> downloadPublico(@PathVariable UUID documentoId) {
        Documento documento = documentoService.buscarDocumentoPublico(documentoId);
        return construirRespostaDownload(documento, documentoService.baixarArquivoPublico(documentoId));
    }

    @GetMapping("/{documentoId}/download")
    public ResponseEntity<ByteArrayResource> download(@PathVariable UUID documentoId) {
        Documento documento = documentoService.buscarDocumento(documentoId);
        return construirRespostaDownload(documento, documentoService.baixarArquivo(documentoId));
    }

    private ResponseEntity<ByteArrayResource> construirRespostaDownload(Documento documento, byte[] bytes) {
        MediaType mediaType;
        try {
            mediaType = documento.getMimeType() == null
                    ? MediaType.APPLICATION_OCTET_STREAM
                    : MediaType.parseMediaType(documento.getMimeType());
        } catch (org.springframework.http.InvalidMediaTypeException ex) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .contentLength(documento.getTamanhoBytes() == null ? 0 : documento.getTamanhoBytes())
                .header("Content-Disposition", "attachment; filename=\"" +
                        documento.getNomeArquivo().replace("\"", "") + "\"")
                .body(new ByteArrayResource(bytes));
    }
}

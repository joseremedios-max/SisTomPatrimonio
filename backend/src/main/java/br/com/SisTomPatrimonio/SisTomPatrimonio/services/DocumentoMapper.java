package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Documento;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

final class DocumentoMapper {

    private DocumentoMapper() {
    }

    static Documento paraEntidadeCadastro(
            DocumentoDTOs.Request request,
            BemCultural bem,
            Vistoria vistoria) {
        return Documento.builder()
                .titulo(request.getTitulo())
                .categoria(request.getCategoria())
                .classificacao(DocumentoSecurityHelper.normalizarClassificacao(request.getClassificacao()))
                .statusValidacao("PENDENTE")
                .bem(bem)
                .vistoria(vistoria)
                .nomeArquivo(request.getNomeArquivo())
                .mimeType(request.getMimeType())
                .tamanhoBytes(request.getTamanhoBytes())
                .storageKey(request.getStorageKey())
                .sha256(request.getSha256())
                .dataDocumento(request.getDataDocumento())
                .autoriaExterna(request.getAutoriaExterna())
                .descricao(request.getDescricao())
                .metadados(request.getMetadados() != null ? new HashMap<>(request.getMetadados()) : new HashMap<>())
                .publicacaoAutorizada(false)
                .versao(1)
                .build();
    }

    static Documento paraEntidadeUploadSimples(
            MultipartFile arquivo,
            String titulo,
            String storageKey,
            String sha256,
            long tamanhoBytes) {
        return Documento.builder()
                .titulo(titulo)
                .nomeArquivo(arquivo.getOriginalFilename())
                .mimeType(arquivo.getContentType())
                .tamanhoBytes(tamanhoBytes)
                .storageKey(storageKey)
                .sha256(sha256)
                .statusValidacao("VALIDADO")
                .publicacaoAutorizada(false)
                .versao(1)
                .dataDocumento(LocalDate.now())
                .build();
    }

    static Documento paraEntidadeArmazenamentoCompleto(
            BemCultural bem,
            Vistoria vistoria,
            String titulo,
            String categoria,
            String classificacaoEfetiva,
            String nomeArquivoOriginal,
            String mimeType,
            long tamanhoBytes,
            String storageKey,
            String sha256,
            String autoriaExterna,
            String descricao,
            String processoJudicialNumero,
            boolean rascunhoPeticao) {
        Map<String, Object> metadados = new HashMap<>();
        metadados.put("perfilUpload", DocumentoSecurityHelper.obterPerfilAtual());
        metadados.put("uploadPorEmail", DocumentoSecurityHelper.obterEmailAtual());
        metadados.put("segredoJustica", "SIGILOSA".equals(classificacaoEfetiva));
        if (processoJudicialNumero != null && !processoJudicialNumero.isBlank()) {
            metadados.put("processoJudicialNumero", processoJudicialNumero.trim());
        }
        if (rascunhoPeticao) {
            metadados.put("rascunhoPeticao", true);
        }

        return Documento.builder()
                .titulo(titulo)
                .categoria(categoria)
                .classificacao(classificacaoEfetiva)
                .statusValidacao("VALIDADO")
                .bem(bem)
                .vistoria(vistoria)
                .nomeArquivo(nomeArquivoOriginal)
                .mimeType(mimeType)
                .tamanhoBytes(tamanhoBytes)
                .storageKey(storageKey)
                .sha256(sha256)
                .autoriaExterna(autoriaExterna)
                .descricao(descricao)
                .metadados(metadados)
                .dataDocumento(LocalDate.now())
                .publicacaoAutorizada("PUBLICA".equals(classificacaoEfetiva))
                .versao(1)
                .build();
    }

    static DocumentoDTOs.Response converterParaResponse(Documento doc, ProtecaoRepository protecaoRepository) {
        Map<String, Object> meta = doc.getMetadados();
        boolean solicitacaoRemocao = meta != null && Boolean.TRUE.equals(meta.get("solicitacaoRemocaoAdmin"));
        return DocumentoDTOs.Response.builder()
                .id(doc.getId())
                .codigo(doc.getCodigo())
                .titulo(doc.getTitulo())
                .categoria(doc.getCategoria())
                .classificacao(doc.getClassificacao())
                .statusValidacao(doc.getStatusValidacao())
                .bemId(doc.getBem() != null ? doc.getBem().getId() : null)
                .bemNome(doc.getBem() != null ? doc.getBem().getNome() : null)
                .vistoriaId(doc.getVistoria() != null ? doc.getVistoria().getId() : null)
                .protecaoId(doc.getProtecao() != null ? doc.getProtecao().getId() : null)
                .nomeArquivo(doc.getNomeArquivo())
                .mimeType(doc.getMimeType())
                .tamanhoBytes(doc.getTamanhoBytes())
                .storageKey(doc.getStorageKey())
                .sha256(doc.getSha256())
                .versao(doc.getVersao())
                .autoriaExterna(doc.getAutoriaExterna())
                .dataDocumento(doc.getDataDocumento())
                .descricao(doc.getDescricao())
                .metadados(meta)
                .publicacaoAutorizada(doc.getPublicacaoAutorizada())
                .segredoJustica(DocumentoSecurityHelper.isDocumentoSigiloso(doc))
                .emQuarentenaClamAv("REJEITADO".equalsIgnoreCase(doc.getStatusValidacao()))
                .excluidoLogicamente(DocumentoSecurityHelper.isExcluidoLogicamente(doc))
                .solicitacaoRemocaoAdmin(solicitacaoRemocao)
                .bemHomologado(DocumentoSecurityHelper.isBemHomologado(doc, protecaoRepository))
                .vinculadoProcessoEmAndamento(DocumentoSecurityHelper.isVinculadoProcessoEmAndamento(doc))
                .rascunhoPeticao(DocumentoSecurityHelper.isRascunhoPeticao(doc))
                .criadoEm(doc.getCriadoEm())
                .build();
    }

    static DocumentoPublicoDTO converterParaPublicoDTO(Documento documento) {
        return DocumentoPublicoDTO.builder()
                .id(documento.getId())
                .codigo(documento.getCodigo())
                .titulo(documento.getTitulo())
                .categoria(documento.getCategoria())
                .nomeArquivo(documento.getNomeArquivo())
                .mimeType(documento.getMimeType())
                .tamanhoBytes(documento.getTamanhoBytes())
                .dataDocumento(documento.getDataDocumento())
                .descricao(documento.getDescricao())
                .build();
    }
}

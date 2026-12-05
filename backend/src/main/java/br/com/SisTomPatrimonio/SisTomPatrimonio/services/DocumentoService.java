package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Documento;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.storage.StorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DocumentoService {

    private final DocumentoRepository documentoRepository;
    private final BemCulturalRepository bemCulturalRepository;
    private final StorageService storageService;
    private final AntivirusScannerService antivirusScannerService;

    private ProtecaoRepository protecaoRepository;
    private VistoriaRepository vistoriaRepository;
    private ApplicationEventPublisher eventPublisher;

    public DocumentoService(
            DocumentoRepository documentoRepository,
            BemCulturalRepository bemCulturalRepository,
            StorageService storageService) {
        this(documentoRepository, bemCulturalRepository, storageService, null);
    }

    @Autowired
    public DocumentoService(
            DocumentoRepository documentoRepository,
            BemCulturalRepository bemCulturalRepository,
            StorageService storageService,
            AntivirusScannerService antivirusScannerService) {
        this.documentoRepository = documentoRepository;
        this.bemCulturalRepository = bemCulturalRepository;
        this.storageService = storageService;
        this.antivirusScannerService = antivirusScannerService;
    }

    @Autowired(required = false)
    public void setProtecaoRepository(ProtecaoRepository protecaoRepository) {
        this.protecaoRepository = protecaoRepository;
    }

    @Autowired(required = false)
    public void setVistoriaRepository(VistoriaRepository vistoriaRepository) {
        this.vistoriaRepository = vistoriaRepository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public DocumentoDTOs.Response cadastrar(DocumentoDTOs.Request request) {
        DocumentoSecurityHelper.validarPermissaoUpload(
                request.getVistoriaId(),
                request.getTamanhoBytes() != null ? request.getTamanhoBytes() : 0L);

        BemCultural bem = buscarBem(request.getBemId());
        Vistoria vistoria = buscarVistoria(request.getVistoriaId());

        Documento documento = DocumentoMapper.paraEntidadeCadastro(request, bem, vistoria);
        Documento salvo = documentoRepository.save(documento);
        return DocumentoMapper.converterParaResponse(salvo, protecaoRepository);
    }

    @Transactional
    public Documento salvarDocumento(MultipartFile arquivo, String titulo) {
        try {
            byte[] conteudo = arquivo.getBytes();
            DocumentoSecurityHelper.validarPermissaoUpload(null, conteudo.length);

            String storageKey = storageService.armazenar(
                    arquivo.getOriginalFilename(), conteudo, arquivo.getContentType());
            String sha256 = storageService.calcularSha256(conteudo);
            Documento documento = DocumentoMapper.paraEntidadeUploadSimples(
                    arquivo, titulo, storageKey, sha256, conteudo.length);

            Documento salvo = documentoRepository.save(documento);
            if (antivirusScannerService != null && salvo != null) {
                antivirusScannerService.escanearDocumentoAssincrono(salvo.getId(), conteudo);
            }
            return salvo;
        } catch (AccessDeniedException | RegraNegocioRunTime ex) {
            throw ex;
        } catch (Exception ex) {
            throw new RegraNegocioRunTime("Não foi possível processar o documento.");
        }
    }

    @Transactional
    public DocumentoDTOs.Response armazenarEDocumentar(UUID bemId, String titulo, String categoria,
                                                       String classificacao, String nomeArquivoOriginal,
                                                       String mimeType, byte[] conteudo) {
        return armazenarEDocumentar(bemId, titulo, categoria, classificacao,
                nomeArquivoOriginal, mimeType, conteudo, null);
    }

    @Transactional
    public DocumentoDTOs.Response armazenarEDocumentar(UUID bemId, String titulo, String categoria,
                                                       String classificacao, String nomeArquivoOriginal,
                                                       String mimeType, byte[] conteudo,
                                                       String sha256Informado) {
        return armazenarEDocumentarCompleto(
                bemId, null, titulo, categoria, classificacao, nomeArquivoOriginal,
                mimeType, conteudo, sha256Informado, null, null, null, false);
    }

    @Transactional
    public DocumentoDTOs.Response armazenarEDocumentarCompleto(
            UUID bemId,
            UUID vistoriaId,
            String titulo,
            String categoria,
            String classificacao,
            String nomeArquivoOriginal,
            String mimeType,
            byte[] conteudo,
            String sha256Informado,
            String autoriaExterna,
            String descricao,
            String processoJudicialNumero,
            boolean rascunhoPeticao) {

        DocumentoSecurityHelper.validarPermissaoUpload(vistoriaId, conteudo != null ? conteudo.length : 0L);

        BemCultural bem = buscarBem(bemId);
        Vistoria vistoria = buscarVistoria(vistoriaId);

        String storageKey = storageService.armazenar(nomeArquivoOriginal, conteudo, mimeType);
        String sha256 = storageService.calcularSha256(conteudo);
        if (sha256Informado != null && !sha256Informado.isBlank() && !sha256.equalsIgnoreCase(sha256Informado.trim())) {
            throw new RegraNegocioRunTime("O checksum SHA-256 do arquivo não confere.");
        }

        String classificacaoEfetiva = DocumentoSecurityHelper.normalizarClassificacao(classificacao);
        if (("SIGILOSA".equals(classificacaoEfetiva) || "RESTRITA".equals(classificacaoEfetiva))
                && !DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            throw new AccessDeniedException(
                    "Somente os perfis JURIDICO ou ADMIN podem classificar documentos como Segredo de Justiça ou Acesso Restrito.");
        }

        Documento documento = DocumentoMapper.paraEntidadeArmazenamentoCompleto(
                bem, vistoria, titulo, categoria, classificacaoEfetiva, nomeArquivoOriginal,
                mimeType, conteudo.length, storageKey, sha256, autoriaExterna, descricao,
                processoJudicialNumero, rascunhoPeticao);

        Documento salvo = documentoRepository.save(documento);
        if (antivirusScannerService != null && salvo != null) {
            antivirusScannerService.escanearDocumentoAssincrono(salvo.getId(), conteudo);
        }

        DocumentoLifecycleHelper.publicarAuditoria(
                eventPublisher,
                "UPLOAD_DOCUMENTO_SHA256",
                salvo.getId(),
                Map.of(
                        "titulo", String.valueOf(salvo.getTitulo()),
                        "nomeArquivo", String.valueOf(salvo.getNomeArquivo()),
                        "sha256", String.valueOf(salvo.getSha256()),
                        "classificacao", String.valueOf(salvo.getClassificacao()),
                        "perfilExecutor", DocumentoSecurityHelper.obterPerfilAtual()
                ),
                "0.0.0.0"
        );

        return DocumentoMapper.converterParaResponse(salvo, protecaoRepository);
    }

    @Transactional
    public DocumentoDTOs.Response atualizarMetadados(UUID documentoId, DocumentoDTOs.AtualizacaoMetadadosRequest req) {
        return DocumentoLifecycleHelper.atualizarMetadados(
                documentoRepository, protecaoRepository, eventPublisher, documentoId, req);
    }

    @Transactional
    public DocumentoDTOs.Response sobreporQuarentenaClamAv(UUID documentoId, String justificativa, String ipOrigem) {
        return DocumentoLifecycleHelper.sobreporQuarentenaClamAv(
                documentoRepository, protecaoRepository, eventPublisher, documentoId, justificativa, ipOrigem);
    }

    @Transactional
    public DocumentoDTOs.Response solicitarRemocaoAdmin(UUID documentoId, String motivo) {
        return DocumentoLifecycleHelper.solicitarRemocaoAdmin(
                documentoRepository, protecaoRepository, eventPublisher, documentoId, motivo);
    }

    @Transactional
    public void removerDocumento(UUID documentoId, String justificativa, String ipOrigem) {
        DocumentoLifecycleHelper.removerDocumento(
                documentoRepository, protecaoRepository, eventPublisher, documentoId, justificativa, ipOrigem);
    }

    @Transactional(readOnly = true)
    public List<DocumentoDTOs.Response> listarPorBem(UUID bemId) {
        return filtrarDocumentosVisiveis(documentoRepository.findByBemId(bemId));
    }

    @Transactional(readOnly = true)
    public List<DocumentoDTOs.Response> listarTodos() {
        return filtrarDocumentosVisiveis(documentoRepository.findAll());
    }

    @Transactional(readOnly = true)
    public List<DocumentoDTOs.Response> listarQuarentenaClamAv() {
        if (!DocumentoSecurityHelper.isUsuarioAdmin()) {
            throw new AccessDeniedException(
                    "Acesso restrito: Apenas o perfil ADMIN pode inspecionar logs de quarentena do antivírus ClamAV.");
        }
        return documentoRepository.findAll().stream()
                .filter(doc -> !DocumentoSecurityHelper.isExcluidoLogicamente(doc))
                .filter(doc -> "REJEITADO".equalsIgnoreCase(doc.getStatusValidacao()))
                .map(doc -> DocumentoMapper.converterParaResponse(doc, protecaoRepository))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DocumentoPublicoDTO> listarPublicosPorBem(UUID bemId) {
        return documentoRepository.findByBemIdAndPublicacaoAutorizadaTrue(bemId).stream()
                .filter(doc -> !DocumentoSecurityHelper.isExcluidoLogicamente(doc))
                .filter(doc -> !DocumentoSecurityHelper.isDocumentoSigiloso(doc))
                .filter(doc -> !"REJEITADO".equalsIgnoreCase(doc.getStatusValidacao()))
                .map(DocumentoMapper::converterParaPublicoDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public byte[] baixarArquivo(UUID documentoId) {
        Documento documento = DocumentoLifecycleHelper.buscarDocumentoAtivo(documentoRepository, documentoId);
        if (DocumentoSecurityHelper.isDocumentoSigiloso(documento) && !DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            throw new AccessDeniedException(
                    "Download bloqueado: documento classificado em Segredo de Justiça / Acesso Restrito pelo Departamento Jurídico.");
        }
        if ("REJEITADO".equalsIgnoreCase(documento.getStatusValidacao())) {
            throw new RegraNegocioRunTime("Download bloqueado: documento reprovado na varredura de segurança (ClamAV).");
        }
        return storageService.carregar(documento.getStorageKey());
    }

    @Transactional(readOnly = true)
    public Documento buscarDocumentoPublico(UUID documentoId) {
        Documento doc = DocumentoLifecycleHelper.buscarDocumentoAtivo(documentoRepository, documentoId);
        if (!Boolean.TRUE.equals(doc.getPublicacaoAutorizada())
                || DocumentoSecurityHelper.isDocumentoSigiloso(doc)
                || "REJEITADO".equalsIgnoreCase(doc.getStatusValidacao())) {
            throw new AccessDeniedException(
                    "Download público bloqueado: documento não autorizado para divulgação pública.");
        }
        return doc;
    }

    @Transactional(readOnly = true)
    public byte[] baixarArquivoPublico(UUID documentoId) {
        Documento documento = buscarDocumentoPublico(documentoId);
        return storageService.carregar(documento.getStorageKey());
    }

    @Transactional(readOnly = true)
    public Documento buscarDocumento(UUID documentoId) {
        Documento doc = DocumentoLifecycleHelper.buscarDocumentoAtivo(documentoRepository, documentoId);
        if (DocumentoSecurityHelper.isDocumentoSigiloso(doc) && !DocumentoSecurityHelper.isUsuarioAdminOuJuridico()) {
            throw new AccessDeniedException(
                    "Acesso bloqueado: documento protegido por Segredo de Justiça.");
        }
        return doc;
    }

    private BemCultural buscarBem(UUID bemId) {
        if (bemId == null) return null;
        return bemCulturalRepository.findById(bemId)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
    }

    private Vistoria buscarVistoria(UUID vistoriaId) {
        if (vistoriaId == null || vistoriaRepository == null) return null;
        return vistoriaRepository.findById(vistoriaId)
                .orElseThrow(() -> new RegraNegocioRunTime("Vistoria técnica não encontrada."));
    }

    private List<DocumentoDTOs.Response> filtrarDocumentosVisiveis(List<Documento> documentos) {
        boolean podeVerSigilosos = DocumentoSecurityHelper.isUsuarioAdminOuJuridico();
        boolean isAdmin = DocumentoSecurityHelper.isUsuarioAdmin();
        return documentos.stream()
                .filter(doc -> !DocumentoSecurityHelper.isExcluidoLogicamente(doc))
                .filter(doc -> podeVerSigilosos || !DocumentoSecurityHelper.isDocumentoSigiloso(doc))
                .filter(doc -> isAdmin || !"REJEITADO".equalsIgnoreCase(doc.getStatusValidacao()))
                .map(doc -> DocumentoMapper.converterParaResponse(doc, protecaoRepository))
                .toList();
    }
}

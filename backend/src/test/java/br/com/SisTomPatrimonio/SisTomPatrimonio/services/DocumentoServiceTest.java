package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Documento;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.storage.StorageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DocumentoServiceTest {

    @Mock
    private DocumentoRepository documentoRepository;

    @Mock
    private BemCulturalRepository bemCulturalRepository;

    @Mock
    private StorageService storageService;

    @InjectMocks
    private DocumentoService documentoService;

    @AfterEach
    void limparContexto() {
        SecurityContextHolder.clearContext();
    }

    private void autenticar(String email, String role) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                )
        );
    }

    @Test
    @DisplayName("Deve calcular o hash SHA-256, definir storageKey e salvar metadados sem armazenar bytes no banco")
    void deveSalvarMetadadosDocumentoComSha256() throws Exception {
        MockMultipartFile arquivoMock = new MockMultipartFile(
                "file", "laudo_vistoria.pdf", "application/pdf", "conteudo do laudo pericial".getBytes()
        );

        when(documentoRepository.save(any(Documento.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(storageService.armazenar(any(), any(), any())).thenReturn("bens/2026/laudo_vistoria.pdf");
        when(storageService.calcularSha256(any())).thenReturn("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");

        Documento resultado = documentoService.salvarDocumento(arquivoMock, "Laudo de Vistoria");

        assertNotNull(resultado);
        assertNotNull(resultado.getStorageKey());
        assertNotNull(resultado.getSha256());
        assertEquals(64, resultado.getSha256().length());
        assertEquals("laudo_vistoria.pdf", resultado.getNomeArquivo());
        verify(documentoRepository, times(1)).save(any(Documento.class));
    }

    @Test
    @DisplayName("ADMIN deve sobrepor bloqueio de falso-positivo do ClamAV com justificativa")
    void adminDeveSobreporQuarentenaClamAv() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");
        UUID docId = UUID.randomUUID();
        Documento doc = Documento.builder()
                .id(docId)
                .titulo("Planta Arquitetônica 1924")
                .nomeArquivo("planta_1924.pdf")
                .statusValidacao("REJEITADO")
                .sha256("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
                .metadados(new HashMap<>(Map.of("antivirusStatus", "INFECTED", "antivirusAssinatura", "Heuristics.PDF.Legacy")))
                .build();

        when(documentoRepository.findById(docId)).thenReturn(Optional.of(doc));
        when(documentoRepository.save(any(Documento.class))).thenAnswer(i -> i.getArgument(0));

        DocumentoDTOs.Response resp = documentoService.sobreporQuarentenaClamAv(
                docId, "Falso-positivo confirmado após análise da assinatura PDF legada.", "10.0.0.5");

        assertEquals("VALIDADO", resp.getStatusValidacao());
        assertEquals(false, resp.getEmQuarentenaClamAv());
    }

    @Test
    @DisplayName("TECNICO deve ser bloqueado ao tentar excluir documento de bem ja HOMOLOGADO/TOMBADO")
    void tecnicoBloqueadoDeExcluirDocumentoDeBemHomologado() {
        autenticar("tecnico@secma.ma.gov.br", "TECNICO");
        UUID docId = UUID.randomUUID();
        BemCultural bemTombado = BemCultural.builder()
                .id(UUID.randomUUID())
                .status(StatusBemCultural.TOMBADO.name())
                .build();
        Documento doc = Documento.builder()
                .id(docId)
                .titulo("Portaria IPHAN")
                .bem(bemTombado)
                .classificacao("INTERNA")
                .build();

        when(documentoRepository.findById(docId)).thenReturn(Optional.of(doc));

        assertThrows(RegraNegocioRunTime.class,
                () -> documentoService.removerDocumento(docId, "Tentativa remoção", "127.0.0.1"));
    }

    @Test
    @DisplayName("JURIDICO deve ser bloqueado ao tentar remover documento vinculado a processo em andamento")
    void juridicoBloqueadoDeRemoverDocumentoDeProcessoAtivo() {
        autenticar("procurador@pge.ma.gov.br", "JURIDICO");
        UUID docId = UUID.randomUUID();
        Documento doc = Documento.builder()
                .id(docId)
                .titulo("Liminar Embargo")
                .classificacao("SIGILOSA")
                .metadados(new HashMap<>(Map.of("processoJudicialNumero", "0801234-55.2026.8.10.0001", "rascunhoPeticao", false)))
                .build();

        when(documentoRepository.findById(docId)).thenReturn(Optional.of(doc));

        assertThrows(RegraNegocioRunTime.class,
                () -> documentoService.removerDocumento(docId, "Tentativa remoção", "127.0.0.1"));
    }

    @Test
    @DisplayName("CONSULTOR deve ser bloqueado de editar ou remover fotografias apos sincronizacao")
    void consultorBloqueadoDeEditarOuRemover() {
        autenticar("consultor@secma.ma.gov.br", "CONSULTOR");
        UUID docId = UUID.randomUUID();

        assertThrows(AccessDeniedException.class,
                () -> documentoService.atualizarMetadados(docId, DocumentoDTOs.AtualizacaoMetadadosRequest.builder().titulo("Alterado").build()));
        assertThrows(AccessDeniedException.class,
                () -> documentoService.removerDocumento(docId, "Ocultar foto", "127.0.0.1"));
    }

    @Test
    @DisplayName("LEITOR nao deve visualizar nem baixar documento em Segredo de Justica")
    void leitorNaoVisualizaNemBaixaDocumentoSigiloso() {
        autenticar("leitor@tce.ma.gov.br", "LEITOR");
        UUID docId = UUID.randomUUID();
        Documento sigiloso = Documento.builder()
                .id(docId)
                .titulo("Petição Sigilosa")
                .classificacao("SIGILOSA")
                .statusValidacao("VALIDADO")
                .build();
        Documento publico = Documento.builder()
                .id(UUID.randomUUID())
                .titulo("Fotografia Histórica 1980")
                .classificacao("PUBLICA")
                .statusValidacao("VALIDADO")
                .build();

        when(documentoRepository.findAll()).thenReturn(List.of(sigiloso, publico));
        when(documentoRepository.findById(docId)).thenReturn(Optional.of(sigiloso));

        List<DocumentoDTOs.Response> visiveis = documentoService.listarTodos();
        assertEquals(1, visiveis.size());
        assertEquals("Fotografia Histórica 1980", visiveis.get(0).getTitulo());
        assertThrows(AccessDeniedException.class, () -> documentoService.baixarArquivo(docId));
    }

    @Test
    @DisplayName("ADMIN realiza Soft Delete preservando o Hash SHA-256 no banco de dados")
    void adminRealizaSoftDeletePreservandoSha256() {
        autenticar("admin@secma.ma.gov.br", "ADMIN");
        UUID docId = UUID.randomUUID();
        String hashOriginal = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
        Documento doc = Documento.builder()
                .id(docId)
                .titulo("Laudo Duplicado")
                .nomeArquivo("laudo.pdf")
                .sha256(hashOriginal)
                .statusValidacao("VALIDADO")
                .build();

        when(documentoRepository.findById(docId)).thenReturn(Optional.of(doc));
        when(documentoRepository.save(any(Documento.class))).thenAnswer(i -> i.getArgument(0));

        documentoService.removerDocumento(docId, "Documento enviado em duplicidade no processo homologado.", "192.168.0.10");

        assertEquals(hashOriginal, doc.getSha256());
        assertEquals(Boolean.TRUE, doc.getMetadados().get("excluidoLogicamente"));
        assertEquals("192.168.0.10", doc.getMetadados().get("ipExclusao"));
    }
}

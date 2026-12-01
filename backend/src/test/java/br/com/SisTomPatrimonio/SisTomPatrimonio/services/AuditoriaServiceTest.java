package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.AuditoriaDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Auditoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.AuditoriaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuditoriaServiceTest {

    @Mock
    private AuditoriaRepository repository;

    @InjectMocks
    private AuditoriaService service;

    @Test
    @DisplayName("Trilha de Auditoria deve filtrar investigacao forense por metodo HTTP, IP, ator e Correlation ID")
    void deveFiltrarInvestigacaoForensePorCenarios() {
        UUID corrId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();

        Auditoria sabotagemDelete = Auditoria.builder()
                .id(1L)
                .usuario(Usuario.builder().email("tecnico.silva@secma.ma.gov.br").nome("Silva").build())
                .ocorridoEm(OffsetDateTime.now())
                .acao("REMOCAO_DOCUMENTO_HASH")
                .entidade("Documento")
                .entidadeId(docId)
                .origem("177.105.88.14")
                .correlationId(corrId)
                .dadosNovos(Map.of("sha256", "hash-xyz"))
                .build();

        Auditoria vazamentoGet = Auditoria.builder()
                .id(2L)
                .usuario(Usuario.builder().email("consultor.ext@terceiro.br").nome("Consultor").build())
                .ocorridoEm(OffsetDateTime.now())
                .acao("LEITURA_SEGREDO_JUSTICA_GET")
                .entidade("ProcessoJudicial")
                .entidadeId(UUID.randomUUID())
                .origem("189.12.44.9")
                .correlationId(UUID.randomUUID())
                .build();

        when(repository.findAll(any(Sort.class))).thenReturn(List.of(sabotagemDelete, vazamentoGet));

        // Cenário A: Filtrar DELETE e IP móvel
        List<AuditoriaDTO> resDelete = service.investigarForense(null, "Documento", null, "DELETE", "177.105", null, null);
        assertEquals(1, resDelete.size());
        assertEquals("tecnico.silva@secma.ma.gov.br", resDelete.get(0).getUsuarioEmail());
        assertEquals("DELETE", resDelete.get(0).getMetodoHttp());

        // Cenário B: Filtrar leituras GET
        List<AuditoriaDTO> resGet = service.investigarForense(null, null, null, "GET", null, null, null);
        assertEquals(1, resGet.size());
        assertEquals("consultor.ext@terceiro.br", resGet.get(0).getUsuarioEmail());

        // Agrupamento por Correlation ID
        when(repository.findByCorrelationId(corrId)).thenReturn(List.of(sabotagemDelete));
        assertEquals(1, service.buscarPorCorrelacao(corrId).size());
    }
}

package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ConfiguracaoAdministrativa;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ConfiguracaoAdministrativaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ConfiguracaoServiceTest {

    @Mock
    private ConfiguracaoAdministrativaRepository repository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private ConfiguracaoService service;

    @Test
    @DisplayName("Deve gravar alteracao de upload na Trilha de Auditoria com valor anterior, novo valor e IP")
    void deveAuditarAlteracaoDeParametroGlobalComIp() {
        service.setEventPublisher(eventPublisher);
        ConfiguracaoAdministrativa antiga = ConfiguracaoAdministrativa.builder()
                .id(UUID.randomUUID())
                .chave("upload_maximo_mb")
                .valor("50")
                .build();

        when(repository.findByChave("upload_maximo_mb")).thenReturn(Optional.of(antiga));
        when(repository.save(any(ConfiguracaoAdministrativa.class))).thenAnswer(i -> i.getArgument(0));

        ConfiguracaoAdministrativa salvo = service.salvarParametro("upload_maximo_mb", "5120", "10.20.30.40");

        assertEquals("5120", salvo.getValor());
        ArgumentCaptor<AuditoriaEvent> captor = ArgumentCaptor.forClass(AuditoriaEvent.class);
        verify(eventPublisher, times(1)).publishEvent(captor.capture());

        AuditoriaEvent evento = captor.getValue();
        assertEquals("ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN", evento.getAcao());
        assertEquals("50", evento.getDadosAnteriores().get("valorAnterior"));
        assertEquals("5120", evento.getDadosNovos().get("valorNovo"));
        assertEquals("10.20.30.40", evento.getDadosNovos().get("ipOrigem"));
    }

    @Test
    @DisplayName("Deve rejeitar chave arbitraria nao homologada ou tempo de token invalido")
    void deveRejeitarChaveArbitrariaOuValorInvalido() {
        assertThrows(RegraNegocioRunTime.class,
                () -> service.salvarParametro("chave_inventada", "123", "127.0.0.1"));
        assertThrows(RegraNegocioRunTime.class,
                () -> service.salvarParametro("jwt_access_token_minutos", "0", "127.0.0.1"));
    }
}

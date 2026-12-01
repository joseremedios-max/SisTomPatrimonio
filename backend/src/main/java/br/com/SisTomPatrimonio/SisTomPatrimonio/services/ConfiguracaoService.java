package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ConfiguracaoAdministrativa;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ConfiguracaoAdministrativaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ConfiguracaoService {

    public static final Map<String, String> PADROES_SISTEMA = new LinkedHashMap<>();

    static {
        // 1. Segurança e Sessão (OWASP)
        PADROES_SISTEMA.put("jwt_access_token_minutos", "15");
        PADROES_SISTEMA.put("jwt_refresh_token_horas", "8");
        PADROES_SISTEMA.put("obrigatoriedade_2fa", "ALTO_PRIVILEGIO");
        // 2. Arquivos, Infraestrutura e Limites
        PADROES_SISTEMA.put("upload_maximo_mb", "50");
        PADROES_SISTEMA.put("clamav_timeout_ms", "3000");
        // 3. Parâmetros Institucionais e Interface
        PADROES_SISTEMA.put("ambiente", "Homologação Estadual MA");
        PADROES_SISTEMA.put("email_notificacao_ouvidoria", "ouvidoria.patrimonio@secma.ma.gov.br");
        PADROES_SISTEMA.put("modo_manutencao", "false");
    }

    private static final Set<String> CHAVES_PERMITIDAS = Set.of(
            "jwt_access_token_minutos",
            "jwt_refresh_token_horas",
            "obrigatoriedade_2fa",
            "upload_maximo_mb",
            "clamav_timeout_ms",
            "ambiente",
            "email_notificacao_ouvidoria",
            "modo_manutencao",
            "sessao" // retrocompatibilidade
    );

    private final ConfiguracaoAdministrativaRepository repository;
    private ApplicationEventPublisher eventPublisher;

    public ConfiguracaoService(ConfiguracaoAdministrativaRepository repository) {
        this.repository = repository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<ConfiguracaoAdministrativa> listarTodas() {
        Map<String, ConfiguracaoAdministrativa> porChave = new LinkedHashMap<>();
        PADROES_SISTEMA.forEach((chave, valorPadrao) -> porChave.put(chave,
                ConfiguracaoAdministrativa.builder()
                        .chave(chave)
                        .valor(valorPadrao)
                        .atualizadoEm(OffsetDateTime.now())
                        .build()));

        for (ConfiguracaoAdministrativa salva : repository.findAll()) {
            porChave.put(salva.getChave(), salva);
        }
        return new ArrayList<>(porChave.values());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> obterStatusPublicoSistema() {
        Map<String, String> mapa = new LinkedHashMap<>(PADROES_SISTEMA);
        repository.findAll().forEach(c -> mapa.put(c.getChave(), c.getValor()));

        Map<String, Object> status = new LinkedHashMap<>();
        status.put("modoManutencao", "true".equalsIgnoreCase(mapa.get("modo_manutencao")));
        status.put("tagAmbiente", mapa.get("ambiente"));
        status.put("uploadMaximoMb", parseIntSeguro(mapa.get("upload_maximo_mb"), 50));
        return status;
    }

    @Transactional(readOnly = true)
    public boolean isModoManutencaoAtivo() {
        return repository.findByChave("modo_manutencao")
                .map(c -> "true".equalsIgnoreCase(c.getValor()))
                .orElse(false);
    }

    @Transactional
    public ConfiguracaoAdministrativa salvarParametro(String chave, String novoValor, String ipOrigem) {
        if (chave == null || !CHAVES_PERMITIDAS.contains(chave.trim())) {
            throw new RegraNegocioRunTime(
                    "Parâmetro não estruturado: apenas variáveis globais homologadas pelo sistema podem ser parametrizadas.");
        }
        String chaveLimpa = chave.trim();
        String valorLimpo = novoValor != null ? novoValor.trim() : "";
        validarParametro(chaveLimpa, valorLimpo);

        ConfiguracaoAdministrativa existente = repository.findByChave(chaveLimpa).orElse(null);
        String valorAnterior = existente != null
                ? existente.getValor()
                : PADROES_SISTEMA.getOrDefault(chaveLimpa, "");

        ConfiguracaoAdministrativa entidade = existente != null ? existente : new ConfiguracaoAdministrativa();
        entidade.setChave(chaveLimpa);
        entidade.setValor(valorLimpo);
        entidade.setAtualizadoEm(OffsetDateTime.now());

        ConfiguracaoAdministrativa salvo = repository.save(entidade);

        if (eventPublisher != null) {
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("CONFIGURACAO_GLOBAL")
                    .entidadeId(salvo.getId())
                    .acao("ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN")
                    .dadosAnteriores(Map.of("chave", chaveLimpa, "valorAnterior", valorAnterior))
                    .dadosNovos(Map.of(
                            "chave", chaveLimpa,
                            "valorNovo", valorLimpo,
                            "adminEmail", obterEmailAtual(),
                            "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"))
                    .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                    .build());
        }

        return salvo;
    }

    private void validarParametro(String chave, String valor) {
        if (valor.isBlank()) {
            throw new RegraNegocioRunTime("O valor da configuração '" + chave + "' não pode ficar em branco.");
        }
        switch (chave) {
            case "jwt_access_token_minutos" -> validarIntervaloInteiro(valor, 1, 120, "Tempo do Access Token (1 a 120 min)");
            case "jwt_refresh_token_horas" -> validarIntervaloInteiro(valor, 1, 72, "Validade do Refresh Token (1 a 72 horas)");
            case "obrigatoriedade_2fa" -> {
                if (!List.of("DESATIVADO", "ALTO_PRIVILEGIO", "TODOS_PERFIS").contains(valor.toUpperCase())) {
                    throw new RegraNegocioRunTime("Obrigatoriedade 2FA inválida. Use: DESATIVADO, ALTO_PRIVILEGIO ou TODOS_PERFIS.");
                }
            }
            case "upload_maximo_mb" -> validarIntervaloInteiro(valor, 1, 5120, "Limite de Upload (1 a 5120 MB)");
            case "clamav_timeout_ms" -> validarIntervaloInteiro(valor, 500, 60000, "Timeout ClamAV (500 a 60000 ms)");
            case "email_notificacao_ouvidoria" -> {
                if (!valor.contains("@") || !valor.contains(".")) {
                    throw new RegraNegocioRunTime("Informe um e-mail institucional válido para notificações da Ouvidoria.");
                }
            }
            case "modo_manutencao" -> {
                if (!"true".equalsIgnoreCase(valor) && !"false".equalsIgnoreCase(valor)) {
                    throw new RegraNegocioRunTime("Modo de Manutenção deve ser 'true' ou 'false'.");
                }
            }
            default -> { /* tag ambiente ou sessao livre */ }
        }
    }

    private void validarIntervaloInteiro(String valor, int min, int max, String rotulo) {
        try {
            int n = Integer.parseInt(valor);
            if (n < min || n > max) {
                throw new RegraNegocioRunTime(rotulo + " fora do intervalo permitido (" + min + " a " + max + ").");
            }
        } catch (NumberFormatException ex) {
            throw new RegraNegocioRunTime(rotulo + " deve ser um número inteiro válido.");
        }
    }

    private int parseIntSeguro(String val, int padrao) {
        try {
            return Integer.parseInt(val);
        } catch (Exception ignored) {
            return padrao;
        }
    }

    private String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "admin@secma.ma.gov.br";
    }
}

package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RiscoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.RelatoInconsistencia;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.RelatoInconsistenciaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class RiscoService {

    private static final List<String> NIVEIS_VALIDOS = List.of("BAIXO", "MEDIO", "ALTO", "CRITICO");

    private final BemCulturalRepository bemRepository;
    private final VistoriaRepository vistoriaRepository;
    private final RelatoInconsistenciaRepository relatoRepository;
    private ApplicationEventPublisher eventPublisher;

    public RiscoService(
            BemCulturalRepository bemRepository,
            VistoriaRepository vistoriaRepository,
            RelatoInconsistenciaRepository relatoRepository) {
        this.bemRepository = bemRepository;
        this.vistoriaRepository = vistoriaRepository;
        this.relatoRepository = relatoRepository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<RiscoDTOs.OcorrenciaRiscoDTO> listarPainelSituacao(boolean incluirArquivados) {
        List<RiscoDTOs.OcorrenciaRiscoDTO> ocorrencias = new ArrayList<>();

        // 1. Alertas manuais / classificações executivas diretamente no Bem Cultural
        for (BemCultural bem : bemRepository.findAll()) {
            Map<String, Object> dados = bem.getDadosEspecificos();
            if (dados == null) continue;
            boolean arquivado = Boolean.TRUE.equals(dados.get("alertaRiscoArquivado"));
            if (arquivado && !incluirArquivados) continue;

            Object alertaManual = dados.get("alertaManualAdmin");
            Object nivelObj = dados.get("nivelRisco");
            if (Boolean.TRUE.equals(alertaManual) || (nivelObj != null && !String.valueOf(nivelObj).isBlank())) {
                String nivel = normalizarNivel(nivelObj != null ? String.valueOf(nivelObj) : "CRITICO");
                String statusTriagem = dados.get("statusTriagemRisco") != null
                        ? String.valueOf(dados.get("statusTriagemRisco"))
                        : (arquivado ? "ARQUIVADO" : "ABERTO");
                String criadoEmStr = dados.get("alertaRiscoCriadoEm") != null
                        ? String.valueOf(dados.get("alertaRiscoCriadoEm"))
                        : (bem.getCriadoEm() != null ? bem.getCriadoEm().toString() : OffsetDateTime.now().toString());

                ocorrencias.add(RiscoDTOs.OcorrenciaRiscoDTO.builder()
                        .id("BEM-" + bem.getId())
                        .referenciaId(bem.getId())
                        .origem(Boolean.TRUE.equals(alertaManual) ? "ALERTA_EXECUTIVO_ADMIN" : "VISTORIA_CAMPO")
                        .protocolo(String.valueOf(dados.getOrDefault("protocoloAlertaRisco", "RISCO-" + bem.getCodigo())))
                        .bemId(bem.getId())
                        .bemCodigo(bem.getCodigo())
                        .bemNome(bem.getNome())
                        .natureza(bem.getNatureza() != null ? bem.getNatureza().name() : null)
                        .nivelRisco(nivel)
                        .situacaoConservacao(String.valueOf(dados.getOrDefault("situacaoConservacao", "PRECARIEDADE_ESTRUTURAL")))
                        .statusTriagem(statusTriagem)
                        .titulo(String.valueOf(dados.getOrDefault("origemAlertaExterno", "Classificação de Risco do Acervo")))
                        .descricao(String.valueOf(dados.getOrDefault("descricaoAlertaRisco", "Indicador de risco ativo no acervo estadual.")))
                        .patologias(List.of())
                        .criadoEm(criadoEmStr)
                        .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                        .responsavelPerfil(Boolean.TRUE.equals(alertaManual) ? "ADMIN" : "TECNICO")
                        .justificativaIntervencao(dados.get("justificativaRisco") != null ? String.valueOf(dados.get("justificativaRisco")) : null)
                        .build());
            }
        }

        // 2. Patologias e níveis de risco espelhados das Vistorias em Campo (CONSULTOR / TECNICO)
        for (Vistoria v : vistoriaRepository.findAll()) {
            if ("CANCELADA".equalsIgnoreCase(v.getStatus()) || v.getBem() == null) continue;
            if (v.getNivelRisco() == null || v.getNivelRisco().isBlank()) continue;

            Map<String, Object> patMap = v.getPatologias();
            boolean arquivado = patMap != null && Boolean.TRUE.equals(patMap.get("alertaRiscoArquivado"));
            if (arquivado && !incluirArquivados) continue;

            List<String> patologiasLista = new ArrayList<>();
            if (patMap != null) {
                patMap.forEach((k, val) -> {
                    if (Boolean.TRUE.equals(val) && !"alertaRiscoArquivado".equals(k)) {
                        patologiasLista.add(k);
                    }
                });
            }

            String statusTriagem = patMap != null && patMap.get("statusTriagemRisco") != null
                    ? String.valueOf(patMap.get("statusTriagemRisco"))
                    : (arquivado ? "ARQUIVADO" : "ABERTO");
            String criadoEmStr = v.getRealizadaEm() != null
                    ? v.getRealizadaEm().toString()
                    : (v.getCriadoEm() != null ? v.getCriadoEm().toString() : OffsetDateTime.now().toString());

            ocorrencias.add(RiscoDTOs.OcorrenciaRiscoDTO.builder()
                    .id("VIST-" + v.getId())
                    .referenciaId(v.getId())
                    .origem("VISTORIA_CAMPO")
                    .protocolo(v.getCodigo())
                    .bemId(v.getBem().getId())
                    .bemCodigo(v.getBem().getCodigo())
                    .bemNome(v.getBem().getNome())
                    .natureza(v.getBem().getNatureza() != null ? v.getBem().getNatureza().name() : null)
                    .nivelRisco(normalizarNivel(v.getNivelRisco()))
                    .situacaoConservacao(v.getSituacaoConservacao() != null ? v.getSituacaoConservacao() : "REGULAR")
                    .statusTriagem(statusTriagem)
                    .titulo("Matriz de Patologias — Vistoria " + v.getCodigo())
                    .descricao(v.getResumo() != null ? v.getResumo() : "Vistoria técnica sincronizada do campo.")
                    .patologias(patologiasLista)
                    .criadoEm(criadoEmStr)
                    .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                    .responsavelPerfil(v.getResponsavel() != null && v.getResponsavel().getPerfil() != null
                            ? v.getResponsavel().getPerfil().name()
                            : "CONSULTOR")
                    .justificativaIntervencao(patMap != null && patMap.get("justificativaRisco") != null
                            ? String.valueOf(patMap.get("justificativaRisco"))
                            : null)
                    .build());
        }

        // 3. Denúncias com protocolo da Ouvidoria Cidadã
        for (RelatoInconsistencia r : relatoRepository.findAll()) {
            if ("ARQUIVADO".equalsIgnoreCase(r.getStatus()) && !incluirArquivados) continue;
            if (r.getBem() == null) continue;

            String criadoEmStr = r.getCriadoEm() != null ? r.getCriadoEm().toString() : OffsetDateTime.now().toString();
            ocorrencias.add(RiscoDTOs.OcorrenciaRiscoDTO.builder()
                    .id("OUV-" + r.getId())
                    .referenciaId(r.getId())
                    .origem("OUVIDORIA_CIDADA")
                    .protocolo("OUV-" + r.getId().toString().substring(0, 8).toUpperCase())
                    .bemId(r.getBem().getId())
                    .bemCodigo(r.getBem().getCodigo())
                    .bemNome(r.getBem().getNome())
                    .natureza(r.getBem().getNatureza() != null ? r.getBem().getNatureza().name() : null)
                    .nivelRisco("ALTO")
                    .situacaoConservacao("DENUNCIA_CIDADAO")
                    .statusTriagem(r.getStatus() != null ? r.getStatus().toUpperCase() : "ABERTO")
                    .titulo("Denúncia Ouvidoria Cidadã (" + r.getContato() + ")")
                    .descricao(r.getDescricao())
                    .patologias(List.of("Relato Público"))
                    .criadoEm(criadoEmStr)
                    .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                    .responsavelPerfil("OUVIDORIA")
                    .build());
        }

        ocorrencias.sort(Comparator
                .comparingInt((RiscoDTOs.OcorrenciaRiscoDTO o) -> prioridadeNivel(o.getNivelRisco()))
                .reversed()
                .thenComparingLong(RiscoDTOs.OcorrenciaRiscoDTO::getDiasEmAberto)
                .reversed());

        return ocorrencias;
    }

    @Transactional
    public RiscoDTOs.OcorrenciaRiscoDTO criarAlertaManualAdmin(RiscoDTOs.CriarAlertaManualRequest req, String ipOrigem) {
        if (!isUsuarioAdmin()) {
            throw new AccessDeniedException(
                    "Autoridade exclusiva: Apenas o perfil ADMIN pode inserir alertas manuais de risco extremo no painel (ex: ofício da Defesa Civil).");
        }

        BemCultural bem = bemRepository.findById(req.getBemId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        String nivel = normalizarNivel(req.getNivelRisco());
        String protocolo = "CRISE-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String agora = OffsetDateTime.now().toString();

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        dados.put("alertaManualAdmin", true);
        dados.put("alertaRiscoArquivado", false);
        dados.put("nivelRisco", nivel);
        dados.put("situacaoConservacao", req.getSituacaoConservacao() != null && !req.getSituacaoConservacao().isBlank()
                ? req.getSituacaoConservacao().trim()
                : "DESABAMENTO_IMINENTE");
        dados.put("statusTriagemRisco", "ABERTO");
        dados.put("origemAlertaExterno", req.getOrigemExterna().trim());
        dados.put("descricaoAlertaRisco", req.getDescricao().trim());
        dados.put("protocoloAlertaRisco", protocolo);
        dados.put("alertaRiscoCriadoEm", agora);
        dados.put("alertaRiscoCriadoPor", obterEmailAtual());

        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        publicarAuditoria(
                "ALERTA_RISCO_EXTREMO_ADMIN",
                bem.getId(),
                Map.of(
                        "protocolo", protocolo,
                        "bemNome", bem.getNome(),
                        "nivelRisco", nivel,
                        "origemExterna", req.getOrigemExterna().trim(),
                        "adminEmail", obterEmailAtual()
                ),
                ipOrigem
        );

        return RiscoDTOs.OcorrenciaRiscoDTO.builder()
                .id("BEM-" + bem.getId())
                .referenciaId(bem.getId())
                .origem("ALERTA_EXECUTIVO_ADMIN")
                .protocolo(protocolo)
                .bemId(bem.getId())
                .bemCodigo(bem.getCodigo())
                .bemNome(bem.getNome())
                .natureza(bem.getNatureza() != null ? bem.getNatureza().name() : null)
                .nivelRisco(nivel)
                .situacaoConservacao(String.valueOf(dados.get("situacaoConservacao")))
                .statusTriagem("ABERTO")
                .titulo(req.getOrigemExterna().trim())
                .descricao(req.getDescricao().trim())
                .patologias(List.of())
                .criadoEm(agora)
                .diasEmAberto(0)
                .responsavelPerfil("ADMIN")
                .build();
    }

    @Transactional
    public RiscoDTOs.OcorrenciaRiscoDTO atualizarClassificacaoRisco(
            UUID bemId,
            RiscoDTOs.AtualizarRiscoRequest req,
            String ipOrigem) {
        String perfil = obterPerfilAtual();
        if (!"ADMIN".equals(perfil) && !"TECNICO".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Os perfis JURIDICO, CONSULTOR e LEITOR não podem alterar matrizes de patologia, classificação de risco ou status de conservação.");
        }

        BemCultural bem = bemRepository.findById(bemId)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        Map<String, Object> dados = bem.getDadosEspecificos() != null
                ? new HashMap<>(bem.getDadosEspecificos())
                : new HashMap<>();

        String nivelAnterior = dados.get("nivelRisco") != null ? String.valueOf(dados.get("nivelRisco")) : "MEDIO";
        String novoNivel = req.getNivelRisco() != null && !req.getNivelRisco().isBlank()
                ? normalizarNivel(req.getNivelRisco())
                : nivelAnterior;
        String novoStatus = req.getStatusTriagem() != null && !req.getStatusTriagem().isBlank()
                ? req.getStatusTriagem().trim().toUpperCase()
                : String.valueOf(dados.getOrDefault("statusTriagemRisco", "EM_ANALISE"));

        if ("TECNICO".equals(perfil) && "RESOLVIDO".equals(novoStatus) && "CRITICO".equalsIgnoreCase(nivelAnterior)) {
            if (req.getJustificativa() == null || req.getJustificativa().trim().length() < 10) {
                throw new RegraNegocioRunTime(
                        "Regra Pericial: Para encerrar (RESOLVIDO) um alerta de Risco Crítico, o TECNICO deve registrar justificativa pericial comprovando a obra ou contenção executada (mín. 10 caracteres).");
            }
        }

        if ("TECNICO".equals(perfil) && "ARQUIVADO".equals(novoStatus)) {
            throw new AccessDeniedException(
                    "Autoridade exclusiva: Apenas o perfil ADMIN pode descartar/arquivar alertas falsos do painel principal.");
        }

        dados.put("nivelRisco", novoNivel);
        if (req.getSituacaoConservacao() != null && !req.getSituacaoConservacao().isBlank()) {
            dados.put("situacaoConservacao", req.getSituacaoConservacao().trim());
        }
        dados.put("statusTriagemRisco", novoStatus);
        if (req.getJustificativa() != null && !req.getJustificativa().isBlank()) {
            dados.put("justificativaRisco", req.getJustificativa().trim());
        }
        dados.put("ultimaIntervencaoPerfil", perfil);
        dados.put("ultimaIntervencaoEmail", obterEmailAtual());

        bem.setDadosEspecificos(dados);
        bemRepository.save(bem);

        String acao = "ADMIN".equals(perfil)
                ? "INTERVENCAO_EXECUTIVA_RISCO_ADMIN"
                : "VALIDACAO_PERICIAL_RISCO_TECNICO";

        Map<String, Object> detalhes = new LinkedHashMap<>();
        detalhes.put("bemNome", bem.getNome());
        detalhes.put("nivelAnterior", nivelAnterior);
        detalhes.put("nivelNovo", novoNivel);
        detalhes.put("statusTriagem", novoStatus);
        detalhes.put("perfilExecutor", perfil);
        if (req.getJustificativa() != null && !req.getJustificativa().isBlank()) {
            detalhes.put("justificativa", req.getJustificativa().trim());
        }
        publicarAuditoria(acao, bem.getId(), detalhes, ipOrigem);

        return RiscoDTOs.OcorrenciaRiscoDTO.builder()
                .id("BEM-" + bem.getId())
                .referenciaId(bem.getId())
                .origem(Boolean.TRUE.equals(dados.get("alertaManualAdmin")) ? "ALERTA_EXECUTIVO_ADMIN" : "VISTORIA_CAMPO")
                .protocolo(String.valueOf(dados.getOrDefault("protocoloAlertaRisco", "RISCO-" + bem.getCodigo())))
                .bemId(bem.getId())
                .bemCodigo(bem.getCodigo())
                .bemNome(bem.getNome())
                .nivelRisco(novoNivel)
                .situacaoConservacao(String.valueOf(dados.getOrDefault("situacaoConservacao", "REGULAR")))
                .statusTriagem(novoStatus)
                .justificativaIntervencao(req.getJustificativa())
                .responsavelPerfil(perfil)
                .build();
    }

    @Transactional
    public void triarOuvidoria(UUID relatoId, String statusTriagem, String justificativa, String ipOrigem) {
        String perfil = obterPerfilAtual();
        if (!"ADMIN".equals(perfil) && !"TECNICO".equals(perfil)) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Apenas TECNICO e ADMIN podem realizar triagem de denúncias da Ouvidoria Cidadã.");
        }

        String statusLimpo = statusTriagem != null ? statusTriagem.trim().toUpperCase() : "EM_ANALISE";
        if ("ARQUIVADO".equals(statusLimpo) && !"ADMIN".equals(perfil)) {
            throw new AccessDeniedException(
                    "Apenas o perfil ADMIN pode arquivar/descartar um alerta falso da Ouvidoria Cidadã.");
        }

        RelatoInconsistencia relato = relatoRepository.findById(relatoId)
                .orElseThrow(() -> new RegraNegocioRunTime("Protocolo da Ouvidoria não encontrado."));

        relato.setStatus(statusLimpo);
        relatoRepository.save(relato);

        publicarAuditoria(
                "TRIAGEM_OUVIDORIA_RISCO_" + perfil,
                relato.getId(),
                Map.of(
                        "statusNovo", statusLimpo,
                        "justificativa", justificativa != null ? justificativa.trim() : "",
                        "executorEmail", obterEmailAtual()
                ),
                ipOrigem
        );
    }

    @Transactional
    public void arquivarFalsoAlertaAdmin(String origem, UUID referenciaId, String justificativa, String ipOrigem) {
        if (!isUsuarioAdmin()) {
            throw new AccessDeniedException(
                    "Autoridade exclusiva: Apenas o perfil ADMIN pode descartar/arquivar alertas falsos do painel de Risco.");
        }
        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "Informe uma justificativa obrigatória (mín. 10 caracteres) para arquivar o alerta falso na Trilha de Auditoria.");
        }

        String origemNorm = origem != null ? origem.trim().toUpperCase() : "";
        if ("OUVIDORIA_CIDADA".equals(origemNorm) || "OUV".equals(origemNorm)) {
            RelatoInconsistencia relato = relatoRepository.findById(referenciaId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Protocolo da Ouvidoria não encontrado."));
            relato.setStatus("ARQUIVADO");
            relatoRepository.save(relato);
        } else if ("VISTORIA_CAMPO".equals(origemNorm) || "VIST".equals(origemNorm)) {
            Vistoria vistoria = vistoriaRepository.findById(referenciaId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Vistoria não encontrada."));
            Map<String, Object> pat = vistoria.getPatologias() != null
                    ? new HashMap<>(vistoria.getPatologias())
                    : new HashMap<>();
            pat.put("alertaRiscoArquivado", true);
            pat.put("statusTriagemRisco", "ARQUIVADO");
            pat.put("justificativaRisco", justificativa.trim());
            vistoria.setPatologias(pat);
            vistoriaRepository.save(vistoria);
        } else {
            BemCultural bem = bemRepository.findById(referenciaId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
            Map<String, Object> dados = bem.getDadosEspecificos() != null
                    ? new HashMap<>(bem.getDadosEspecificos())
                    : new HashMap<>();
            dados.put("alertaRiscoArquivado", true);
            dados.put("statusTriagemRisco", "ARQUIVADO");
            dados.put("justificativaRisco", justificativa.trim());
            bem.setDadosEspecificos(dados);
            bemRepository.save(bem);
        }

        publicarAuditoria(
                "ARQUIVAMENTO_ALERTA_FALSO_ADMIN",
                referenciaId,
                Map.of(
                        "origem", origemNorm,
                        "justificativa", justificativa.trim(),
                        "adminEmail", obterEmailAtual(),
                        "ipOrigem", ipOrigem != null ? ipOrigem : "0.0.0.0"
                ),
                ipOrigem
        );
    }

    private String normalizarNivel(String nivel) {
        String n = nivel != null ? nivel.trim().toUpperCase() : "MEDIO";
        if (!NIVEIS_VALIDOS.contains(n)) {
            throw new RegraNegocioRunTime("Nível de risco inválido. Utilize: BAIXO, MEDIO, ALTO ou CRITICO.");
        }
        return n;
    }

    private int prioridadeNivel(String nivel) {
        return switch (nivel != null ? nivel.toUpperCase() : "") {
            case "CRITICO" -> 4;
            case "ALTO" -> 3;
            case "MEDIO" -> 2;
            default -> 1;
        };
    }

    private long calcularDiasEmAberto(String isoDate) {
        try {
            OffsetDateTime data = OffsetDateTime.parse(isoDate);
            return Math.max(0, Duration.between(data, OffsetDateTime.now()).toDays());
        } catch (Exception ignored) {
            return 0;
        }
    }

    private boolean isUsuarioAdmin() {
        return "ADMIN".equals(obterPerfilAtual());
    }

    private String obterPerfilAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return "ADMIN";
        }
        for (GrantedAuthority authority : auth.getAuthorities()) {
            String role = authority.getAuthority().replace("ROLE_", "");
            if (!role.isBlank()) return role;
        }
        return "LEITOR";
    }

    private String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "sala.situacao@secma.ma.gov.br";
    }

    private void publicarAuditoria(String acao, UUID entidadeId, Map<String, Object> detalhes, String ipOrigem) {
        if (eventPublisher == null) return;
        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("RiscoConservacao")
                .entidadeId(entidadeId)
                .acao(acao)
                .dadosNovos(detalhes)
                .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                .build());
    }
}

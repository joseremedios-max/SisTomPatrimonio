package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioResumoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.MovimentacaoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Protecao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Salvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MovimentacaoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.SalvaguardaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class RelatorioService {

    private final BemCulturalRepository bemRepository;
    private final VistoriaRepository vistoriaRepository;
    private final ProcessoJudicialRepository processoRepository;
    private ProtecaoRepository protecaoRepository;
    private SalvaguardaRepository salvaguardaRepository;
    private MovimentacaoJudicialRepository movimentacaoRepository;
    private ApplicationEventPublisher eventPublisher;

    private final List<RelatorioDTOs.TemplateRelatorioDTO> templatesOficiais = new CopyOnWriteArrayList<>();

    public RelatorioService(
            BemCulturalRepository bemRepository,
            VistoriaRepository vistoriaRepository,
            ProcessoJudicialRepository processoRepository) {
        this.bemRepository = bemRepository;
        this.vistoriaRepository = vistoriaRepository;
        this.processoRepository = processoRepository;
        inicializarTemplatesPadrao();
    }

    @Autowired(required = false)
    public void setProtecaoRepository(ProtecaoRepository protecaoRepository) {
        this.protecaoRepository = protecaoRepository;
    }

    @Autowired(required = false)
    public void setSalvaguardaRepository(SalvaguardaRepository salvaguardaRepository) {
        this.salvaguardaRepository = salvaguardaRepository;
    }

    @Autowired(required = false)
    public void setMovimentacaoRepository(MovimentacaoJudicialRepository movimentacaoRepository) {
        this.movimentacaoRepository = movimentacaoRepository;
    }

    @Autowired(required = false)
    public void setEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    private void inicializarTemplatesPadrao() {
        templatesOficiais.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-risco-centro-2026")
                .nome("Imóveis em Risco Crítico — Cruzamento Risco × Vistorias × Processos (2026)")
                .descricao("Visão estratégica unificada para priorização orçamentária da SECMA.")
                .tipoConsulta("RISCO_VISTORIA_PROCESSO")
                .filtros(Map.of("nivelRisco", "CRITICO", "anoReferencia", 2026))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
        templatesOficiais.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-tce-instrucao-5anos")
                .nome("Auditoria TCE — Processos de Tombamento em Instrução (> 5 anos)")
                .descricao("Indicador de controle externo sobre morosidade de processos de proteção.")
                .tipoConsulta("TOMBAMENTO_PARADO_5_ANOS")
                .filtros(Map.of("fase", "EM_INSTRUCAO", "anosMinimos", 5))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
        templatesOficiais.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-salvaguarda-2026")
                .nome("Planos de Salvaguarda Imaterial — Vigências Expirando em 2026")
                .descricao("Planejamento operacional para renovação de fomento e oficinas culturais.")
                .tipoConsulta("SALVAGUARDA_EXPIRANDO")
                .filtros(Map.of("anoReferencia", 2026))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
    }

    @Transactional(readOnly = true)
    public RelatorioResumoDTO obterResumoPorPerfil() {
        String perfil = obterPerfilAtual();
        if ("CONSULTOR".equals(perfil)) {
            String email = obterEmailAtual();
            List<Vistoria> minhasVistorias = vistoriaRepository.findAll().stream()
                    .filter(v -> v.getResponsavel() != null && email.equalsIgnoreCase(v.getResponsavel().getEmail()))
                    .toList();
            return RelatorioResumoDTO.builder()
                    .totalBens(0)
                    .totalVistorias(minhasVistorias.size())
                    .totalProcessos(0)
                    .bensPorNatureza(Map.of())
                    .bensPorStatus(Map.of())
                    .vistoriasPorRisco(minhasVistorias.stream()
                            .map(v -> v.getNivelRisco() == null ? "NAO_INFORMADO" : v.getNivelRisco())
                            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting())))
                    .processosPorFase(Map.of())
                    .build();
        }

        var bens = bemRepository.findAll();
        var vistorias = vistoriaRepository.findAll();
        boolean podeVerSigilo = "ADMIN".equals(perfil) || "JURIDICO".equals(perfil);
        var processos = processoRepository.findAll().stream()
                .filter(p -> podeVerSigilo || !Boolean.TRUE.equals(p.getSegredoJustica()))
                .toList();

        return RelatorioResumoDTO.builder()
                .totalBens(bens.size())
                .totalVistorias(vistorias.size())
                .totalProcessos(processos.size())
                .bensPorNatureza(bens.stream().collect(Collectors.groupingBy(b -> b.getNatureza().name(), Collectors.counting())))
                .bensPorStatus(bens.stream().collect(Collectors.groupingBy(BemCultural::getStatus, Collectors.counting())))
                .vistoriasPorRisco(vistorias.stream()
                        .map(v -> v.getNivelRisco() == null ? "NAO_INFORMADO" : v.getNivelRisco())
                        .collect(Collectors.groupingBy(Function.identity(), Collectors.counting())))
                .processosPorFase(processos.stream().collect(Collectors.groupingBy(p -> p.getFase().name(), Collectors.counting())))
                .build();
    }

    public List<RelatorioDTOs.TemplateRelatorioDTO> listarTemplates() {
        String perfil = obterPerfilAtual();
        if ("CONSULTOR".equals(perfil)) {
            return List.of(RelatorioDTOs.TemplateRelatorioDTO.builder()
                    .id("tpl-consultor-producao")
                    .nome("Minha Produção Individual de Laudos (Faturamento SECMA)")
                    .descricao("Visão restrita aos seus próprios laudos de vistoria enviados e aprovados.")
                    .tipoConsulta("PRODUCAO_INDIVIDUAL_CONSULTOR")
                    .filtros(Map.of("somenteProprios", true))
                    .oficialAdmin(false)
                    .build());
        }
        return new ArrayList<>(templatesOficiais);
    }

    public RelatorioDTOs.TemplateRelatorioDTO criarTemplateAdmin(RelatorioDTOs.TemplateRelatorioDTO dto, String ipOrigem) {
        exigirAdmin("Apenas o perfil ADMIN pode criar templates oficiais globais de BI.");
        RelatorioDTOs.TemplateRelatorioDTO novo = RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-" + UUID.randomUUID().toString().substring(0, 8))
                .nome(dto.getNome().trim())
                .descricao(dto.getDescricao() != null ? dto.getDescricao().trim() : "")
                .tipoConsulta(dto.getTipoConsulta().trim().toUpperCase())
                .filtros(dto.getFiltros() != null ? dto.getFiltros() : Map.of())
                .oficialAdmin(true)
                .criadoPorEmail(obterEmailAtual())
                .atualizadoEm(OffsetDateTime.now().toString())
                .build();
        templatesOficiais.add(0, novo);
        publicarAuditoria("CRIACAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", novo.getId(), "nome", novo.getNome()), ipOrigem);
        return novo;
    }

    public RelatorioDTOs.TemplateRelatorioDTO editarTemplateAdmin(String id, RelatorioDTOs.TemplateRelatorioDTO dto, String ipOrigem) {
        exigirAdmin("Apenas o perfil ADMIN pode editar templates oficiais globais de BI.");
        for (int i = 0; i < templatesOficiais.size(); i++) {
            RelatorioDTOs.TemplateRelatorioDTO atual = templatesOficiais.get(i);
            if (atual.getId().equals(id)) {
                RelatorioDTOs.TemplateRelatorioDTO atualizado = RelatorioDTOs.TemplateRelatorioDTO.builder()
                        .id(atual.getId())
                        .nome(dto.getNome() != null && !dto.getNome().isBlank() ? dto.getNome().trim() : atual.getNome())
                        .descricao(dto.getDescricao() != null ? dto.getDescricao().trim() : atual.getDescricao())
                        .tipoConsulta(dto.getTipoConsulta() != null ? dto.getTipoConsulta().trim().toUpperCase() : atual.getTipoConsulta())
                        .filtros(dto.getFiltros() != null ? dto.getFiltros() : atual.getFiltros())
                        .oficialAdmin(true)
                        .criadoPorEmail(atual.getCriadoPorEmail())
                        .atualizadoEm(OffsetDateTime.now().toString())
                        .build();
                templatesOficiais.set(i, atualizado);
                publicarAuditoria("EDICAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", id), ipOrigem);
                return atualizado;
            }
        }
        throw new RegraNegocioRunTime("Template de relatório não encontrado.");
    }

    public void removerTemplateAdmin(String id, String ipOrigem) {
        exigirAdmin("Apenas o perfil ADMIN pode remover templates oficiais globais de BI.");
        boolean removido = templatesOficiais.removeIf(t -> t.getId().equals(id));
        if (!removido) {
            throw new RegraNegocioRunTime("Template de relatório não encontrado.");
        }
        publicarAuditoria("REMOCAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", id), ipOrigem);
    }

    @Transactional(readOnly = true)
    public RelatorioDTOs.ResultadoRelatorioDTO executarConsultaDinamica(
            RelatorioDTOs.ConsultaRelatorioRequest req,
            String ipOrigem) {
        String perfil = obterPerfilAtual();
        String tipo = req.getTipoConsulta() != null ? req.getTipoConsulta().trim().toUpperCase() : "";

        // Regras estritas de escopo por perfil RBAC
        if ("CONSULTOR".equals(perfil) && !"PRODUCAO_INDIVIDUAL_CONSULTOR".equals(tipo)) {
            throw new AccessDeniedException(
                    "Escopo restrito (Visão Túnel): O perfil CONSULTOR só pode gerar relatórios da sua própria produção individual de laudos.");
        }

        if ("AUDITORIA_USUARIOS".equals(tipo) && !"ADMIN".equals(perfil)) {
            throw new AccessDeniedException(
                    "Restrição de alçada (RBAC): Apenas o perfil ADMIN pode extrair relatórios consolidados de auditoria de acessos de usuários.");
        }

        if ("SEGREDO_JUSTICA_MOVIMENTACOES".equals(tipo) && !"JURIDICO".equals(perfil)) {
            throw new AccessDeniedException(
                    "Sigilo Mapeado (RBAC): Apenas o perfil JURIDICO tem credencial para extrair relatórios com movimentações explícitas de processos em Segredo de Justiça.");
        }

        if ("JURIDICO".equals(perfil)
                && !List.of("PROCESSOS_ATIVOS_CNJ", "SEGREDO_JUSTICA_MOVIMENTACOES", "RISCO_VISTORIA_PROCESSO").contains(tipo)) {
            throw new AccessDeniedException(
                    "Escopo Processual: O perfil JURIDICO opera consultas focadas no Módulo Jurídico CNJ e bens vinculados a litígios.");
        }

        List<String> colunas;
        List<Map<String, Object>> linhas = new ArrayList<>();
        String titulo;
        boolean sanitizado = !"JURIDICO".equals(perfil) && !"ADMIN".equals(perfil);

        switch (tipo) {
            case "PRODUCAO_INDIVIDUAL_CONSULTOR" -> {
                titulo = "Produção Individual de Laudos de Vistoria (" + obterEmailAtual() + ")";
                colunas = List.of("codigo", "bemNome", "status", "nivelRisco", "homologada", "realizadaEm");
                String email = obterEmailAtual();
                for (Vistoria v : vistoriaRepository.findAll()) {
                    if ("CONSULTOR".equals(perfil)
                            && (v.getResponsavel() == null || !email.equalsIgnoreCase(v.getResponsavel().getEmail()))) {
                        continue;
                    }
                    if (req.getMesReferencia() != null && v.getRealizadaEm() != null
                            && v.getRealizadaEm().getMonthValue() != req.getMesReferencia()) {
                        continue;
                    }
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("codigo", v.getCodigo());
                    row.put("bemNome", v.getBem() != null ? v.getBem().getNome() : "—");
                    row.put("status", v.getStatus());
                    row.put("nivelRisco", v.getNivelRisco() != null ? v.getNivelRisco() : "N/A");
                    row.put("homologada", Boolean.TRUE.equals(v.getHomologada()) ? "APROVADO (Faturável)" : "EM REVISÃO");
                    row.put("realizadaEm", v.getRealizadaEm() != null ? v.getRealizadaEm().toLocalDate().toString() : "—");
                    linhas.add(row);
                }
            }
            case "TOMBAMENTO_PARADO_5_ANOS" -> {
                titulo = "Auditoria TCE — Processos de Tombamento em Instrução há mais de 5 anos";
                colunas = List.of("numeroProcesso", "bemNome", "fase", "dataAbertura", "anosEmInstrucao");
                List<Protecao> protecoes = protecaoRepository != null ? protecaoRepository.findAll() : Collections.emptyList();
                LocalDate hoje = LocalDate.now();
                for (Protecao p : protecoes) {
                    if (!"EM_INSTRUCAO".equalsIgnoreCase(p.getFase())) continue;
                    long anos = p.getDataAbertura() != null ? ChronoUnit.YEARS.between(p.getDataAbertura(), hoje) : 0;
                    if (anos >= 5) {
                        Map<String, Object> row = new LinkedHashMap<>();
                        row.put("numeroProcesso", p.getNumeroProcesso());
                        row.put("bemNome", p.getBem() != null ? p.getBem().getNome() : "—");
                        row.put("fase", p.getFase());
                        row.put("dataAbertura", String.valueOf(p.getDataAbertura()));
                        row.put("anosEmInstrucao", anos);
                        linhas.add(row);
                    }
                }
            }
            case "SEM_VISTORIA_12_MESES" -> {
                titulo = "Operacional — Bens sem Vistoria Técnica nos Últimos 12 Meses";
                colunas = List.of("codigo", "nome", "natureza", "status", "ultimaVistoria");
                OffsetDateTime limite12Meses = OffsetDateTime.now().minusMonths(12);
                Map<UUID, OffsetDateTime> ultimaPorBem = new LinkedHashMap<>();
                for (Vistoria v : vistoriaRepository.findAll()) {
                    if (v.getBem() == null) continue;
                    OffsetDateTime dt = v.getRealizadaEm() != null ? v.getRealizadaEm() : v.getCriadoEm();
                    if (dt != null) {
                        ultimaPorBem.merge(v.getBem().getId(), dt, (a, b) -> a.isAfter(b) ? a : b);
                    }
                }
                for (BemCultural bem : bemRepository.findAll()) {
                    OffsetDateTime ultima = ultimaPorBem.get(bem.getId());
                    if (ultima == null || ultima.isBefore(limite12Meses)) {
                        Map<String, Object> row = new LinkedHashMap<>();
                        row.put("codigo", bem.getCodigo());
                        row.put("nome", bem.getNome());
                        row.put("natureza", bem.getNatureza() != null ? bem.getNatureza().name() : "—");
                        row.put("status", bem.getStatus());
                        row.put("ultimaVistoria", ultima != null ? ultima.toLocalDate().toString() : "NUNCA VISTORIADO");
                        linhas.add(row);
                    }
                }
            }
            case "SALVAGUARDA_EXPIRANDO" -> {
                int anoAlvo = req.getAnoReferencia() != null ? req.getAnoReferencia() : LocalDate.now().getYear();
                titulo = "Planos de Salvaguarda Imaterial Expirando em " + anoAlvo;
                colunas = List.of("bemNome", "planoAcao", "status", "dataPrevisaoFim");
                List<Salvaguarda> planos = salvaguardaRepository != null ? salvaguardaRepository.findAll() : Collections.emptyList();
                for (Salvaguarda s : planos) {
                    if (s.getDataPrevisaoFim() != null && s.getDataPrevisaoFim().getYear() == anoAlvo) {
                        Map<String, Object> row = new LinkedHashMap<>();
                        row.put("bemNome", s.getBemCultural() != null ? s.getBemCultural().getNome() : "—");
                        row.put("planoAcao", s.getPlanoAcao());
                        row.put("status", s.getStatus() != null ? s.getStatus().name() : "—");
                        row.put("dataPrevisaoFim", s.getDataPrevisaoFim().toString());
                        linhas.add(row);
                    }
                }
            }
            case "SEGREDO_JUSTICA_MOVIMENTACOES" -> {
                titulo = "Relatório Jurídico Sigiloso — Movimentações de Processos em Segredo de Justiça";
                colunas = List.of("numeroCnj", "tribunal", "fase", "dataMovimentacao", "descricaoMovimentacao");
                sanitizado = false;
                for (ProcessoJudicial p : processoRepository.findAll()) {
                    if (!Boolean.TRUE.equals(p.getSegredoJustica())) continue;
                    List<MovimentacaoJudicial> movs = movimentacaoRepository != null
                            ? movimentacaoRepository.findByProcessoJudicialIdOrderByDataMovimentacaoDesc(p.getId())
                            : Collections.emptyList();
                    if (movs.isEmpty()) {
                        Map<String, Object> row = new LinkedHashMap<>();
                        row.put("numeroCnj", p.getNumeroProcesso());
                        row.put("tribunal", p.getTribunal());
                        row.put("fase", p.getFase().name());
                        row.put("dataMovimentacao", "—");
                        row.put("descricaoMovimentacao", "Autuado em Segredo de Justiça (sem movimentação registrada)");
                        linhas.add(row);
                    } else {
                        for (MovimentacaoJudicial m : movs) {
                            Map<String, Object> row = new LinkedHashMap<>();
                            row.put("numeroCnj", p.getNumeroProcesso());
                            row.put("tribunal", p.getTribunal());
                            row.put("fase", p.getFase().name());
                            row.put("dataMovimentacao", String.valueOf(m.getDataMovimentacao()));
                            row.put("descricaoMovimentacao", m.getDescricao());
                            linhas.add(row);
                        }
                    }
                }
            }
            case "PROCESSOS_ATIVOS_CNJ" -> {
                titulo = "Processos Judiciais Ativos (Padrão CNJ)";
                colunas = List.of("numeroCnj", "tribunal", "tipoAcao", "fase", "sigilo", "assunto");
                boolean podeVerSigilo = "JURIDICO".equals(perfil) || "ADMIN".equals(perfil);
                for (ProcessoJudicial p : processoRepository.findAll()) {
                    if (Boolean.TRUE.equals(p.getSegredoJustica()) && !podeVerSigilo) continue;
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("numeroCnj", p.getNumeroProcesso());
                    row.put("tribunal", p.getTribunal());
                    row.put("tipoAcao", p.getTipoAcao() != null ? p.getTipoAcao() : "ACAO_CIVIL_PUBLICA");
                    row.put("fase", p.getFase().name());
                    row.put("sigilo", Boolean.TRUE.equals(p.getSegredoJustica()) ? "SEGREDO_DE_JUSTICA" : "PUBLICO");
                    row.put("assunto", p.getAssunto() != null ? p.getAssunto() : "—");
                    linhas.add(row);
                }
            }
            default -> {
                titulo = "Cruzamento Estratégico — Bens, Risco de Conservação e Vistorias";
                colunas = List.of("codigo", "nome", "natureza", "status", "nivelRisco");
                String filtroRisco = req.getNivelRisco() != null ? req.getNivelRisco().trim().toUpperCase() : "";
                for (BemCultural bem : bemRepository.findAll()) {
                    String riscoBem = bem.getDadosEspecificos() != null && bem.getDadosEspecificos().get("nivelRisco") != null
                            ? String.valueOf(bem.getDadosEspecificos().get("nivelRisco"))
                            : "NAO_CLASSIFICADO";
                    if (!filtroRisco.isEmpty() && !"TODOS".equals(filtroRisco) && !filtroRisco.equalsIgnoreCase(riscoBem)) {
                        continue;
                    }
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("codigo", bem.getCodigo());
                    row.put("nome", bem.getNome());
                    row.put("natureza", bem.getNatureza() != null ? bem.getNatureza().name() : "—");
                    row.put("status", bem.getStatus());
                    row.put("nivelRisco", riscoBem);
                    linhas.add(row);
                }
            }
        }

        publicarAuditoria("CONSULTA_RELATORIO_BI_" + perfil, null, Map.of("tipoConsulta", tipo, "totalRegistros", linhas.size()), ipOrigem);

        return RelatorioDTOs.ResultadoRelatorioDTO.builder()
                .titulo(titulo)
                .tipoConsulta(tipo)
                .perfilExecutor(perfil)
                .geradoEm(OffsetDateTime.now().toString())
                .sanitizado(sanitizado)
                .colunas(colunas)
                .linhas(linhas)
                .totalRegistros(linhas.size())
                .build();
    }

    @Transactional(readOnly = true)
    public String exportarCsvTceAdmin(String ipOrigem) {
        exigirAdmin("A exportação governamental massiva para o TCE é prerrogativa exclusiva do perfil ADMIN.");
        StringBuilder sb = new StringBuilder("codigo,nome,natureza,status,nivel_risco,planos_salvaguarda\n");
        List<Salvaguarda> planos = salvaguardaRepository != null ? salvaguardaRepository.findAll() : Collections.emptyList();
        for (BemCultural bem : bemRepository.findAll()) {
            String risco = bem.getDadosEspecificos() != null && bem.getDadosEspecificos().get("nivelRisco") != null
                    ? String.valueOf(bem.getDadosEspecificos().get("nivelRisco"))
                    : "REGULAR";
            long qtdPlanos = planos.stream()
                    .filter(s -> s.getBemCultural() != null && s.getBemCultural().getId().equals(bem.getId()))
                    .count();
            sb.append(csv(bem.getCodigo())).append(',')
                    .append(csv(bem.getNome())).append(',')
                    .append(csv(bem.getNatureza() != null ? bem.getNatureza().name() : "")).append(',')
                    .append(csv(bem.getStatus())).append(',')
                    .append(csv(risco)).append(',')
                    .append(qtdPlanos).append('\n');
        }
        publicarAuditoria("EXPORTACAO_CSV_TCE_ADMIN", null, Map.of("adminEmail", obterEmailAtual()), ipOrigem);
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportarCsvTransparenciaSanitizadoAdmin(String ipOrigem) {
        exigirAdmin("A exportação sanitizada para o Portal da Transparência é prerrogativa exclusiva do perfil ADMIN.");
        // Exclui coordenadas exatas sensíveis (geom_exata) e bens/processos restritos ou em Segredo de Justiça
        StringBuilder sb = new StringBuilder("codigo,nome,natureza,status,resumo_publico\n");
        for (BemCultural bem : bemRepository.findAll()) {
            if (Boolean.TRUE.equals(bem.getRestrito()) || "SIGILOSA".equalsIgnoreCase(bem.getClassificacao())) {
                continue;
            }
            sb.append(csv(bem.getCodigo())).append(',')
                    .append(csv(bem.getNome())).append(',')
                    .append(csv(bem.getNatureza() != null ? bem.getNatureza().name() : "")).append(',')
                    .append(csv(bem.getStatus())).append(',')
                    .append(csv(bem.getResumoPublico() != null ? bem.getResumoPublico() : "")).append('\n');
        }
        publicarAuditoria("EXPORTACAO_CSV_TRANSPARENCIA_SANITIZADA_ADMIN", null, Map.of("adminEmail", obterEmailAtual()), ipOrigem);
        return sb.toString();
    }

    private String csv(String val) {
        String safe = val == null ? "" : val.replace("\"", "\"\"").replace("\n", " ");
        return "\"" + safe + "\"";
    }

    private void exigirAdmin(String mensagem) {
        if (!"ADMIN".equals(obterPerfilAtual())) {
            throw new AccessDeniedException(mensagem);
        }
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
        return "bi.relatorios@secma.ma.gov.br";
    }

    private void publicarAuditoria(String acao, UUID entidadeId, Map<String, Object> detalhes, String ipOrigem) {
        if (eventPublisher == null) return;
        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("RelatorioBI")
                .entidadeId(entidadeId)
                .acao(acao)
                .dadosNovos(detalhes)
                .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                .build());
    }
}

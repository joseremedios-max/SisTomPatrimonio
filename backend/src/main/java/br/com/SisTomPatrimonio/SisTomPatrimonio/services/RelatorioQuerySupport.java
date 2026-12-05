package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioDTOs;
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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

final class RelatorioQuerySupport {

    private RelatorioQuerySupport() {
    }

    static List<RelatorioDTOs.TemplateRelatorioDTO> criarTemplatesPadrao() {
        List<RelatorioDTOs.TemplateRelatorioDTO> lista = new ArrayList<>();
        lista.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-risco-centro-2026")
                .nome("Imóveis em Risco Crítico — Cruzamento Risco × Vistorias × Processos (2026)")
                .descricao("Visão estratégica unificada para priorização orçamentária da SECMA.")
                .tipoConsulta("RISCO_VISTORIA_PROCESSO")
                .filtros(Map.of("nivelRisco", "CRITICO", "anoReferencia", 2026))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
        lista.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-tce-instrucao-5anos")
                .nome("Monitoramento — Processos de Tombamento em Instrução (> 5 anos)")
                .descricao("Indicador de acompanhamento de prazos e morosidade em processos de proteção.")
                .tipoConsulta("TOMBAMENTO_PARADO_5_ANOS")
                .filtros(Map.of("fase", "EM_INSTRUCAO", "anosMinimos", 5))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
        lista.add(RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id("tpl-salvaguarda-2026")
                .nome("Planos de Salvaguarda Imaterial — Vigências Expirando em 2026")
                .descricao("Planejamento operacional para renovação de fomento e oficinas culturais.")
                .tipoConsulta("SALVAGUARDA_EXPIRANDO")
                .filtros(Map.of("anoReferencia", 2026))
                .oficialAdmin(true)
                .criadoPorEmail("admin@secma.ma.gov.br")
                .atualizadoEm(OffsetDateTime.now().toString())
                .build());
        return lista;
    }

    static void validarEscopoConsulta(String perfil, String tipo) {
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
    }

    static RelatorioDTOs.ResultadoRelatorioDTO montarResultadoConsulta(
            String tipo,
            String perfil,
            RelatorioDTOs.ConsultaRelatorioRequest req,
            BemCulturalRepository bemRepository,
            VistoriaRepository vistoriaRepository,
            ProcessoJudicialRepository processoRepository,
            ProtecaoRepository protecaoRepository,
            SalvaguardaRepository salvaguardaRepository,
            MovimentacaoJudicialRepository movimentacaoRepository) {
        List<String> colunas;
        List<Map<String, Object>> linhas = new ArrayList<>();
        String titulo;
        boolean sanitizado = !"JURIDICO".equals(perfil) && !"ADMIN".equals(perfil);

        switch (tipo) {
            case "PRODUCAO_INDIVIDUAL_CONSULTOR" -> {
                titulo = "Produção Individual de Laudos de Vistoria (" + obterEmailAtual() + ")";
                colunas = List.of("codigo", "bemNome", "status", "nivelRisco", "homologada", "realizadaEm");
                preencherProducaoConsultor(perfil, req, vistoriaRepository, linhas);
            }
            case "TOMBAMENTO_PARADO_5_ANOS" -> {
                titulo = "Monitoramento de Prazos — Processos de Tombamento em Instrução há mais de 5 anos";
                colunas = List.of("numeroProcesso", "bemNome", "fase", "dataAbertura", "anosEmInstrucao");
                preencherTombamentoParado(protecaoRepository, linhas);
            }
            case "SEM_VISTORIA_12_MESES" -> {
                titulo = "Operacional — Bens sem Vistoria Técnica nos Últimos 12 Meses";
                colunas = List.of("codigo", "nome", "natureza", "status", "ultimaVistoria");
                preencherSemVistoria12Meses(bemRepository, vistoriaRepository, linhas);
            }
            case "SALVAGUARDA_EXPIRANDO" -> {
                int anoAlvo = req.getAnoReferencia() != null ? req.getAnoReferencia() : LocalDate.now().getYear();
                titulo = "Planos de Salvaguarda Imaterial Expirando em " + anoAlvo;
                colunas = List.of("bemNome", "planoAcao", "status", "dataPrevisaoFim");
                preencherSalvaguardaExpirando(anoAlvo, salvaguardaRepository, linhas);
            }
            case "SEGREDO_JUSTICA_MOVIMENTACOES" -> {
                titulo = "Relatório Jurídico Sigiloso — Movimentações de Processos em Segredo de Justiça";
                colunas = List.of("numeroCnj", "tribunal", "fase", "dataMovimentacao", "descricaoMovimentacao");
                sanitizado = false;
                preencherSegredoJustica(processoRepository, movimentacaoRepository, linhas);
            }
            case "PROCESSOS_ATIVOS_CNJ" -> {
                titulo = "Processos Judiciais Ativos (Padrão CNJ)";
                colunas = List.of("numeroCnj", "tribunal", "tipoAcao", "fase", "sigilo", "assunto");
                preencherProcessosAtivos(perfil, processoRepository, linhas);
            }
            default -> {
                titulo = "Cruzamento Estratégico — Bens, Risco de Conservação e Vistorias";
                colunas = List.of("codigo", "nome", "natureza", "status", "nivelRisco");
                preencherRiscoVistoriaProcesso(req, bemRepository, linhas);
            }
        }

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

    private static void preencherProducaoConsultor(
            String perfil, RelatorioDTOs.ConsultaRelatorioRequest req,
            VistoriaRepository vistoriaRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherTombamentoParado(
            ProtecaoRepository protecaoRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherSemVistoria12Meses(
            BemCulturalRepository bemRepository, VistoriaRepository vistoriaRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherSalvaguardaExpirando(
            int anoAlvo, SalvaguardaRepository salvaguardaRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherSegredoJustica(
            ProcessoJudicialRepository processoRepository, MovimentacaoJudicialRepository movimentacaoRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherProcessosAtivos(
            String perfil, ProcessoJudicialRepository processoRepository, List<Map<String, Object>> linhas) {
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

    private static void preencherRiscoVistoriaProcesso(
            RelatorioDTOs.ConsultaRelatorioRequest req, BemCulturalRepository bemRepository, List<Map<String, Object>> linhas) {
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

    static String csv(String val) {
        String safe = val == null ? "" : val.replace("\"", "\"\"").replace("\n", " ");
        return "\"" + safe + "\"";
    }

    static void exigirAdmin(String mensagem) {
        if (!"ADMIN".equals(obterPerfilAtual())) {
            throw new AccessDeniedException(mensagem);
        }
    }

    static String obterPerfilAtual() {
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

    static String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "bi.relatorios@secma.ma.gov.br";
    }
}


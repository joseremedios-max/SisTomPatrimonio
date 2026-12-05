package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RelatorioResumoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Salvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.TemplateRelatorio;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MovimentacaoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoJudicialRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.SalvaguardaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.TemplateRelatorioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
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
    private TemplateRelatorioRepository templateRepository;
    private ApplicationEventPublisher eventPublisher;

    private final List<RelatorioDTOs.TemplateRelatorioDTO> templatesOficiais = new CopyOnWriteArrayList<>();

    public RelatorioService(
            BemCulturalRepository bemRepository,
            VistoriaRepository vistoriaRepository,
            ProcessoJudicialRepository processoRepository) {
        this.bemRepository = bemRepository;
        this.vistoriaRepository = vistoriaRepository;
        this.processoRepository = processoRepository;
        this.templatesOficiais.addAll(RelatorioQuerySupport.criarTemplatesPadrao());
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

    @Autowired(required = false)
    public void setTemplateRepository(TemplateRelatorioRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    @Transactional(readOnly = true)
    public RelatorioResumoDTO obterResumoPorPerfil() {
        String perfil = RelatorioQuerySupport.obterPerfilAtual();
        if ("CONSULTOR".equals(perfil)) {
            String email = RelatorioQuerySupport.obterEmailAtual();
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
        if ("CONSULTOR".equals(RelatorioQuerySupport.obterPerfilAtual())) {
            return List.of(RelatorioDTOs.TemplateRelatorioDTO.builder()
                    .id("tpl-consultor-producao")
                    .nome("Minha Produção Individual de Laudos (Faturamento SECMA)")
                    .descricao("Visão restrita aos seus próprios laudos de vistoria enviados e aprovados.")
                    .tipoConsulta("PRODUCAO_INDIVIDUAL_CONSULTOR")
                    .filtros(Map.of("somenteProprios", true))
                    .oficialAdmin(false)
                    .build());
        }
        if (templateRepository != null) {
            garantirTemplatesIniciaisNoBanco();
            return templateRepository.findAllByOrderByAtualizadoEmDesc().stream()
                    .map(this::toTemplateDto)
                    .toList();
        }
        return new ArrayList<>(templatesOficiais);
    }

    @Transactional
    public RelatorioDTOs.TemplateRelatorioDTO criarTemplateAdmin(RelatorioDTOs.TemplateRelatorioDTO dto, String ipOrigem) {
        RelatorioQuerySupport.exigirAdmin("Apenas o perfil ADMIN pode criar templates oficiais globais de BI.");
        OffsetDateTime agora = OffsetDateTime.now();
        String id = "tpl-" + UUID.randomUUID().toString().substring(0, 8);
        if (templateRepository != null) {
            TemplateRelatorio salvo = templateRepository.save(TemplateRelatorio.builder()
                    .id(id)
                    .nome(dto.getNome().trim())
                    .descricao(dto.getDescricao() != null ? dto.getDescricao().trim() : "")
                    .tipoConsulta(dto.getTipoConsulta().trim().toUpperCase())
                    .filtros(dto.getFiltros() != null ? dto.getFiltros() : Map.of())
                    .oficialAdmin(true)
                    .criadoPorEmail(RelatorioQuerySupport.obterEmailAtual())
                    .atualizadoEm(agora)
                    .build());
            publicarAuditoria("CRIACAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", salvo.getId(), "nome", salvo.getNome()), ipOrigem);
            return toTemplateDto(salvo);
        }
        RelatorioDTOs.TemplateRelatorioDTO novo = RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id(id)
                .nome(dto.getNome().trim())
                .descricao(dto.getDescricao() != null ? dto.getDescricao().trim() : "")
                .tipoConsulta(dto.getTipoConsulta().trim().toUpperCase())
                .filtros(dto.getFiltros() != null ? dto.getFiltros() : Map.of())
                .oficialAdmin(true)
                .criadoPorEmail(RelatorioQuerySupport.obterEmailAtual())
                .atualizadoEm(agora.toString())
                .build();
        templatesOficiais.add(0, novo);
        publicarAuditoria("CRIACAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", novo.getId(), "nome", novo.getNome()), ipOrigem);
        return novo;
    }

    @Transactional
    public RelatorioDTOs.TemplateRelatorioDTO editarTemplateAdmin(String id, RelatorioDTOs.TemplateRelatorioDTO dto, String ipOrigem) {
        RelatorioQuerySupport.exigirAdmin("Apenas o perfil ADMIN pode editar templates oficiais globais de BI.");
        if (templateRepository != null) {
            garantirTemplatesIniciaisNoBanco();
            TemplateRelatorio entidade = templateRepository.findById(id)
                    .orElseThrow(() -> new RegraNegocioRunTime("Template de relatório não encontrado."));
            if (dto.getNome() != null && !dto.getNome().isBlank()) entidade.setNome(dto.getNome().trim());
            if (dto.getDescricao() != null) entidade.setDescricao(dto.getDescricao().trim());
            if (dto.getTipoConsulta() != null) entidade.setTipoConsulta(dto.getTipoConsulta().trim().toUpperCase());
            if (dto.getFiltros() != null) entidade.setFiltros(dto.getFiltros());
            entidade.setAtualizadoEm(OffsetDateTime.now());
            TemplateRelatorio salvo = templateRepository.save(entidade);
            publicarAuditoria("EDICAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", id), ipOrigem);
            return toTemplateDto(salvo);
        }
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

    @Transactional
    public void removerTemplateAdmin(String id, String ipOrigem) {
        RelatorioQuerySupport.exigirAdmin("Apenas o perfil ADMIN pode remover templates oficiais globais de BI.");
        if (templateRepository != null) {
            garantirTemplatesIniciaisNoBanco();
            if (!templateRepository.existsById(id)) {
                throw new RegraNegocioRunTime("Template de relatório não encontrado.");
            }
            templateRepository.deleteById(id);
            publicarAuditoria("REMOCAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", id), ipOrigem);
            return;
        }
        boolean removido = templatesOficiais.removeIf(t -> t.getId().equals(id));
        if (!removido) {
            throw new RegraNegocioRunTime("Template de relatório não encontrado.");
        }
        publicarAuditoria("REMOCAO_TEMPLATE_BI_ADMIN", null, Map.of("templateId", id), ipOrigem);
    }

    private void garantirTemplatesIniciaisNoBanco() {
        if (templateRepository == null || templateRepository.count() > 0) return;
        for (RelatorioDTOs.TemplateRelatorioDTO tpl : templatesOficiais) {
            templateRepository.save(TemplateRelatorio.builder()
                    .id(tpl.getId())
                    .nome(tpl.getNome())
                    .descricao(tpl.getDescricao())
                    .tipoConsulta(tpl.getTipoConsulta())
                    .filtros(tpl.getFiltros())
                    .oficialAdmin(Boolean.TRUE.equals(tpl.getOficialAdmin()))
                    .criadoPorEmail(tpl.getCriadoPorEmail())
                    .atualizadoEm(OffsetDateTime.now())
                    .build());
        }
    }

    private RelatorioDTOs.TemplateRelatorioDTO toTemplateDto(TemplateRelatorio t) {
        return RelatorioDTOs.TemplateRelatorioDTO.builder()
                .id(t.getId())
                .nome(t.getNome())
                .descricao(t.getDescricao())
                .tipoConsulta(t.getTipoConsulta())
                .filtros(t.getFiltros() != null ? t.getFiltros() : Map.of())
                .oficialAdmin(Boolean.TRUE.equals(t.getOficialAdmin()))
                .criadoPorEmail(t.getCriadoPorEmail())
                .atualizadoEm(t.getAtualizadoEm() != null ? t.getAtualizadoEm().toString() : null)
                .build();
    }

    @Transactional(readOnly = true)
    public RelatorioDTOs.ResultadoRelatorioDTO executarConsultaDinamica(
            RelatorioDTOs.ConsultaRelatorioRequest req,
            String ipOrigem) {
        String perfil = RelatorioQuerySupport.obterPerfilAtual();
        String tipo = req.getTipoConsulta() != null ? req.getTipoConsulta().trim().toUpperCase() : "";
        RelatorioQuerySupport.validarEscopoConsulta(perfil, tipo);

        RelatorioDTOs.ResultadoRelatorioDTO resultado = RelatorioQuerySupport.montarResultadoConsulta(
                tipo,
                perfil,
                req,
                bemRepository,
                vistoriaRepository,
                processoRepository,
                protecaoRepository,
                salvaguardaRepository,
                movimentacaoRepository
        );
        publicarAuditoria(
                "CONSULTA_RELATORIO_BI_" + perfil,
                null,
                Map.of("tipoConsulta", tipo, "totalRegistros", resultado.getTotalRegistros()),
                ipOrigem
        );
        return resultado;
    }

    @Transactional(readOnly = true)
    public String exportarCsvTceAdmin(String ipOrigem) {
        RelatorioQuerySupport.exigirAdmin("A exportação governamental massiva para o TCE é prerrogativa exclusiva do perfil ADMIN.");
        StringBuilder sb = new StringBuilder("codigo,nome,natureza,status,nivel_risco,planos_salvaguarda\n");
        List<Salvaguarda> planos = salvaguardaRepository != null ? salvaguardaRepository.findAll() : Collections.emptyList();
        for (BemCultural bem : bemRepository.findAll()) {
            String risco = bem.getDadosEspecificos() != null && bem.getDadosEspecificos().get("nivelRisco") != null
                    ? String.valueOf(bem.getDadosEspecificos().get("nivelRisco"))
                    : "REGULAR";
            long qtdPlanos = planos.stream()
                    .filter(s -> s.getBemCultural() != null && s.getBemCultural().getId().equals(bem.getId()))
                    .count();
            sb.append(RelatorioQuerySupport.csv(bem.getCodigo())).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getNome())).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getNatureza() != null ? bem.getNatureza().name() : "")).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getStatus())).append(',')
                    .append(RelatorioQuerySupport.csv(risco)).append(',')
                    .append(qtdPlanos).append('\n');
        }
        publicarAuditoria("EXPORTACAO_CSV_TCE_ADMIN", null, Map.of("adminEmail", RelatorioQuerySupport.obterEmailAtual()), ipOrigem);
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportarCsvTransparenciaSanitizadoAdmin(String ipOrigem) {
        RelatorioQuerySupport.exigirAdmin("A exportação sanitizada para o Portal da Transparência é prerrogativa exclusiva do perfil ADMIN.");
        StringBuilder sb = new StringBuilder("codigo,nome,natureza,status,resumo_publico\n");
        for (BemCultural bem : bemRepository.findAll()) {
            if (Boolean.TRUE.equals(bem.getRestrito()) || "SIGILOSA".equalsIgnoreCase(bem.getClassificacao())) {
                continue;
            }
            sb.append(RelatorioQuerySupport.csv(bem.getCodigo())).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getNome())).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getNatureza() != null ? bem.getNatureza().name() : "")).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getStatus())).append(',')
                    .append(RelatorioQuerySupport.csv(bem.getResumoPublico() != null ? bem.getResumoPublico() : "")).append('\n');
        }
        publicarAuditoria("EXPORTACAO_CSV_TRANSPARENCIA_SANITIZADA_ADMIN", null, Map.of("adminEmail", RelatorioQuerySupport.obterEmailAtual()), ipOrigem);
        return sb.toString();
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

package br.com.SisTomPatrimonio.SisTomPatrimonio.config;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.LocalizacaoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Municipio;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.LocalizacaoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.MunicipioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.VistoriaRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@Component
@Profile("dev")
@Order(2)
public class DevPatrimonyDataInitializer implements CommandLineRunner {

    private final BemCulturalRepository bemRepository;
    private final LocalizacaoBemRepository localizacaoRepository;
    private final MunicipioRepository municipioRepository;
    private final OrganizacaoRepository organizacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final VistoriaRepository vistoriaRepository;
    private final DevPatrimonyDossierSeeder dossierSeeder;

    public DevPatrimonyDataInitializer(
            BemCulturalRepository bemRepository,
            LocalizacaoBemRepository localizacaoRepository,
            MunicipioRepository municipioRepository,
            OrganizacaoRepository organizacaoRepository,
            UsuarioRepository usuarioRepository,
            VistoriaRepository vistoriaRepository,
            DevPatrimonyDossierSeeder dossierSeeder) {
        this.bemRepository = bemRepository;
        this.localizacaoRepository = localizacaoRepository;
        this.municipioRepository = municipioRepository;
        this.organizacaoRepository = organizacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.vistoriaRepository = vistoriaRepository;
        this.dossierSeeder = dossierSeeder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Municipio saoLuis = municipioRepository.findByCodigoIbge("2111300")
                .orElseGet(() -> municipioRepository.save(Municipio.builder()
                        .codigoIbge("2111300")
                        .nome("São Luís")
                        .uf("MA")
                        .build()));
        Municipio alcantara = municipioRepository.findByCodigoIbge("2100204")
                .orElseGet(() -> municipioRepository.save(Municipio.builder()
                        .codigoIbge("2100204")
                        .nome("Alcântara")
                        .uf("MA")
                        .build()));
        Municipio ribamar = municipioRepository.findByCodigoIbge("2111201")
                .orElseGet(() -> municipioRepository.save(Municipio.builder()
                        .codigoIbge("2111201")
                        .nome("São José de Ribamar")
                        .uf("MA")
                        .build()));
        Organizacao organizacao = organizacaoRepository.findByCnpj("00000000000191")
                .orElseGet(() -> organizacaoRepository.save(Organizacao.builder()
                        .nome("Secretaria de Estado da Cultura do Maranhão")
                        .sigla("SECMA")
                        .tipo("ORGAO_PUBLICO")
                        .esfera("ESTADUAL")
                        .cnpj("00000000000191")
                        .email("dev@secma.ma.gov.br")
                        .build()));
        var usuario = usuarioRepository.findByEmail("admin@local.test").orElseThrow();

        Map<String, Municipio> municipios = Map.of(
                "2111300", saoLuis,
                "2100204", alcantara,
                "2111201", ribamar
        );
        for (DevPatrimonySeedCatalog.SeedItem item : DevPatrimonySeedCatalog.itensPublicos()) {
            Municipio mun = municipios.getOrDefault(item.municipioIbge(), saoLuis);
            criarOuEnriquecerBemPublico(item, mun, organizacao, usuario);
        }
        dossierSeeder.seedDossiesIniciais(organizacao);

        var peritoAutor = usuarioRepository.findByEmail("tecnico@local.test").orElse(usuario);
        if (bemRepository.findByCodigo("DEV-MAT-003").isEmpty()) {
            bemRepository.save(BemCultural.builder()
                    .codigo("DEV-MAT-003")
                    .natureza(NaturezaBem.MATERIAL_EDIFICADO.name())
                    .nome("Sobrado Colonial da Rua do Giz nº 214")
                    .resumoPublico("Sobrado pombalino de dois pavimentos e mirante com fachada em azulejos relevados do século XIX.")
                    .descricao("Levantamento cadastral iniciado pelo Perito Arquiteto em campo. Pendente de revisão final e publicação.")
                    .observacoesInternas("Cadastro técnico em andamento — Perito responsável entrou em licença médica antes da homologação final.")
                    .organizacaoResponsavel(organizacao)
                    .criadoPor(peritoAutor)
                    .atualizadoPor(peritoAutor)
                    .classificacao("INTERNA")
                    .status("RASCUNHO")
                    .dadosEspecificos(Map.of(
                            "nivelRisco", "MEDIO",
                            "situacaoConservacao", "REGULAR",
                            "tipologiaArquitetonica", "Sobrado Colonial Pombalino com Mirante",
                            "usoAtual", "Institucional / Cultural",
                            "endereco", "Rua do Giz, nº 214 — Praia Grande, São Luís/MA",
                            "instrumentoProtecao", "Tombamento Estadual e Federal",
                            "processoTombamento", "PROC-SECMA-2026/089",
                            "etapaAtualWizard", 7,
                            "origem", "RASCUNHO_PERITO"
                    ))
                    .build());
        }

        if (bemRepository.findByCodigo("DEV-ARQ-002").isEmpty()) {
            bemRepository.save(BemCultural.builder()
                    .codigo("DEV-ARQ-002")
                    .natureza(NaturezaBem.ARQUEOLOGICO.name())
                    .nome("Sítio Arqueológico Estuarino de Itaqui-Bacanga")
                    .resumoPublico("Sítio arqueológico costeiro com vestígios cerâmicos tupiguarani e concheiros naturais.")
                    .descricao("Levantamento interrompido na Etapa 7 de 10 devido à licença médica súbita do Perito Técnico responsável.")
                    .observacoesInternas("Preenchidas as etapas 1 a 7 (Identificação até Vistorias). Faltam as etapas 8, 9 e 10 para publicação.")
                    .organizacaoResponsavel(organizacao)
                    .criadoPor(peritoAutor)
                    .atualizadoPor(peritoAutor)
                    .classificacao("RESTRITA")
                    .status("EM_PREENCHIMENTO")
                    .dadosEspecificos(Map.of(
                            "etapaAtualWizard", 7,
                            "municipioId", "São Luís",
                            "endereco", "Zona Estuarina do Rio Bacanga — Setor Sul",
                            "latitude", "-2.5712",
                            "longitude", "-44.2689",
                            "tipologiaArquitetonica", "Sambaqui Conquífero e Cerâmico",
                            "instrumentoProtecao", "Cadastro Nacional de Sítios Arqueológicos (CNSA/IPHAN)",
                            "situacaoConservacao", "REGULAR",
                            "nivelRisco", "ALTO",
                            "ultimaVistoria", "2026-10-20"
                    ))
                    .build());
        }

        if (bemRepository.findByCodigo("DEV-ARQ-EXP").isEmpty()) {
            bemRepository.save(BemCultural.builder()
                    .codigo("DEV-ARQ-EXP")
                    .natureza(NaturezaBem.ARQUEOLOGICO.name())
                    .nome("Sítio Arqueológico Experimental (Duplicado ID 1044)")
                    .resumoPublico("Registo experimental criado em duplicidade durante treinamento de campo.")
                    .descricao("Cadastro sem vínculos judiciais, sem tombamento homologado e sem documentos SHA-256 — apto para teste de Exclusão Lógica (Soft Delete).")
                    .organizacaoResponsavel(organizacao)
                    .criadoPor(peritoAutor)
                    .atualizadoPor(peritoAutor)
                    .classificacao("INTERNA")
                    .status("RASCUNHO")
                    .dadosEspecificos(Map.of(
                            "nivelRisco", "BAIXO",
                            "situacaoConservacao", "BOM",
                            "origem", "CADASTRO_DUPLICADO_TESTE"
                    ))
                    .build());
        }

        BemCultural bemSaoLuis = bemRepository.findByCodigo("DEV-MAT-001").orElse(null);
        BemCultural bemAlcantara = bemRepository.findByCodigo("DEV-MAT-002").orElse(null);
        BemCultural bemBacanga = bemRepository.findByCodigo("DEV-ARQ-001").orElse(null);

        if (bemSaoLuis != null && vistoriaRepository.findByCodigo("VIS-2026-001").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-001")
                    .bem(bemSaoLuis)
                    .responsavel(usuario)
                    .organizacao(organizacao)
                    .status("REALIZADA")
                    .situacaoConservacao("BOM")
                    .nivelRisco("BAIXO")
                    .agendadaEm(OffsetDateTime.now().minusDays(15))
                    .realizadaEm(OffsetDateTime.now().minusDays(12))
                    .resumo("Inspeção preventiva nos painéis de azulejaria portuguesa pombalina e beirais cerâmicos da Rua Portugal. Estrutura principal íntegra.")
                    .recomendacao("Realizar limpeza preventiva das calhas pluviais e rejuntamento pontual de 4 peças cerâmicas no cunhal norte.")
                    .patologias(Map.of("itens", List.of(
                            Map.of("tipo", "Desprendimento pontual de esmalte cerâmico", "severidade", "BAIXA", "descricao", "Microfissuras superficiais em 4 azulejos do pavimento térreo.")
                    )))
                    .homologada(true)
                    .homologadaPor(usuario)
                    .homologadaEm(OffsetDateTime.now().minusDays(10))
                    .build());
        }

        if (bemAlcantara != null && vistoriaRepository.findByCodigo("VIS-2026-002").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-002")
                    .bem(bemAlcantara)
                    .responsavel(usuario)
                    .organizacao(organizacao)
                    .status("PLANEJADA")
                    .situacaoConservacao("REGULAR")
                    .nivelRisco("MEDIO")
                    .agendadaEm(OffsetDateTime.now().plusDays(5))
                    .homologada(false)
                    .build());
        }

        if (bemBacanga != null && vistoriaRepository.findByCodigo("VIS-2026-003").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-003")
                    .bem(bemBacanga)
                    .responsavel(usuario)
                    .organizacao(organizacao)
                    .status("REALIZADA")
                    .situacaoConservacao("RUIM")
                    .nivelRisco("ALTO")
                    .agendadaEm(OffsetDateTime.now().minusDays(7))
                    .realizadaEm(OffsetDateTime.now().minusDays(5))
                    .resumo("Constatado avanço de processo erosivo na borda estuarina sul do sambaqui devido à ação das marés de sizígia.")
                    .recomendacao("Instalação imediata de contenção bioengenharia, cercamento perimetral e salvamento arqueológico preventivo.")
                    .patologias(Map.of("itens", List.of(
                            Map.of("tipo", "Erosão talude estuarino", "severidade", "ALTA", "descricao", "Perda de sedimento arqueológico na face sul em extensão de 8 metros."),
                            Map.of("tipo", "Acesso não autorizado", "severidade", "MEDIA", "descricao", "Trilha informal aberta sobre a camada conquífera.")
                    )))
                    .homologada(false)
                    .build());
        }

        if (bemAlcantara != null && vistoriaRepository.findByCodigo("VIS-2026-004").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-004")
                    .bem(bemAlcantara)
                    .responsavel(peritoAutor)
                    .organizacao(organizacao)
                    .status("PLANEJADA")
                    .situacaoConservacao("PRECARIO")
                    .nivelRisco("CRITICO")
                    .agendadaEm(OffsetDateTime.now().plusDays(1))
                    .homologada(false)
                    .build());
        }

        var consultorExterno = usuarioRepository.findByEmail("consultor@local.test").orElse(peritoAutor);
        if (bemAlcantara != null && vistoriaRepository.findByCodigo("VIS-2026-PWA-01").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-PWA-01")
                    .bem(bemAlcantara)
                    .responsavel(consultorExterno)
                    .organizacao(organizacao)
                    .status("EM_ANALISE")
                    .situacaoConservacao("RUIM")
                    .nivelRisco("ALTO")
                    .agendadaEm(OffsetDateTime.now().minusDays(2))
                    .realizadaEm(OffsetDateTime.now().minusHours(6))
                    .resumo("Laudo enviado de campo sem internet via PWA (IndexedDB offline_laudos) em Alcântara. Constatada fissura na parede portante norte e descolamento de peças cerâmicas.")
                    .recomendacao("Aguardando revisão de QA do ADMIN na Matriz de Patologias para reclassificar severidade e consolidar no histórico do bem.")
                    .patologias(Map.of(
                            "sincronizadoPwa", true,
                            "statusSincronizacaoPwa", "EM_REVISAO",
                            "sincronizadoEm", OffsetDateTime.now().minusHours(2).toString(),
                            "itens", List.of(
                                    Map.of("tipo", "Fissura superficial", "severidade", "BAIXA", "descricao", "Trinca diagonal junto à verga de cantaria (avaliar reclassificação para fissura estrutural grave)."),
                                    Map.of("tipo", "Desprendimento de azulejos", "severidade", "ALTA", "descricao", "Perda de aderência da argamassa de cal em 12 peças coloniais.")
                            )
                    ))
                    .homologada(false)
                    .build());
        }

        if (bemAlcantara != null && vistoriaRepository.findByCodigo("VIS-2026-PWA-01-DUP").isEmpty()) {
            vistoriaRepository.save(Vistoria.builder()
                    .codigo("VIS-2026-PWA-01-DUP")
                    .bem(bemAlcantara)
                    .responsavel(consultorExterno)
                    .organizacao(organizacao)
                    .status("EM_ANALISE")
                    .situacaoConservacao("RUIM")
                    .nivelRisco("ALTO")
                    .agendadaEm(OffsetDateTime.now().minusDays(2))
                    .realizadaEm(OffsetDateTime.now().minusHours(6))
                    .resumo("[DUPLICIDADE 3G] Laudo reenviado involuntariamente em duplicidade durante oscilação de rede móvel 3G na travessia de Alcântara.")
                    .recomendacao("Registro duplicado do laudo VIS-2026-PWA-01 — sujeito a descarte auditado pelo Coordenador ADMIN.")
                    .patologias(Map.of(
                            "sincronizadoPwa", true,
                            "statusSincronizacaoPwa", "EM_REVISAO",
                            "duplicidadeDetectada", true,
                            "itens", List.of(
                                    Map.of("tipo", "Fissura superficial", "severidade", "BAIXA", "descricao", "Envio duplicado por reconexão 3G.")
                            )
                    ))
                    .homologada(false)
                    .build());
        }
    }

    private void criarOuEnriquecerBemPublico(
            DevPatrimonySeedCatalog.SeedItem item,
            Municipio municipio,
            Organizacao organizacao,
            br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario usuario) {
        BemCultural bem = bemRepository.findByCodigo(item.codigo()).orElseGet(() -> bemRepository.save(BemCultural.builder()
                .codigo(item.codigo())
                .natureza(item.natureza().name())
                .nome(item.nome())
                .resumoPublico(item.resumoPublico())
                .descricao(item.descricaoCompleta())
                .organizacaoResponsavel(organizacao)
                .criadoPor(usuario)
                .atualizadoPor(usuario)
                .classificacao("PUBLICA")
                .status("PUBLICADO")
                .dadosEspecificos(item.toDadosEspecificos())
                .build()));

        boolean ehSeedAntigo = bem.getDadosEspecificos() != null
                && "SEED_DEV".equals(bem.getDadosEspecificos().get("origem"))
                && (bem.getDadosEspecificos().get("livroTombo") == null
                || bem.getDescricao() == null
                || bem.getDescricao().equals(bem.getResumoPublico()));

        if ("EM_REVISAO".equals(bem.getStatus()) || "RASCUNHO".equals(bem.getStatus())) {
            bem.setStatus("PUBLICADO");
        }
        if (ehSeedAntigo) {
            bem.setResumoPublico(item.resumoPublico());
            bem.setDescricao(item.descricaoCompleta());
            bem.setDadosEspecificos(item.toDadosEspecificos());
            bemRepository.save(bem);
        }

        if (localizacaoRepository.findFirstByBemIdAndPrincipalTrue(bem.getId()).isEmpty()) {
            GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
            Point point = geometryFactory.createPoint(new Coordinate(item.longitude(), item.latitude()));
            localizacaoRepository.save(LocalizacaoBem.builder()
                    .bem(bem)
                    .municipio(municipio)
                    .geom(point)
                    .precisaoM(BigDecimal.valueOf(10))
                    .metodoColeta("SEED_DEV")
                    .datum("WGS84")
                    .epsg(4326)
                    .tipoLocalizacao("PRINCIPAL")
                    .principal(true)
                    .fonte("SisTomPatrimonio dev")
                    .build());
        }
    }
}

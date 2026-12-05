package br.com.SisTomPatrimonio.SisTomPatrimonio.config;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.EventoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Protecao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Salvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.EventoTipo;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusSalvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.EventoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.SalvaguardaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
class DevPatrimonyDossierSeeder {

    private final BemCulturalRepository bemRepository;
    private final ProtecaoRepository protecaoRepository;
    private final EventoBemRepository eventoBemRepository;
    private final SalvaguardaRepository salvaguardaRepository;

    void seedDossiesIniciais(Organizacao secma) {
        bemRepository.findByCodigo("DEV-MAT-001").ifPresent(bem -> {
            garantirProtecao(bem, secma, "PROC-IPHAN-1974/0912-MA", "FEDERAL", "TOMBAMENTO",
                    "Livro Arqueológico, Etnográfico e Paisagístico / Belas Artes", "INS-IPHAN-513", "Fl. 64",
                    "Portaria MEC/IPHAN nº 1974 · Chancela UNESCO (1997)",
                    LocalDate.of(1974, 3, 13),
                    "Conjunto urbano e arquitetônico com perímetro tombado e área de entorno na Ilha de São Luís.");
            garantirEventos(bem, secma, List.of(
                    criarEvento(bem, secma, EventoTipo.INTERVENCAO, (short) 1615,
                            "Traçado Urbano Colonial de Francisco Frias de Mesquita",
                            "Implantação da malha viária ortogonal da cidade histórica sobre a península entre os rios Anil e Bacanga."),
                    criarEvento(bem, secma, EventoTipo.RESTAURO, (short) 1979,
                            "Programa de Preservação e Revitalização da Praia Grande",
                            "Restauração integrada de sobrados azulejados, calçamento em pedra de lioz e infraestrutura da área tombada.")
            ));
        });

        bemRepository.findByCodigo("DEV-MAT-002").ifPresent(bem -> {
            garantirProtecao(bem, secma, "PROC-IPHAN-1948/0396-MA", "FEDERAL", "TOMBAMENTO",
                    "Livro do Tombo Histórico", "INS-IPHAN-026", "Fl. 12",
                    "Processo IPHAN nº 0396-T-48 (Cidade-Monumento Nacional)",
                    LocalDate.of(1948, 12, 22),
                    "Conjunto arquitetônico, urbanístico e ruínas históricas de Alcântara.");
            garantirEventos(bem, secma, List.of(
                    criarEvento(bem, secma, EventoTipo.TOMBAMENTO, (short) 1948,
                            "Elevação a Cidade-Monumento Nacional pelo IPHAN",
                            "Reconhecimento federal da integridade do conjunto urbano e das ruínas de pedra e cal de Alcântara.")
            ));
        });

        bemRepository.findByCodigo("DEV-IMA-001").ifPresent(bem -> {
            garantirProtecao(bem, secma, "PROC-IPHAN-REG-004/2007", "FEDERAL", "REGISTRO",
                    "Livro de Registro das Formas de Expressão", "REG-IPHAN-012", "Fl. 09",
                    "Certidão IPHAN · Decreto nº 3.551/2000 (2007)",
                    LocalDate.of(2007, 6, 18),
                    "Registro como Patrimônio Cultural do Brasil em todo o território maranhense.");
            garantirSalvaguarda(bem, secma,
                    "Plano Estadual de Salvaguarda do Tambor de Crioula",
                    "Apoio contínuo a rodas comunitárias, oficinas de manufatura de tambores afinados a fogo e transmissão entre mestres e coreiras.",
                    BigDecimal.valueOf(180000));
        });

        bemRepository.findByCodigo("DEV-IMA-002").ifPresent(bem -> {
            garantirProtecao(bem, secma, "PROC-IPHAN-REG-022/2011", "INTERNACIONAL", "REGISTRO",
                    "Livro de Registro das Celebrações", "REG-IPHAN-025", "Fl. 31",
                    "Registro IPHAN (2011) · Lista Representativa UNESCO (2019)",
                    LocalDate.of(2011, 8, 30),
                    "Abrange os cinco sotaques tradicionais do Complexo Cultural do Bumba-meu-boi do Maranhão.");
            garantirSalvaguarda(bem, secma,
                    "Fomento aos Barracões de Sotaques e Mestres do Bumba-meu-boi",
                    "Manutenção dos saberes de bordado em canutilho, preparação do couro do boi e ciclo festivo junino.",
                    BigDecimal.valueOf(320000));
        });

        bemRepository.findByCodigo("DEV-ARQ-001").ifPresent(bem ->
            garantirProtecao(bem, secma, "CNSA-MA-00142/IPHAN", "FEDERAL", "TOMBAMENTO",
                    "Livro do Tombo Arqueológico, Etnográfico e Paisagístico", "CNSA-MA-00142", "Cadastro CNSA",
                    "Lei Federal nº 3.924/1961 · Acautelamento Arqueológico",
                    LocalDate.of(1992, 5, 10),
                    "Sítio conquífero estuarino com poligonal e coordenadas exatas protegidas em módulo técnico.")
        );
    }

    private void garantirProtecao(BemCultural bem, Organizacao org, String numProc, String esfera,
                                  String tipo, String livro, String inscricao, String folha,
                                  String ato, LocalDate dataDecisao, String obs) {
        if (!protecaoRepository.findByBemId(bem.getId()).isEmpty()) return;
        protecaoRepository.save(Protecao.builder()
                .bem(bem)
                .organizacao(org)
                .numeroProcesso(numProc)
                .esfera(esfera)
                .tipoProtecao(tipo)
                .fase("HOMOLOGADO")
                .livroTombo(livro)
                .numeroInscricao(inscricao)
                .folha(folha)
                .atoNormativo(ato)
                .dataAbertura(dataDecisao.minusMonths(6))
                .dataDecisao(dataDecisao)
                .vigente(true)
                .observacao(obs)
                .build());
    }

    private void garantirEventos(BemCultural bem, Organizacao org, List<EventoBem> eventos) {
        if (!eventoBemRepository.findByBemCulturalId(bem.getId()).isEmpty()) return;
        eventoBemRepository.saveAll(eventos);
    }

    private EventoBem criarEvento(BemCultural bem, Organizacao org, EventoTipo tipo, short ano,
                                  String titulo, String descricao) {
        return EventoBem.builder()
                .bemCultural(bem)
                .organizacao(org)
                .tipo(tipo)
                .anoInicio(ano)
                .titulo(titulo)
                .descricao(descricao)
                .publico(true)
                .build();
    }

    private void garantirSalvaguarda(BemCultural bem, Organizacao org, String titulo,
                                     String objetivo, BigDecimal orcamento) {
        if (!salvaguardaRepository.findByBemCulturalId(bem.getId()).isEmpty()) return;
        salvaguardaRepository.save(Salvaguarda.builder()
                .bemCultural(bem)
                .organizacaoResponsavel(org)
                .titulo(titulo)
                .versao("v1.0")
                .status(StatusSalvaguarda.EM_EXECUCAO)
                .vigenciaInicio(LocalDate.of(2025, 1, 1))
                .vigenciaFim(LocalDate.of(2027, 12, 31))
                .objetivo(objetivo)
                .orcamento(orcamento)
                .acoes(Map.of("eixos", List.of("Transmissão de Saberes", "Fomento aos Detentores", "Documentação")))
                .build());
    }
}

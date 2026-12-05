package br.com.SisTomPatrimonio.SisTomPatrimonio.config;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class DevPatrimonySeedCatalog {

    record SeedItem(
            String codigo,
            NaturezaBem natureza,
            String nome,
            String municipioNome,
            String municipioIbge,
            double latitude,
            double longitude,
            String risco,
            String resumoPublico,
            String descricaoCompleta,
            String periodoHistorico,
            String tipologia,
            String esferaProtecao,
            String livroTombo,
            String instrumentoProtecao,
            String significanciaCultural
    ) {
        Map<String, Object> toDadosEspecificos() {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("nivelRisco", risco);
            map.put("origem", "SEED_DEV");
            map.put("periodoHistorico", periodoHistorico);
            map.put("tipologia", tipologia);
            map.put("esferaProtecao", esferaProtecao);
            map.put("livroTombo", livroTombo);
            map.put("instrumentoProtecao", instrumentoProtecao);
            map.put("significanciaCultural", significanciaCultural);
            return map;
        }
    }

    private DevPatrimonySeedCatalog() {
    }

    static List<SeedItem> itensPublicos() {
        return List.of(
                new SeedItem(
                        "DEV-MAT-001",
                        NaturezaBem.MATERIAL_EDIFICADO,
                        "Centro Histórico de São Luís",
                        "São Luís",
                        "2111300",
                        -2.53073,
                        -44.30680,
                        "BAIXO",
                        "Conjunto urbano colonial luso-brasileiro com cerca de 3.500 imóveis revestidos por azulejaria histórica na Praia Grande, Desterro e Centro.",
                        "Implantado sobre o traçado ortogonal desenhado pelo engenheiro-mor Francisco Frias de Mesquita no século XVII, o Centro Histórico de São Luís consolidou sua fisionomia arquitetônica entre os séculos XVIII e XIX durante o ciclo agroexportador do algodão e do arroz.\n\n"
                                + "Seus sobrados pombalinos e neoclássicos combinam pedra de cantaria, madeira de lei e fachadas revestidas em azulejos portugueses vidrados, adotados como solução engenhosa de conforto térmico e proteção contra chuvas equatoriais. As ruas calçadas em pedra de lioz, becos e praças preservam a leitura original da cidade portuária colonial.",
                        "Séculos XVII a XIX (1615–1890)",
                        "Conjunto Arquitetônico, Urbanístico e Paisagístico",
                        "Patrimônio Mundial UNESCO (1997) · Federal (IPHAN) · Estadual (SECMA)",
                        "Livro Arqueológico, Etnográfico e Paisagístico · Livro de Belas Artes",
                        "Tombamento Federal IPHAN (1974) · Tombamento Estadual SECMA · Chancela UNESCO (1997)",
                        "Exemplo excepcional de cidade colonial portuguesa adaptada ao clima equatorial, mantendo unidade tipológica em milhares de edificações civis e religiosas integradas à paisagem do Golfão Maranhense."
                ),
                new SeedItem(
                        "DEV-MAT-002",
                        NaturezaBem.MATERIAL_EDIFICADO,
                        "Conjunto Arquitetônico e Urbanístico de Alcântara",
                        "Alcântara",
                        "2100204",
                        -2.40833,
                        -44.41472,
                        "MEDIO",
                        "Cidade-monumento erguida no século XVII na antiga aldeia Tupinambá de Tapuitapera, marcada por ruínas de igrejas, pelourinho e sobrados coloniais.",
                        "Elevada à condição de vila em 1648 e antiga sede da Capitania de Cumã, Alcântara prosperou no século XVIII e início do XIX como reduto da aristocracia agrária maranhense, período em que foram construídos solares de pedra e cal, conventos e largos pavimentados.\n\n"
                                + "Com a retração econômica no fim do Império, parte expressiva do tecido edificado conservou-se em estado de ruína monumental — caso da Igreja Matriz de São Matias e do conjunto em torno da Praça da Matriz — compondo uma paisagem singular entre o casario habitado, o Pelourinho e a baía de São Marcos.",
                        "Séculos XVII a XIX",
                        "Cidade-Monumento, Ruínas Históricas e Conjuntos Urbanos",
                        "Federal (IPHAN · Cidade-Monumento Nacional desde 1948)",
                        "Livro do Tombo Histórico · Livro Arqueológico, Etnográfico e Paisagístico",
                        "Decreto-Lei nº 25/1937 · Processo de Tombamento IPHAN (1948)",
                        "Testemunho íntegro da urbanística colonial na Amazônia atlântica e da transição sócio-econômica da região, articulando ruínas consolidadas, arquitetura religiosa e comunidades tradicionais do entorno."
                ),
                new SeedItem(
                        "DEV-MAT-004",
                        NaturezaBem.MATERIAL_EDIFICADO,
                        "Sítio do Físico (Ruínas Pré-Industriais)",
                        "São Luís",
                        "2111300",
                        -2.56750,
                        -44.27410,
                        "ALTO",
                        "Complexo manufatureiro colonial às margens do igarapé do Coelho no Parque Estadual do Bacanga, com fornos, tanques de curtume e rampa de embarque.",
                        "Instalado entre os fins do século XVIII e o início do século XIX pelo físico-mor Antônio José da Silva Pereira, o Sítio do Físico conformou um dos primeiros complexos pré-industriais do Maranhão fora do núcleo urbano central.\n\n"
                                + "As estruturas remanescentes em alvenaria de pedra argamassada incluem tanques escalonados de beneficiamento de couro, fornos para produção de cal a partir de conchas de sambaquis, canalizações hidráulicas e cais ligado à rede estuarina do rio Bacanga, formando um raro patrimônio onde arquitetura industrial e vestígios arqueológicos se sobrepõem.",
                        "Fins do Século XVIII e Século XIX",
                        "Conjunto Arqueológico e Arquitetura Pré-Industrial",
                        "Federal (IPHAN) · Estadual (SECMA / Parque Estadual do Bacanga)",
                        "Livro Arqueológico, Etnográfico e Paisagístico",
                        "Tombamento IPHAN (1981) · Acautelamento Arqueológico (Lei nº 3.924/1961)",
                        "Documenta a história econômica pré-industrial maranhense, o aproveitamento produtivo dos recursos estuarinos e técnicas construtivas hidráulicas em meio ao manguezal preservado."
                ),
                new SeedItem(
                        "DEV-IMA-001",
                        NaturezaBem.IMATERIAL,
                        "Tambor de Crioula do Maranhão",
                        "São Luís",
                        "2111300",
                        -2.52990,
                        -44.28290,
                        "MEDIO",
                        "Expressão afro-brasileira que une dança circular feminina (punga/umbigada), canto improvisado e parelha de três tambores em louvor a São Benedito.",
                        "Praticado em diferentes regiões maranhenses por comunidades negras rurais e urbanas, o Tambor de Crioula articula música, religiosidade e afirmação identitária em rodas abertas pagas em promessa a São Benedito.\n\n"
                                + "A musicalidade sustenta-se na parelha de três tambores escavados em madeira (grande ou rufador, meião e crivador) afinados a fogo, conduzindo o movimento das coreiras que se revezam no centro da roda por meio da punga (umbigada) ao som das toadas entoadas pelos cantadores.",
                        "Tradição Secular Contínua · Registrada em 2007",
                        "Forma de Expressão Cultural de Matriz Afro-Brasileira",
                        "Federal (IPHAN · Patrimônio Cultural do Brasil)",
                        "Livro de Registro das Formas de Expressão (IPHAN · 2007)",
                        "Decreto nº 3.551/2000 · Plano de Salvaguarda IPHAN / SECMA",
                        "Patrimônio vivo de resistência negra e sociabilidade comunitária no Maranhão, transmitido entre gerações por mestres, tamborzeiros e coreiras."
                ),
                new SeedItem(
                        "DEV-IMA-002",
                        NaturezaBem.IMATERIAL,
                        "Complexo Cultural do Bumba-meu-boi do Maranhão",
                        "São Luís",
                        "2111300",
                        -2.54110,
                        -44.29540,
                        "BAIXO",
                        "Celebração maior do ciclo junino maranhense marcada pelo auto dramático do boi, bordados de veludo e cinco sotaques tradicionais.",
                        "Envolvendo meses de preparação nos barracões comunitários — com a confecção de bordados em canutilhos, miçangas e fios brilhantes sobre o couro do boi — o Complexo Cultural do Bumba-meu-boi culmina nos festejos de junho (São João, São Pedro e São Marçal) com batizados, apresentações em terreiros e despedidas.\n\n"
                                + "A manifestação distingue-se pela diversidade musical e coreográfica de seus cinco sotaques reconhecidos: Matraca (ou da Ilha), Zabumba, Orquestra, Baixada e Costa de Mão, reunindo amos, caboclos de pena, cazumbás, vaqueiros, índias e batalhões percussivos.",
                        "Formação Secular · Registro Nacional (2011) · UNESCO (2019)",
                        "Celebração, Ritual Junino, Saberes Têxteis e Expressão Musical",
                        "Patrimônio Imaterial da Humanidade UNESCO (2019) · Federal (IPHAN)",
                        "Livro de Registro das Celebrações (IPHAN · 2011)",
                        "Decreto nº 3.551/2000 · Comitê Gestor de Salvaguarda IPHAN / SECMA",
                        "Síntese criativa de matrizes indígenas, africanas e ibéricas que mobiliza milhares de brincantes, artesãos e devotos em todo o Maranhão."
                ),
                new SeedItem(
                        "DEV-ARQ-001",
                        NaturezaBem.ARQUEOLOGICO,
                        "Sítio Arqueológico Sambaqui do Bacanga",
                        "São Luís",
                        "2111300",
                        -2.56241,
                        -44.25387,
                        "ALTO",
                        "Sítio pré-colonial estuarino com pacotes estratigráficos de valvas de moluscos, cerâmica e vestígios líticos (localização pública generalizada por lei).",
                        "Localizado no complexo estuarino da bacia do Bacanga, na Ilha de Upaon-Açu, o Sambaqui do Bacanga integra a rede de sítios conquíferos formados por antigas populações pescadoras-coletoras que ocupavam as bordas de manguezais e igarapés.\n\n"
                                + "A matriz arqueológica preserva camadas sucessivas de conchas de sarnambi e ostra, ossos de fauna aquática, instrumentos líticos lascados e fragmentos cerâmicos associados a ocupações pré-coloniais amazônico-litorâneas. Por determinação legal, sua área exata mantém poligonal de proteção restrita ao acesso técnico no SIG.",
                        "Pré-Colonial (Ocupação Estuarina da Ilha do Maranhão)",
                        "Sambaqui Estuarino e Sítio Cerâmico-Conquífero",
                        "Federal (IPHAN · Centro Nacional de Arqueologia)",
                        "Cadastro Nacional de Sítios Arqueológicos (CNSA / IPHAN)",
                        "Lei Federal nº 3.924/1961 · Tombamento Arqueológico Automático",
                        "Arquivo biológico e cultural insubstituível sobre o modo de vida de povos originários costeiros, paleodieta e transformações ambientais da baía do Bacanga."
                ),
                new SeedItem(
                        "DEV-ARQ-003",
                        NaturezaBem.ARQUEOLOGICO,
                        "Sítio Arqueológico Sambaqui do Pindaí",
                        "São José de Ribamar",
                        "2111201",
                        -2.54800,
                        -44.11200,
                        "MEDIO",
                        "Montículo arqueológico litorâneo na costa oriental de Upaon-Açu, com camadas de conchas marinhas, cerâmica e vestígios de antigos pescadores-coletores.",
                        "Registrado na porção leste da Ilha do Maranhão, nas proximidades da enseada do Pindaí, o sítio destaca-se entre os sambaquis costeiros maranhenses pela espessura de suas camadas estratigráficas e pela preservação de material malacológico, fogueiras antrópicas e cerâmica pré-colonial.\n\n"
                                + "As pesquisas arqueológicas desenvolvidas na área contribuem para reconstituir antigas linhas de costa do Golfão Maranhense e as redes de circulação entre grupos ceramistas de tradição Mina e Tupiguarani. As coordenadas exibidas ao cidadão são generalizadas em nível municipal para evitar vandalismo e escavação clandestina.",
                        "Pré-Colonial (Holoceno Recente · Golfão Maranhense)",
                        "Sambaqui Litorâneo e Sítio Multi-ocupacional",
                        "Federal (IPHAN · Lei nº 3.924/1961)",
                        "Livro Arqueológico, Etnográfico e Paisagístico · CNSA / IPHAN",
                        "Lei Federal nº 3.924/1961 · Portaria IPHAN de Acautelamento",
                        "Referência científica chave da arqueologia costeira maranhense e do litoral amazônico oriental, exigindo monitoramento contínuo contra avanço urbano e erosão marinha."
                )
        );
    }
}


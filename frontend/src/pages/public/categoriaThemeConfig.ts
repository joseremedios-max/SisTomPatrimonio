import type { NaturezaBem } from '../../types/dtos';

export interface PilarTematico {
  livro: string;
  descricao: string;
}

export interface CategoriaThemeConfig {
  badge: string;
  subtituloHero: string;
  gradienteHero: string;
  placeholderBusca: string;
  pilares: PilarTematico[];
}

export const CATEGORIA_THEMES: Record<NaturezaBem, CategoriaThemeConfig> = {
  MATERIAL_EDIFICADO: {
    badge: 'Tombamento Material, Arquitetura & Conjuntos Urbanos',
    subtituloHero:
      'Conjuntos históricos urbanos, casarões azulejados, ruínas pré-industriais, igrejas e fortes acautelados no Maranhão pelo IPHAN, SECMA e UNESCO.',
    gradienteHero: 'bg-gradient-to-br from-[#0B2239] via-[#173D5C] to-[#0F2C3D]',
    placeholderBusca:
      'Buscar bem material (ex.: Centro Histórico de São Luís, Alcântara, Sítio do Físico)...',
    pilares: [
      {
        livro: 'Livro de Belas Artes',
        descricao:
          'Conjuntos urbanos com azulejaria pombalina, sobrados coloniais e edifícios de valor artístico excepcional.',
      },
      {
        livro: 'Livro Histórico',
        descricao:
          'Marcos da formação urbana maranhense, pelourinhos, câmaras e testemunhos do ciclo agroexportador.',
      },
      {
        livro: 'Paisagístico & Ruínas',
        descricao:
          'Cidades-monumento como Alcântara e complexos pré-industriais integrados a bacias e manguezais.',
      },
      {
        livro: 'Chancela UNESCO & IPHAN',
        descricao:
          'Proteção federal pelo Decreto-Lei nº 25/1937 e monitoramento contínuo de conservação e risco.',
      },
    ],
  },
  IMATERIAL: {
    badge: 'Memória Viva, Mestres & Salvaguarda Cultural',
    subtituloHero:
      'Celebrações, toques de tambor, sotaques do Bumba-meu-boi e saberes tradicionais que formam a identidade viva do povo maranhense, acompanhados por Planos de Salvaguarda.',
    gradienteHero: 'bg-gradient-to-br from-[#2B0912] via-[#5C1624] to-[#0F2C3D]',
    placeholderBusca:
      'Buscar manifestação imaterial (ex.: Tambor de Crioula, Bumba-meu-boi)...',
    pilares: [
      {
        livro: 'Livro dos Saberes',
        descricao:
          'Conhecimentos e modos de fazer enraizados no cotidiano das comunidades maranhenses.',
      },
      {
        livro: 'Livro das Celebrações',
        descricao:
          'Rituais, festas do ciclo junino, Bumba-meu-boi, Divino Espírito Santo e cortejos.',
      },
      {
        livro: 'Formas de Expressão',
        descricao:
          'Toques de Tambor de Crioula, matracas, toadas, danças de roda e artes gráficas.',
      },
      {
        livro: 'Livro dos Lugares',
        descricao:
          'Terreiros, barracões de sotaques, praças e mercados de sociabilidade tradicional.',
      },
    ],
  },
  ARQUEOLOGICO: {
    badge: 'Arqueologia, Sambaquis & Proteção Científica',
    subtituloHero:
      'Sítios pré-coloniais, sambaquis da Ilha do Maranhão e vestígios materiais protegidos pela Lei nº 3.924/1961 com curadoria científica do IPHAN e da SECMA.',
    gradienteHero: 'bg-gradient-to-br from-[#062319] via-[#0F3D2C] to-[#0B1F2E]',
    placeholderBusca:
      'Buscar sítio arqueológico ou município (ex.: Sambaqui, Bacanga, Pindaí)...',
    pilares: [
      {
        livro: 'Sambaquis Estuarinos',
        descricao:
          'Montículos pré-coloniais compostos por conchas, cerâmicas e vestígios de pescadores-coletores.',
      },
      {
        livro: 'Arqueologia Histórica',
        descricao:
          'Fundações coloniais, engenhos de maré e fortificações costeiras dos séculos XVII a XIX.',
      },
      {
        livro: 'Cerâmica Pré-Colonial',
        descricao:
          'Tradições ceramistas amazônicas e litorâneas da Ilha do Maranhão e Baixada Maranhense.',
      },
      {
        livro: 'Sigilo Geoespacial (RN03)',
        descricao:
          'Coordenadas sensíveis generalizadas para proteger jazidas não escavadas (Lei nº 3.924/1961).',
      },
    ],
  },
};


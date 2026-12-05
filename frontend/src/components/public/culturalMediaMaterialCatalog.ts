import type { MidiaCuratorialBem } from './culturalMediaTypes';

export const MIDIA_ALCANTARA: MidiaCuratorialBem = {
  imagemCapa: '/mock-media/Casa_da_Câmara_e_Cadeia_Alcântara_MA.jpg',
  panorama360Url: '/mock-media/Conjunto Arquitetônico e Urbanístico de Alcântara360.jpg',
  paletaGradiente: 'from-[#1E293B] via-[#334155] to-[#7C2D12]',
  acentoCor: '#F59E0B',
  etiquetaCuradoria: 'Cidade-Monumento Nacional · Século XVII',
  periodoHistorico: '1648 — Ciclo Colonial Atlântico',
  duracaoVisitaVirtual: 'Tour 360º · 4 Estações Históricas',
  possuiAudioCultural: false,
  audioReferencia: undefined,
  videoReferencia: {
    titulo: 'Documentário: Conjunto Arquitetônico e Urbanístico de Alcântara',
    legenda: 'Registro audiovisual da Casa da Câmara e Cadeia, Largo de São Matias e ruínas históricas.',
    urlNativa: '/mock-media/Conjunto Arquitetônico e Urbanístico de Alcântara.mp4',
    posterUrl: '/mock-media/Casa_da_Câmara_e_Cadeia_Alcântara_MA.jpg',
    iframeUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=-44.422,-2.412,-44.410,-2.402&layer=mapnik',
  },
  streetViewIframeUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-44.420,-2.410,-44.412,-2.404&layer=mapnik',
  padraoSvg: 'alcantara',
  cenas360: [
    {
      id: 'largo-matriz',
      titulo: 'Largo de São Matias e Pelourinho',
      subtitulo: 'Coração cívico e religioso de Alcântara (1648)',
      descricaoCuratorial:
        'Vista panorâmica 360º das ruínas da Igreja Matriz de São Matias em cantaria de lioz, da Casa da Câmara e Cadeia e do Pelourinho colonial preservado.',
      anguloInicial: 35,
      hotspots: [
        {
          angulo: 25,
          altura: 45,
          rotulo: 'Frontispício da Matriz (1648)',
          detalhe: 'Cantaria portuguesa trazida como lastro de navios no século XVII.',
        },
        {
          angulo: 140,
          altura: 55,
          rotulo: 'Pelourinho Histórico',
          detalhe: 'Coluna monolítica símbolo da autonomia municipal colonial.',
        },
        {
          angulo: 260,
          altura: 40,
          rotulo: 'Casa da Câmara e Cadeia',
          detalhe: 'Edifício institucional colonial preservado na praça principal.',
        },
      ],
    },
    {
      id: 'rua-amargura',
      titulo: 'Rua da Amargura e Sobrados Coloniais',
      subtitulo: 'Pavimentação em pedra de cantaria e sacadas em ferro forjado',
      descricaoCuratorial:
        'Eixo urbano histórico que conectava o Porto do Jacaré aos palacetes baronato-imperiais.',
      anguloInicial: 120,
      hotspots: [
        {
          angulo: 85,
          altura: 50,
          rotulo: 'Sacadas Corridas em Ferro',
          detalhe: 'Serralheria artística importada da Europa no século XIX.',
        },
        {
          angulo: 210,
          altura: 60,
          rotulo: 'Calçamento Pé-de-Moleque',
          detalhe: 'Drenagem pluvial original em pedras irregulares.',
        },
      ],
    },
  ],
  galeriaHistorica: [
    {
      titulo: 'Casa da Câmara e Cadeia de Alcântara',
      legenda: 'Arquitetura civil colonial do conjunto tombado de Alcântara — MA.',
      proporcao: 'larga',
      urlImagem: '/mock-media/Casa_da_Câmara_e_Cadeia_Alcântara_MA.jpg',
    },
    {
      titulo: 'Ruínas da Matriz de São Matias em Alcântara',
      legenda: 'Estrutura remanescente em alvenaria de pedra e cal no Largo da Matriz.',
      proporcao: 'alta',
      urlImagem: '/mock-media/Ruinas_de_Alcântara.jpg',
    },
    {
      titulo: 'Sobrados Coloniais do Conjunto Urbanístico',
      legenda: 'Tipologia arquitetônica luso-brasileira sob proteção do IPHAN e SECMA.',
      proporcao: 'quadrada',
      urlImagem: '/mock-media/casarao.png',
    },
  ],
};

export const MIDIA_RUA_DO_GIZ: MidiaCuratorialBem = {
  imagemCapa: '/mock-media/Sobrado Colonial da Rua do Giz nº 214.jpg',
  panorama360Url: '/mock-media/Centro Histórico de São Luís360.jpg',
  paletaGradiente: 'from-[#0B1F2E] via-[#133A54] to-[#1E293B]',
  acentoCor: '#F59E0B',
  etiquetaCuradoria: 'Arquitetura Civil Pombalina · Praia Grande',
  periodoHistorico: 'Século XIX — Centro Histórico de São Luís',
  duracaoVisitaVirtual: 'Tour 360º · Fachada Azulejada e Mirante',
  possuiAudioCultural: false,
  audioReferencia: undefined,
  videoReferencia: {
    titulo: 'Documentário: Sobrado Colonial da Rua do Giz nº 214 e Entorno',
    legenda: 'Registro técnico das fachadas em azulejos relevados e cantaria de lioz.',
    urlNativa: '/mock-media/Centro Histórico de São Luís.mp4',
    posterUrl: '/mock-media/Sobrado Colonial da Rua do Giz nº 214.jpg',
    iframeUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.532,-44.302,-2.526&layer=mapnik',
  },
  streetViewIframeUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.532,-44.302,-2.526&layer=mapnik',
  padraoSvg: 'azulejo',
  cenas360: [
    {
      id: 'rua-do-giz',
      titulo: 'Rua do Giz e Fachada em Azulejos Relevados',
      subtitulo: 'Sobrado pombalino de dois pavimentos e mirante tradicional',
      descricaoCuratorial:
        'Inspeção 360º da fachada revestida em azulejaria oitocentista e vãos em cantaria na Rua do Giz.',
      anguloInicial: 45,
      hotspots: [
        {
          angulo: 45,
          altura: 45,
          rotulo: 'Fachada em Azulejos Relevados',
          detalhe: 'Revestimento cerâmico original do século XIX.',
        },
      ],
    },
  ],
  galeriaHistorica: [
    {
      titulo: 'Sobrado Colonial da Rua do Giz nº 214',
      legenda: 'Vista frontal do sobrado pombalino com mirante na Praia Grande.',
      proporcao: 'larga',
      urlImagem: '/mock-media/Sobrado Colonial da Rua do Giz nº 214.jpg',
    },
    {
      titulo: 'Sobrados Azulejados da Praia Grande (São Luís)',
      legenda: 'Conjunto arquitetônico contínuo no entorno da Rua do Giz.',
      proporcao: 'alta',
      urlImagem: '/mock-media/Sobrados Azulejados da Praia Grande (São Luís).jpg',
    },
    {
      titulo: 'Casarão Colonial Pombalino',
      legenda: 'Poligonal de tombamento federal e estadual.',
      proporcao: 'quadrada',
      urlImagem: '/mock-media/casarao.png',
    },
  ],
};

export const MIDIA_SAO_LUIS_PADRAO: MidiaCuratorialBem = {
  imagemCapa: '/mock-media/Centro Histórico de São Luís.jpg',
  panorama360Url: '/mock-media/Centro Histórico de São Luís360.jpg',
  paletaGradiente: 'from-[#0B1F2E] via-[#133A54] to-[#065F46]',
  acentoCor: '#F59E0B',
  etiquetaCuradoria: 'Patrimônio Mundial UNESCO · Conjunto Arquitetônico Colonial',
  periodoHistorico: 'Séculos XVIII e XIX · Praia Grande & Desterro',
  duracaoVisitaVirtual: 'Tour 360º · Rua Portugal, Trapiche e Azulejaria',
  possuiAudioCultural: false,
  audioReferencia: undefined,
  videoReferencia: {
    titulo: 'Documentário: Centro Histórico de São Luís e Sobrados Azulejados da Praia Grande',
    legenda: 'Passeio audiovisual pelas fachadas de azulejaria colonial portuguesa de São Luís.',
    urlNativa: '/mock-media/Centro Histórico de São Luís.mp4',
    posterUrl: '/mock-media/Centro Histórico de São Luís.jpg',
    iframeUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.532,-44.302,-2.526&layer=mapnik',
  },
  streetViewIframeUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.532,-44.302,-2.526&layer=mapnik',
  padraoSvg: 'azulejo',
  cenas360: [
    {
      id: 'rua-portugal',
      titulo: 'Rua Portugal e Fachadas de Azulejaria Portuguesa',
      subtitulo: 'Maior acervo contínuo de azulejos coloniais dos séculos XVIII e XIX na América Latina',
      descricaoCuratorial:
        'Gire em 360º pela Rua Portugal na Praia Grande: observe os sobrados comerciais com térreo em cantaria de lioz e pavimentos superiores revestidos por azulejos relevados e estampilhados.',
      anguloInicial: 40,
      hotspots: [
        {
          angulo: 35,
          altura: 42,
          rotulo: 'Azulejaria de Padrão Tapete (Séc. XIX)',
          detalhe: 'Conforto térmico bioclimático e impermeabilização contra as chuvas equatoriais.',
        },
        {
          angulo: 155,
          altura: 52,
          rotulo: 'Ombreiras em Pedra de Lioz',
          detalhe: 'Calcário nobre da região de Lisboa utilizado nos vãos de verga em arco abatido.',
        },
        {
          angulo: 275,
          altura: 35,
          rotulo: 'Mirante e Beiral em Eira e Beira',
          detalhe: 'Tipologia luso-brasileira de ventilação cruzada nos sobrados maranhenses.',
        },
      ],
    },
    {
      id: 'feirinha-praia-grande',
      titulo: 'Largo do Comércio e Casa das Tulhas',
      subtitulo: 'Antigo entreposto colonial de algodão e arroz do século XIX',
      descricaoCuratorial:
        'Vista 360º do pátio interno e das arcadas históricas que abrigam a cultura alimentar e artesanal ludovicense.',
      anguloInicial: 180,
      hotspots: [
        {
          angulo: 110,
          altura: 48,
          rotulo: 'Arcadas do Mercado Histórico (1861)',
          detalhe: 'Arquitetura civil oitocentista preservada no coração da Praia Grande.',
        },
      ],
    },
  ],
  galeriaHistorica: [
    {
      titulo: 'Centro Histórico de São Luís',
      legenda: 'Vista panorâmica do conjunto arquitetônico colonial tombado pela UNESCO.',
      proporcao: 'larga',
      urlImagem: '/mock-media/Centro Histórico de São Luís.jpg',
    },
    {
      titulo: 'Sobrados Azulejados da Praia Grande (São Luís)',
      legenda: 'Fachadas revestidas em azulejaria colonial portuguesa na Rua Portugal.',
      proporcao: 'alta',
      urlImagem: '/mock-media/Sobrados Azulejados da Praia Grande (São Luís).jpg',
    },
    {
      titulo: 'Casarão Colonial e Cantaria de Lioz',
      legenda: 'Preservação arquitetônica sob tutela da SECMA e IPHAN.',
      proporcao: 'quadrada',
      urlImagem: '/mock-media/casarao.png',
    },
  ],
};


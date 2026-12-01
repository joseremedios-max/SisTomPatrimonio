export interface CenaTour360 {
  id: string;
  titulo: string;
  subtitulo: string;
  descricaoCuratorial: string;
  anguloInicial: number;
  hotspots: {
    angulo: number;
    altura: number;
    rotulo: string;
    detalhe: string;
  }[];
}

export interface FaixaAudioReferencia {
  id: string;
  titulo: string;
  subtitulo: string;
  url: string;
  duracao: string;
}

export interface VideoReferenciaCuratorial {
  titulo: string;
  legenda: string;
  urlNativa: string;
  posterUrl?: string;
  iframeUrl: string;
}

export interface MidiaCuratorialBem {
  imagemCapa: string;
  panorama360Url: string;
  paletaGradiente: string;
  acentoCor: string;
  etiquetaCuradoria: string;
  periodoHistorico: string;
  duracaoVisitaVirtual: string;
  possuiAudioCultural: boolean;
  legendaAudio?: string;
  /** Chave condicional exclusiva para bens de natureza IMATERIAL */
  audioReferencia?: FaixaAudioReferencia[];
  /** Configuração de vídeo nativo (<video>) e embed (<iframe>) */
  videoReferencia: VideoReferenciaCuratorial;
  /** URL para simulação de Iframe 360º / Street View no visualizador panorâmico */
  streetViewIframeUrl: string;
  padraoSvg: 'azulejo' | 'alcantara' | 'tambor' | 'bumba' | 'sambaqui';
  cenas360: CenaTour360[];
  galeriaHistorica: {
    titulo: string;
    legenda: string;
    proporcao: 'larga' | 'alta' | 'quadrada';
    urlImagem: string;
  }[];
}

export function obterMidiaCuratorial(
  codigo?: string,
  natureza?: string,
  nome?: string,
): MidiaCuratorialBem {
  const cod = (codigo || '').toUpperCase();
  const nomeUpper = (nome || '').toUpperCase();
  const isImaterial = natureza === 'IMATERIAL' || cod.includes('IMA');

  const faixasImateriaisPadrao: FaixaAudioReferencia[] = [
    {
      id: 'audio-parelha-a',
      titulo: 'Parelha de Tambores (Coreira, Meião e Crivador)',
      subtitulo: 'Gravação de campo · Polirritmia tradicional afro-maranhense',
      url: '/mock-media/toque-tambor.mp3',
      duracao: '00:04',
    },
    {
      id: 'audio-afinacao-b',
      titulo: 'Afinação a Fogo e Canto de Despedida no Terreiro',
      subtitulo: 'Registro etnomusicológico · Cadência de cravelhas e matracas',
      url: '/mock-media/afinacao-fogo.mp3',
      duracao: '00:04',
    },
  ];

  // 1. Conjunto Arquitetônico e Urbanístico de Alcântara (DEV-MAT-002)
  if (
    cod.includes('MAT-002') ||
    cod.includes('ALC') ||
    nomeUpper.includes('ALCÂNTARA') ||
    nomeUpper.includes('ALCANTARA')
  ) {
    return {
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
  }

  // 2. Sobrado Colonial da Rua do Giz nº 214 (DEV-MAT-003)
  if (cod.includes('MAT-003') || nomeUpper.includes('RUA DO GIZ')) {
    return {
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
  }

  // 3. Complexo Cultural do Bumba-meu-boi do Maranhão (DEV-IMA-002 / DEV-IMA-001 / IMATERIAL)
  if (cod.includes('IMA-001') || cod.includes('IMA-002') || isImaterial || nomeUpper.includes('BUMBA')) {
    return {
      imagemCapa: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg',
      panorama360Url: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão360.jpg',
      paletaGradiente: 'from-[#0F172A] via-[#1E3A8A] to-[#991B1B]',
      acentoCor: '#F59E0B',
      etiquetaCuradoria: 'Patrimônio Cultural Imaterial da Humanidade · UNESCO',
      periodoHistorico: 'Ciclo Junino Maranhense · 5 Sotaques Tradicionais',
      duracaoVisitaVirtual: 'Tour 360º · Terreiro Junino e Bordados de Veludo',
      possuiAudioCultural: true,
      legendaAudio: 'Polirritmia dos Sotaques: Matraca, Pandeirão, Zabumba, Tambor e Orquestra',
      audioReferencia: faixasImateriaisPadrao,
      videoReferencia: {
        titulo: 'Documentário: Complexo Cultural do Bumba-meu-boi do Maranhão',
        legenda: 'Ciclo festivo, bordados de canutilho, toadas e encontro de batalhões em São Luís.',
        urlNativa: '/mock-media/bumba-boi-loop.mp4',
        posterUrl: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg',
        iframeUrl:
          'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.535,-44.298,-2.525&layer=mapnik',
      },
      streetViewIframeUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=-44.310,-2.535,-44.298,-2.525&layer=mapnik',
      padraoSvg: cod.includes('IMA-001') ? 'tambor' : 'bumba',
      cenas360: [
        {
          id: 'terreiro-junino',
          titulo: 'Terreiro de São João e Barracão de Bordado',
          subtitulo: 'Couro do Boi bordado em canutilhos, miçangas e fios de ouro',
          descricaoCuratorial:
            'Navegue pelo terreiro iluminado por bandeirolas e inspecione os detalhes artesanais do couro do boi e chapéus de fita.',
          anguloInicial: 15,
          hotspots: [
            {
              angulo: 45,
              altura: 50,
              rotulo: 'Couro do Boi em Veludo Bordado',
              detalhe: 'Arte têxtil confeccionada manualmente nos barracões comunitários ao longo do ano.',
            },
            {
              angulo: 165,
              altura: 42,
              rotulo: 'Chapéus de Fita e Penas (Caboclos de Pena)',
              detalhe: 'Indumentária monumental multicolorida dos brincantes.',
            },
            {
              angulo: 285,
              altura: 55,
              rotulo: 'Batalhão de Matracas e Pandeirões',
              detalhe: 'Cadência percussiva coletiva que acompanha as toadas do Amo.',
            },
          ],
        },
      ],
      galeriaHistorica: [
        {
          titulo: 'Complexo Cultural do Bumba-meu-boi do Maranhão',
          legenda: 'Bordado de canutilhos no couro do boi e celebração dos sotaques maranhenses.',
          proporcao: 'larga',
          urlImagem: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg',
        },
        {
          titulo: 'Brincantes, Chapéus de Fita e Encontro de Batalhões',
          legenda: 'Expressão popular, indumentária tradicional e percussão nos terreiros de São Luís.',
          proporcao: 'alta',
          urlImagem: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão1.jpeg',
        },
        {
          titulo: 'Bumba-meu-boi — Tradição e Fé',
          legenda: 'Celebração coletiva nos terreiros e largos históricos do Maranhão.',
          proporcao: 'quadrada',
          urlImagem: '/mock-media/bumba meu boi.jpg',
        },
      ],
    };
  }

  // 4. Sítio Arqueológico Experimental / Sítios Arqueológicos (DEV-ARQ-EXP / DEV-ARQ-001 / DEV-ARQ-002 / ARQUEOLOGICO)
  if (
    natureza === 'ARQUEOLOGICO' ||
    cod.includes('ARQ') ||
    nomeUpper.includes('ARQUEOLÓGICO') ||
    nomeUpper.includes('ARQUEOLOGICO')
  ) {
    const ehItaquiBacanga = cod.includes('ARQ-002') || nomeUpper.includes('ITAQUI');
    const capaArqueologica = ehItaquiBacanga
      ? '/mock-media/Sítio Arqueológico Estuarino de Itaqui-Bacanga.png'
      : '/mock-media/Sítio Arqueológico Experimental-ipatrimonio-São-Luís-Sítio-do-Físico.jpg';

    return {
      imagemCapa: capaArqueologica,
      panorama360Url: '/mock-media/Sítio Arqueológico Experimental360.jpg',
      paletaGradiente: 'from-[#1C1917] via-[#292524] to-[#065F46]',
      acentoCor: '#34D399',
      etiquetaCuradoria: 'Acautelamento Arqueológico Federal · Lei nº 3.924/1961',
      periodoHistorico: 'Arqueologia Histórica e Pré-Colonial Estuarina · São Luís',
      duracaoVisitaVirtual: 'Inspeção de Estruturas & Estratigrafia 360º',
      possuiAudioCultural: false,
      audioReferencia: undefined,
      videoReferencia: {
        titulo: 'Inspeção Científica: Sítio Arqueológico Experimental e Estuário do Bacanga',
        legenda: 'Documentação arqueológica das estruturas do Sítio do Físico e sambaquis estuarinos.',
        urlNativa: '/mock-media/Sítio Arqueológico Experimental.mp4',
        posterUrl: capaArqueologica,
        iframeUrl:
          'https://www.openstreetmap.org/export/embed.html?bbox=-44.320,-2.565,-44.290,-2.540&layer=mapnik',
      },
      streetViewIframeUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=-44.320,-2.565,-44.290,-2.540&layer=mapnik',
      padraoSvg: 'sambaqui',
      cenas360: [
        {
          id: 'sambaqui-estratigrafia',
          titulo: 'Sítio Arqueológico Experimental — Estruturas e Estratigrafia',
          subtitulo: 'Reconstrução educativa com preservação do sigilo de coordenadas exatas',
          descricaoCuratorial:
            'Visualização 360º interpretativa das estruturas arqueológicas do Sítio do Físico e camadas estuarinas do Bacanga.',
          anguloInicial: 50,
          hotspots: [
            {
              angulo: 75,
              altura: 58,
              rotulo: 'Estruturas do Sítio do Físico',
              detalhe: 'Remanescentes construtivos e tanques de curtume de importância arqueológica nacional.',
            },
            {
              angulo: 200,
              altura: 46,
              rotulo: 'Estratigrafia Estuarina de Itaqui-Bacanga',
              detalhe: 'Camadas malacológicas e vestígios cerâmicos pré-coloniais catalogados.',
            },
          ],
        },
      ],
      galeriaHistorica: [
        {
          titulo: 'Sítio Arqueológico Experimental — Sítio do Físico (São Luís)',
          legenda: 'Conjunto arqueológico e estruturas históricas acauteladas em São Luís — MA.',
          proporcao: 'larga',
          urlImagem: '/mock-media/Sítio Arqueológico Experimental-ipatrimonio-São-Luís-Sítio-do-Físico.jpg',
        },
        {
          titulo: 'Sítio Arqueológico Estuarino de Itaqui-Bacanga',
          legenda: 'Vestígios arqueológicos e estratigrafia costeira na bacia do Rio Bacanga.',
          proporcao: 'alta',
          urlImagem: '/mock-media/Sítio Arqueológico Estuarino de Itaqui-Bacanga.png',
        },
        {
          titulo: 'Estruturas e Ruínas Históricas Acauteladas',
          legenda: 'Preservação de alvenarias e fundações seculares sob tutela do IPHAN e SECMA.',
          proporcao: 'quadrada',
          urlImagem: '/mock-media/Ruinas_de_Alcântara.jpg',
        },
      ],
    };
  }

  // 5. Padrão Material Edificado / Centro Histórico de São Luís (DEV-MAT-001)
  return {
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
}

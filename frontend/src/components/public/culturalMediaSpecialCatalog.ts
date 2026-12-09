import { FAIXAS_IMATERIAIS_PADRAO, type MidiaCuratorialBem } from './culturalMediaTypes';

export function criarMidiaImaterial(padraoSvg: 'tambor' | 'bumba'): MidiaCuratorialBem {
  return {
    imagemCapa: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg',
    panorama360Url: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão360.jpg',
    paletaGradiente: 'from-[#15191A] via-[#1F5A60] to-[#93432A]',
    acentoCor: '#9C7A37',
    etiquetaCuradoria: 'Patrimônio Cultural Imaterial da Humanidade · UNESCO',
    periodoHistorico: 'Ciclo Junino Maranhense · 5 Sotaques Tradicionais',
    duracaoVisitaVirtual: 'Tour 360º · Terreiro Junino e Bordados de Veludo',
    possuiAudioCultural: true,
    legendaAudio: 'Polirritmia dos Sotaques: Matraca, Pandeirão, Zabumba, Tambor e Orquestra',
    audioReferencia: FAIXAS_IMATERIAIS_PADRAO,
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
    padraoSvg,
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

export function criarMidiaArqueologica(ehItaquiBacanga: boolean): MidiaCuratorialBem {
  const capaArqueologica = ehItaquiBacanga
    ? '/mock-media/Sítio Arqueológico Estuarino de Itaqui-Bacanga.png'
    : '/mock-media/Sítio Arqueológico Experimental-ipatrimonio-São-Luís-Sítio-do-Físico.jpg';

  return {
    imagemCapa: capaArqueologica,
    panorama360Url: '/mock-media/Sítio Arqueológico Experimental360.jpg',
    paletaGradiente: 'from-[#232826] via-[#232826] to-[#355C39]',
    acentoCor: '#9DB8B6',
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


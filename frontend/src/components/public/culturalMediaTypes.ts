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

export const FAIXAS_IMATERIAIS_PADRAO: FaixaAudioReferencia[] = [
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


import { useRef, useState } from 'react';
import type { FaixaAudioReferencia, VideoReferenciaCuratorial } from './culturalMedia';
import {
  IconPause,
  IconPlay,
  IconTamborCrioula,
  IconVideoCamera,
  LogoGovernoPlaceholder,
} from '../icons/SipmaIcons';

/**
 * PASSO 2 & 5: Componente de Imagem de Galeria com Skeleton de Rede Lenta (3G)
 * e Substituição Automática (onError) pelo LogoGovernoPlaceholder.
 */
export function ImagemCuratorialComFallback({
  urlImagem,
  titulo,
  legenda,
  indice,
  simulandoRedeLenta = false,
}: {
  urlImagem: string;
  titulo: string;
  legenda: string;
  indice: number;
  simulandoRedeLenta?: boolean;
}) {
  const [carregando, setCarregando] = useState(true);
  const [falhaCarregamento, setFalhaCarregamento] = useState(false);

  const exibirSkeleton = simulandoRedeLenta || (carregando && !falhaCarregamento);

  return (
    <figure className="mm-figura">
      <div className="mm-figura-img">
        {exibirSkeleton && (
          <div
            data-testid={`skeleton-imagem-${indice}`}
            aria-label="Carregando imagem…"
            className="mm-carregando claro"
          >
            <span className="mm-spinner" aria-hidden="true" />
            <span>Carregando imagem…</span>
          </div>
        )}

        {falhaCarregamento ? (
          <LogoGovernoPlaceholder
            titulo={titulo}
            subtitulo="Imagem original indisponível — exibindo o selo institucional SECMA/IPHAN."
          />
        ) : (
          <img
            src={urlImagem}
            alt={titulo}
            loading="lazy"
            onLoad={() => setCarregando(false)}
            onError={() => {
              setCarregando(false);
              setFalhaCarregamento(true);
            }}
            className={exibirSkeleton ? 'oculta' : ''}
          />
        )}
      </div>

      <figcaption>
        <span className="mono mm-figura-num">
          Registro {String(indice + 1).padStart(2, '0')}
          {falhaCarregamento && <span className="mm-tag">Imagem indisponível</span>}
        </span>
        <strong>{titulo}</strong>
        <span className="mm-figura-leg">{legenda}</span>
      </figcaption>
    </figure>
  );
}

/**
 * PASSO 3 & 5: Player de Áudio Condicional para Patrimônio Imaterial.
 * - Renderiza APENAS se audioReferencia existir e tiver faixas.
 * - Garante exclusão mútua: dar Play no Áudio B pausa automaticamente o Áudio A.
 */
export function PlayerAudioImaterial({
  audioReferencia,
  simulandoRedeLenta = false,
}: {
  audioReferencia?: FaixaAudioReferencia[];
  simulandoRedeLenta?: boolean;
}) {
  const [faixaTocandoId, setFaixaTocandoId] = useState<string | null>(null);
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});

  // Renderização Condicional Estrita: se não houver audioReferencia (ex.: Material Edificado), não renderiza nada
  if (!audioReferencia || audioReferencia.length === 0) {
    return null;
  }

  const pausarOutrosAudios = (idAtivo: string) => {
    Object.entries(audioRefs.current).forEach(([id, elementoAudio]) => {
      if (id !== idAtivo && elementoAudio && !elementoAudio.paused) {
        elementoAudio.pause();
      }
    });
  };

  const alternarReproducao = (faixaId: string) => {
    const audioEl = audioRefs.current[faixaId];
    if (!audioEl) return;

    if (faixaTocandoId === faixaId && !audioEl.paused) {
      audioEl.pause();
      setFaixaTocandoId(null);
    } else {
      pausarOutrosAudios(faixaId);
      setFaixaTocandoId(faixaId);
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Em ambientes headless/testes onde play() pode ser simulado, mantém o estado visual sincronizado
        });
      }
    }
  };

  const handleNativePlay = (faixaId: string) => {
    pausarOutrosAudios(faixaId);
    setFaixaTocandoId(faixaId);
  };

  const handleNativePause = (faixaId: string) => {
    setFaixaTocandoId((atual) => (atual === faixaId ? null : atual));
  };

  return (
    <section
      data-testid="secao-player-audio-imaterial"
      aria-label="Acervo sonoro do patrimônio imaterial"
      className="mm-card"
    >
      <header className="mm-head">
        <div className="mm-head-txt">
          <span className="caps mm-kicker">
            <IconTamborCrioula size={14} />
            Acervo sonoro · patrimônio imaterial
          </span>
          <h3>Escuta e paisagem sonora</h3>
        </div>
        <span className="mm-tag">Uma faixa por vez</span>
      </header>

      <div className="mm-corpo">
        {simulandoRedeLenta && (
          <div data-testid="skeleton-audio-3g" className="mm-aviso">
            <span className="mm-spinner sm" aria-hidden="true" />
            <span>Carregando faixas de áudio (simulação de rede lenta)…</span>
          </div>
        )}

        <div className="mm-faixas">
          {audioReferencia.map((faixa) => {
            const estaTocando = faixaTocandoId === faixa.id;
            return (
              <div key={faixa.id} className={`mm-faixa ${estaTocando ? 'tocando' : ''}`}>
                <div className="mm-faixa-topo">
                  <button
                    type="button"
                    data-testid={`btn-play-pause-${faixa.id}`}
                    aria-label={estaTocando ? `Pausar ${faixa.titulo}` : `Reproduzir ${faixa.titulo}`}
                    onClick={() => alternarReproducao(faixa.id)}
                    className="mm-play"
                  >
                    {estaTocando ? <IconPause size={18} /> : <IconPlay size={18} />}
                  </button>
                  <div>
                    <span className="mono mm-faixa-estado">
                      {estaTocando ? '● Tocando agora' : `Duração · ${faixa.duracao}`}
                    </span>
                    <strong>{faixa.titulo}</strong>
                    <span className="mm-faixa-sub">{faixa.subtitulo}</span>
                  </div>
                </div>

                <audio
                  ref={(el) => {
                    audioRefs.current[faixa.id] = el;
                  }}
                  data-testid={`audio-element-${faixa.id}`}
                  src={faixa.url}
                  controls
                  preload="metadata"
                  onPlay={() => handleNativePlay(faixa.id)}
                  onPause={() => handleNativePause(faixa.id)}
                  onEnded={() => handleNativePause(faixa.id)}
                >
                  Seu navegador não suporta reprodução de áudio.
                </audio>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * PASSO 4 & 5: Componente de Vídeo Nativo (<video controls muted autoPlay>) vs. Iframe Embed (<iframe>)
 * com Skeletons para simulação de Rede Lenta (3G).
 */
export function SecaoVideoPatrimonial({
  videoReferencia,
  simulandoRedeLenta = false,
}: {
  videoReferencia: VideoReferenciaCuratorial;
  simulandoRedeLenta?: boolean;
}) {
  const [modoExibicao, setModoExibicao] = useState<'nativo' | 'iframe'>('nativo');
  const [carregandoMidia, setCarregandoMidia] = useState(false);

  const mostrarSkeleton = simulandoRedeLenta || carregandoMidia;

  return (
    <section aria-label="Documentário e registro audiovisual" className="mm-card">
      <header className="mm-head">
        <div className="mm-head-txt">
          <span className="caps mm-kicker">
            <IconVideoCamera size={14} />
            Registro audiovisual
          </span>
          <h3>{videoReferencia.titulo}</h3>
        </div>

        <div className="mm-seg" role="group" aria-label="Formato do vídeo">
          <button
            type="button"
            onClick={() => setModoExibicao('nativo')}
            aria-pressed={modoExibicao === 'nativo'}
            className={modoExibicao === 'nativo' ? 'active' : ''}
          >
            Vídeo
          </button>
          <button
            type="button"
            onClick={() => setModoExibicao('iframe')}
            aria-pressed={modoExibicao === 'iframe'}
            className={modoExibicao === 'iframe' ? 'active' : ''}
          >
            Player externo
          </button>
        </div>
      </header>

      <div className="mm-video">
        {mostrarSkeleton && (
          <div data-testid="skeleton-video-player" className="mm-carregando">
            <span className="mm-spinner" aria-hidden="true" />
            <strong>Carregando vídeo…</strong>
            <span>O texto da página continua disponível enquanto o vídeo carrega.</span>
          </div>
        )}

        {modoExibicao === 'nativo' ? (
          <video
            key={videoReferencia.urlNativa}
            data-testid="video-nativo-patrimonio"
            src={videoReferencia.urlNativa}
            poster={videoReferencia.posterUrl || '/mock-media/casarao.png'}
            controls
            muted
            autoPlay
            loop
            playsInline
            onLoadStart={() => setCarregandoMidia(true)}
            onLoadedData={() => setCarregandoMidia(false)}
            onCanPlay={() => setCarregandoMidia(false)}
            onError={() => setCarregandoMidia(false)}
          >
            Seu navegador não suporta vídeo HTML5.
          </video>
        ) : (
          <iframe
            data-testid="iframe-video-patrimonio"
            title={videoReferencia.titulo}
            src={videoReferencia.iframeUrl}
            loading="lazy"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>

      <footer className="mm-foot">
        <p>{videoReferencia.legenda}</p>
      </footer>
    </section>
  );
}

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
    <figure className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        {exibirSkeleton && (
          <div
            data-testid={`skeleton-imagem-${indice}`}
            aria-label="Carregando imagem de alta resolução..."
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-200 animate-pulse p-4 text-center"
          >
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0F2C3D] border-t-amber-400" />
            <span className="mt-2 text-[11px] font-semibold text-slate-600">
              Baixando mídia em alta resolução...
            </span>
          </div>
        )}

        {falhaCarregamento ? (
          <LogoGovernoPlaceholder
            titulo={titulo}
            subtitulo="Mídia original indisponível (onError). Substituída pelo selo institucional SECMA/IPHAN."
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
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
              exibirSkeleton ? 'opacity-0' : 'opacity-100'
            }`}
          />
        )}
      </div>

      <figcaption className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Registro #{indice + 1}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
              falhaCarregamento
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-900'
            }`}
          >
            {falhaCarregamento ? 'Fallback onError Ativo' : 'Alta Resolução'}
          </span>
        </div>
        <h3 className="mt-1.5 font-serif text-base font-bold text-slate-900">{titulo}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">{legenda}</p>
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
      aria-label="Acervo Sonoro do Patrimônio Imaterial"
      className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-[#2B0912] via-[#451A03] to-[#0F2C3D] p-7 text-white shadow-xl"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
            <IconTamborCrioula size={26} />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              Fonoteca Digital · Patrimônio Imaterial
            </span>
            <h2 className="font-serif text-2xl font-bold text-white">
              Escuta Curatorial &amp; Paisagem Sonora
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
          Controle de Exclusão Mútua Ativo (1 áudio por vez)
        </span>
      </div>

      {simulandoRedeLenta && (
        <div
          data-testid="skeleton-audio-3g"
          className="mb-4 flex items-center gap-3 rounded-xl border border-amber-400/30 bg-black/30 p-3 text-xs text-amber-200 animate-pulse"
        >
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
          <span>Bufferizando faixas de áudio em conexão 3G simulada...</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {audioReferencia.map((faixa) => {
          const estaTocando = faixaTocandoId === faixa.id;
          return (
            <div
              key={faixa.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                estaTocando
                  ? 'border-amber-400 bg-white/15 shadow-lg'
                  : 'border-white/15 bg-black/25 hover:bg-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase text-amber-300">
                    {estaTocando ? '● Reproduzindo Agora' : `Duração · ${faixa.duracao}`}
                  </span>
                  <h3 className="mt-1 font-serif text-base font-bold text-white">{faixa.titulo}</h3>
                  <p className="mt-0.5 text-xs text-slate-300">{faixa.subtitulo}</p>
                </div>

                <button
                  type="button"
                  data-testid={`btn-play-pause-${faixa.id}`}
                  aria-label={estaTocando ? `Pausar ${faixa.titulo}` : `Reproduzir ${faixa.titulo}`}
                  onClick={() => alternarReproducao(faixa.id)}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold transition focus:outline-none focus:ring-2 focus:ring-white ${
                    estaTocando
                      ? 'bg-amber-400 text-slate-950 shadow-md'
                      : 'bg-white/15 text-white hover:bg-amber-400 hover:text-slate-950'
                  }`}
                >
                  {estaTocando ? <IconPause size={20} /> : <IconPlay size={20} />}
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10">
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
                  className="h-9 w-full opacity-90"
                >
                  Seu navegador não suporta reprodução de áudio nativo HTML5.
                </audio>
              </div>
            </div>
          );
        })}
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
    <section
      aria-label="Documentário e Registro Audiovisual"
      className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
            <IconVideoCamera size={22} />
          </span>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
              Acervo Audiovisual &amp; Streaming Adaptativo
            </span>
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              {videoReferencia.titulo}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setModoExibicao('nativo')}
            aria-pressed={modoExibicao === 'nativo'}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              modoExibicao === 'nativo'
                ? 'bg-[#0F2C3D] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vídeo Nativo (&lt;video&gt;)
          </button>
          <button
            type="button"
            onClick={() => setModoExibicao('iframe')}
            aria-pressed={modoExibicao === 'iframe'}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              modoExibicao === 'iframe'
                ? 'bg-[#0F2C3D] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Player Externo (&lt;iframe&gt;)
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#071520]">
        {mostrarSkeleton && (
          <div
            data-testid="skeleton-video-player"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/90 p-6 text-center text-white animate-pulse"
          >
            <div className="h-10 w-10 animate-spin rounded-full border-3 border-amber-400 border-t-transparent" />
            <p className="mt-3 font-serif text-sm font-bold text-amber-300">
              Carregando stream audiovisual (Simulação 3G / Buffer)...
            </p>
            <p className="mt-1 text-xs text-slate-300">
              O texto da página permanece disponível para leitura imediata enquanto o vídeo é baixado.
            </p>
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
            className="h-72 w-full object-cover sm:h-80"
          >
            Seu navegador não suporta a tag de vídeo HTML5.
          </video>
        ) : (
          <iframe
            data-testid="iframe-video-patrimonio"
            title={videoReferencia.titulo}
            src={videoReferencia.iframeUrl}
            loading="lazy"
            className="h-72 w-full border-0 sm:h-80"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>

      <p className="mt-3 text-xs text-slate-600">{videoReferencia.legenda}</p>
    </section>
  );
}

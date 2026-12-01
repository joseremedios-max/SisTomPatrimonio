import { useRef, useState } from 'react';
import { ReactPhotoSphereViewer, type ViewerAPI } from 'react-photo-sphere-viewer';
import type { MidiaCuratorialBem } from './culturalMedia';
import { IconPinMapa, IconSetaDireita, IconTelaCheia, IconTour360 } from '../icons/SipmaIcons';

interface VisitaVirtual360Props {
  nomeBem: string;
  midia: MidiaCuratorialBem;
  simulandoRedeLenta?: boolean;
  /** Caminho da imagem equirretangular 2:1 (padrão: /mock-media/teste-360.jpg) */
  panoramaUrl?: string;
}

export function VisitaVirtual360({
  nomeBem,
  midia,
  simulandoRedeLenta = false,
  panoramaUrl,
}: VisitaVirtual360Props) {
  const panoramaEfetivo =
    panoramaUrl || midia.panorama360Url || '/mock-media/Centro Histórico de São Luís360.jpg';
  const viewerRef = useRef<ViewerAPI | null>(null);
  const [cenaIndex, setCenaIndex] = useState(0);
  const [angulo, setAngulo] = useState(midia.cenas360[0]?.anguloInicial ?? 45);
  const [zoomNivel, setZoomNivel] = useState(50);
  const [hotspotAtivo, setHotspotAtivo] = useState<number>(0);
  const [audioAtivo, setAudioAtivo] = useState(false);
  const [viewerPronto, setViewerPronto] = useState(false);
  const [modoVisualizador, setModoVisualizador] = useState<'esfera' | 'streetview'>('esfera');

  const cenaAtual = midia.cenas360[cenaIndex] ?? midia.cenas360[0];

  const focarAnguloNoWebGL = (grausYaw: number, zoomAlvo = 58) => {
    setAngulo(grausYaw);
    const radianosYaw = (grausYaw * Math.PI) / 180;
    try {
      viewerRef.current?.animate({
        yaw: radianosYaw,
        pitch: 0,
        zoom: zoomAlvo,
        speed: '3rpm',
      });
    } catch {
      // Caso o WebGL ainda esteja inicializando, atualiza apenas o estado de azimute
    }
  };

  const handleFullscreenManual = () => {
    try {
      viewerRef.current?.toggleFullscreen();
    } catch {
      // Ignora em ambientes sem suporte à Fullscreen API
    }
  };

  const tocarPaisagemSonora = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const agora = ctx.currentTime;

      const notas =
        midia.padraoSvg === 'tambor' || midia.padraoSvg === 'bumba'
          ? [110, 146.83, 110, 164.81, 220, 146.83]
          : [261.63, 329.63, 392.0, 523.25];

      notas.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = midia.padraoSvg === 'tambor' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, agora + idx * 0.22);
        gain.gain.setValueAtTime(0.18, agora + idx * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.001, agora + idx * 0.22 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(agora + idx * 0.22);
        osc.stop(agora + idx * 0.22 + 0.21);
      });

      setAudioAtivo(true);
      window.setTimeout(() => setAudioAtivo(false), 1600);
    } catch {
      // Ignora caso o navegador bloqueie Web Audio
    }
  };

  if (!cenaAtual) return null;

  return (
    <section
      id="visita-360"
      aria-label={`Visita Virtual 360 graus de ${nomeBem}`}
      className="overflow-hidden rounded-3xl border border-slate-200 bg-[#071520] text-white shadow-xl"
    >
      {/* Barra de Topo do Visualizador WebGL 360º */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B1F2E] px-6 py-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <IconTour360 size={16} />
            <span>Motor WebGL 360º Equirretangular · React Photo Sphere Viewer</span>
          </span>
          <h3 className="mt-0.5 font-serif text-xl font-bold text-white">{cenaAtual.titulo}</h3>
          <p className="text-xs text-slate-300">{cenaAtual.subtitulo}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Alternador WebGL Esférico vs. Iframe Mapa */}
          <div className="flex rounded-xl border border-white/15 bg-black/30 p-0.5">
            <button
              type="button"
              onClick={() => setModoVisualizador('esfera')}
              aria-pressed={modoVisualizador === 'esfera'}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                modoVisualizador === 'esfera'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Esfera 3D WebGL
            </button>
            <button
              type="button"
              onClick={() => setModoVisualizador('streetview')}
              aria-pressed={modoVisualizador === 'streetview'}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                modoVisualizador === 'streetview'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Iframe 360º / Mapa
            </button>
          </div>

          {modoVisualizador === 'esfera' &&
            midia.cenas360.length > 1 &&
            midia.cenas360.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCenaIndex(idx);
                  setHotspotAtivo(0);
                  focarAnguloNoWebGL(c.anguloInicial, 50);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  cenaIndex === idx
                    ? 'bg-emerald-400 font-bold text-slate-950'
                    : 'border border-white/20 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                Estação {idx + 1}: {c.titulo.split(' ')[0]}
              </button>
            ))}

          {modoVisualizador === 'esfera' && (
            <button
              type="button"
              onClick={handleFullscreenManual}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <IconTelaCheia size={14} />
              <span>Ecrã Inteiro (Fullscreen)</span>
            </button>
          )}

          {midia.possuiAudioCultural && (
            <button
              type="button"
              onClick={tocarPaisagemSonora}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                audioAtivo
                  ? 'bg-emerald-400 text-slate-950'
                  : 'border border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
              }`}
            >
              {audioAtivo ? 'Reproduzindo Ambiência...' : 'Sintetizar Ambiência'}
            </button>
          )}
        </div>
      </div>

      {/* Container Principal WebGL (ReactPhotoSphereViewer) com Proteção de Scroll e Limites de Zoom */}
      <div
        data-testid="container-panorama-360"
        style={{ touchAction: 'none' }}
        className="relative h-[460px] w-full overflow-hidden bg-[#050E17] select-none"
      >
        {(simulandoRedeLenta || (!viewerPronto && modoVisualizador === 'esfera')) && (
          <div
            data-testid="skeleton-panorama-360"
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/85 p-6 text-center animate-pulse"
          >
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
            <p className="mt-3 font-serif text-sm font-bold text-amber-300">
              Renderizando malha esférica WebGL 2:1 ({panoramaEfetivo})...
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Arraste com o rato ou dedo (touch) para girar em 360º e use o scroll para zoom controlado.
            </p>
          </div>
        )}

        {modoVisualizador === 'streetview' ? (
          <iframe
            data-testid="iframe-360-embed"
            title={`Mapa Panorâmico 360 de ${nomeBem}`}
            src={midia.streetViewIframeUrl}
            loading="lazy"
            className="h-full w-full border-0"
          />
        ) : (
          <ReactPhotoSphereViewer
            key={panoramaEfetivo}
            ref={viewerRef}
            src={panoramaEfetivo}
            height="460px"
            width="100%"
            littlePlanet={false}
            defaultZoomLvl={50}
            minFov={35}
            maxFov={90}
            touchmoveTwoFingers={false}
            mousewheelCtrlKey={false}
            caption={`${nomeBem} — ${cenaAtual.titulo} (SIP-MA · SECMA & IPHAN)`}
            navbar={['zoom', 'move', 'caption', 'fullscreen']}
            lang={{
              zoom: 'Nível de Zoom',
              zoomOut: 'Afastar (Zoom Out)',
              zoomIn: 'Aproximar (Zoom In)',
              moveUp: 'Olhar para cima',
              moveDown: 'Olhar para baixo',
              moveLeft: 'Girar à esquerda',
              moveRight: 'Girar à direita',
              fullscreen: 'Ecrã inteiro (ESC para sair)',
            }}
            onReady={() => {
              setViewerPronto(true);
            }}
            onPositionChange={(lat, lng) => {
              const graus = Math.round(((lng * 180) / Math.PI + 360) % 360);
              setAngulo(graus);
              void lat;
            }}
            onZoomChange={(data) => {
              setZoomNivel(Math.round(data.zoomLevel));
            }}
          />
        )}

        {/* HUD Flutuante Superior sobre o Canvas WebGL */}
        {modoVisualizador === 'esfera' && (
          <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
            <span
              data-testid="indicador-azimute-360"
              className="rounded-full border border-white/20 bg-black/60 px-3.5 py-1 font-mono text-xs text-amber-300 backdrop-blur-md"
            >
              Azimute WebGL: {angulo}º · Zoom: {zoomNivel}% · SIRGAS 2000
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs text-slate-200 backdrop-blur-md">
              <span>Arraste (Drag &amp; Pan) · Roda do rato para Zoom · Botão</span>
              <IconTelaCheia size={13} className="text-amber-300" />
              <span>para Ecrã Inteiro</span>
            </span>
          </div>
        )}
      </div>

      {/* Painel de Pontos de Interesse (Hotspots que rotacionam a câmera WebGL 3D) */}
      <div className="border-t border-white/10 bg-[#091926] p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Pontos de Interesse na Esfera 360º (Clique para direcionar a câmara 3D)
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Textura Equirretangular 2:1: {panoramaEfetivo}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {cenaAtual.hotspots.map((h, idx) => {
            const ativo = hotspotAtivo === idx;
            return (
              <button
                key={h.rotulo}
                type="button"
                onClick={() => {
                  setHotspotAtivo(idx);
                  focarAnguloNoWebGL(h.angulo, 65);
                }}
                className={`rounded-xl border p-4 text-left transition-all ${
                  ativo
                    ? 'border-amber-400 bg-white/10 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                    : 'border-white/15 bg-black/25 hover:border-white/35 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-400">
                    <IconPinMapa size={13} />
                    <span>Ponto {idx + 1} ({h.angulo}º)</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] text-white">
                    {ativo ? (
                      <span>Câmara Focada</span>
                    ) : (
                      <>
                        <span>Girar Câmara 3D</span>
                        <IconSetaDireita size={11} />
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-2 font-serif text-base font-bold text-white">{h.rotulo}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{h.detalhe}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nota Curatorial da Cena */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B1F2E] px-6 py-4 text-xs text-slate-300">
        <p>{cenaAtual.descricaoCuratorial}</p>
        {midia.legendaAudio && (
          <span className="font-medium text-amber-300">{midia.legendaAudio}</span>
        )}
      </div>
    </section>
  );
}

import { useRef, useState } from 'react';
import { ReactPhotoSphereViewer, type ViewerAPI } from 'react-photo-sphere-viewer';
import type { MidiaCuratorialBem } from './culturalMedia';
import { IconPinMapa, IconSetaDireita, IconTelaCheia, IconTour360 } from '../icons/SipmaIcons';

interface VisitaVirtual360Props {
  nomeBem: string;
  midia: MidiaCuratorialBem;
  simulandoRedeLenta?: boolean;
  /** Caminho da imagem equirretangular 2:1 (padrão: panorama do Centro Histórico) */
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
    <section id="visita-360" aria-label={`Visita virtual 360 graus de ${nomeBem}`} className="mm-card">
      <header className="mm-head">
        <div className="mm-head-txt">
          <span className="caps mm-kicker">
            <IconTour360 size={14} />
            Visita virtual 360°
          </span>
          <h3>{cenaAtual.titulo}</h3>
          <p>{cenaAtual.subtitulo}</p>
        </div>

        <div className="mm-head-acoes">
          <div className="mm-seg" role="group" aria-label="Modo de visualização">
            <button
              type="button"
              onClick={() => setModoVisualizador('esfera')}
              aria-pressed={modoVisualizador === 'esfera'}
              className={modoVisualizador === 'esfera' ? 'active' : ''}
            >
              Panorama 360°
            </button>
            <button
              type="button"
              onClick={() => setModoVisualizador('streetview')}
              aria-pressed={modoVisualizador === 'streetview'}
              className={modoVisualizador === 'streetview' ? 'active' : ''}
            >
              Mapa panorâmico
            </button>
          </div>

          {modoVisualizador === 'esfera' && (
            <button type="button" onClick={handleFullscreenManual} className="mm-chip">
              <IconTelaCheia size={13} />
              <span>Tela cheia</span>
            </button>
          )}

          {midia.possuiAudioCultural && (
            <button
              type="button"
              onClick={tocarPaisagemSonora}
              className={`mm-chip ${audioAtivo ? 'active' : ''}`}
              aria-pressed={audioAtivo}
            >
              {audioAtivo ? 'Tocando vinheta…' : 'Vinheta sonora'}
            </button>
          )}
        </div>
      </header>

      {modoVisualizador === 'esfera' && midia.cenas360.length > 1 && (
        <div className="v360-estacoes" role="group" aria-label="Estações do percurso">
          {midia.cenas360.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              title={c.titulo}
              aria-pressed={cenaIndex === idx}
              onClick={() => {
                setCenaIndex(idx);
                setHotspotAtivo(0);
                focarAnguloNoWebGL(c.anguloInicial, 50);
              }}
              className={cenaIndex === idx ? 'active' : ''}
            >
              <span className="v360-estacao-num">{idx + 1}</span>
              <span>{c.titulo}</span>
            </button>
          ))}
        </div>
      )}

      {/* Palco do panorama (ReactPhotoSphereViewer) com proteção de scroll e limites de zoom */}
      <div data-testid="container-panorama-360" style={{ touchAction: 'none' }} className="v360-palco">
        {(simulandoRedeLenta || (!viewerPronto && modoVisualizador === 'esfera')) && (
          <div data-testid="skeleton-panorama-360" className="mm-carregando">
            <span className="mm-spinner" aria-hidden="true" />
            <strong>Carregando panorama 360°…</strong>
            <span>Arraste para girar a vista e use a roda do mouse para aproximar.</span>
          </div>
        )}

        {modoVisualizador === 'streetview' ? (
          <iframe
            data-testid="iframe-360-embed"
            title={`Mapa panorâmico 360 de ${nomeBem}`}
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
            caption={`${nomeBem} — ${cenaAtual.titulo}`}
            navbar={['zoom', 'move', 'caption', 'fullscreen']}
            lang={{
              zoom: 'Zoom',
              zoomOut: 'Afastar',
              zoomIn: 'Aproximar',
              moveUp: 'Olhar para cima',
              moveDown: 'Olhar para baixo',
              moveLeft: 'Girar à esquerda',
              moveRight: 'Girar à direita',
              fullscreen: 'Tela cheia (Esc para sair)',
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

        {modoVisualizador === 'esfera' && (
          <div className="v360-hud">
            <span data-testid="indicador-azimute-360" className="v360-pill mono">
              Direção {angulo}° · Zoom {zoomNivel}%
            </span>
            <span className="v360-pill">Arraste para girar · roda do mouse para zoom</span>
          </div>
        )}
      </div>

      {/* Pontos de interesse (giram a câmera até o ângulo do ponto) */}
      <div className="v360-pois-wrap">
        <div className="caps v360-pois-titulo">Pontos de interesse · clique para girar a câmera</div>
        <div className="v360-pois">
          {cenaAtual.hotspots.map((h, idx) => {
            const ativo = hotspotAtivo === idx;
            return (
              <button
                key={h.rotulo}
                type="button"
                aria-pressed={ativo}
                onClick={() => {
                  setHotspotAtivo(idx);
                  focarAnguloNoWebGL(h.angulo, 65);
                }}
                className={`v360-poi ${ativo ? 'active' : ''}`}
              >
                <span className="v360-poi-meta">
                  <span className="mono">
                    <IconPinMapa size={12} />
                    Ponto {idx + 1} · {h.angulo}°
                  </span>
                  <span className="v360-poi-estado">
                    {ativo ? (
                      'Em foco'
                    ) : (
                      <>
                        Ver <IconSetaDireita size={11} />
                      </>
                    )}
                  </span>
                </span>
                <strong>{h.rotulo}</strong>
                <span className="v360-poi-det">{h.detalhe}</span>
              </button>
            );
          })}
        </div>
      </div>

      <footer className="mm-foot">
        <p>{cenaAtual.descricaoCuratorial}</p>
        {midia.legendaAudio && <span>{midia.legendaAudio}</span>}
      </footer>
    </section>
  );
}

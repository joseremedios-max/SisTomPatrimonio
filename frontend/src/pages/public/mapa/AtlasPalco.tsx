import { MapaMaranhao } from '../../../components/sip/mapa/MapaMaranhao';
import { PinMiniIcon } from '../../../components/sip/mapa/MapPin';
import { PinosAgrupados } from '../../../components/sip/mapa/PinosAgrupados';
import { PreviaBem } from '../../../components/sip/mapa/PreviaBem';
import { NATUREZAS, NATUREZA_META } from '../../../components/sip/natureza';
import type { EstadoAtlas } from './useAtlas';

/** Área do mapa do atlas: carta do Maranhão, marcadores agrupados e sobreposições. */
export function AtlasPalco({ atlas, carregando }: { atlas: EstadoAtlas; carregando: boolean }) {
  const { vista, camadas, ancoras, selecionado, hover } = atlas;
  const escala = vista.zoom < 1.05 ? 'Escala estadual' : vista.zoom < 2.8 ? 'Escala regional' : 'Escala municipal';

  return (
    <div className="atlas-stage">
      <div className="atlas-map">
        <MapaMaranhao
          bare
          escuro
          interactive
          showGraticule
          showCompass={false}
          showLabels={camadas.nomes}
          showCities={camadas.cidades}
          view={vista}
          onViewChange={atlas.mudarVista}
          onBackgroundClick={() => atlas.selecionar(null)}
          renderPins={(k) => (
            <PinosAgrupados
              k={k}
              ancoras={ancoras}
              escala={1.3}
              destaques={[selecionado?.id, hover?.id]}
              onHover={atlas.setHover}
              onPin={atlas.selecionar}
              onGrupo={atlas.abrirGrupo}
            />
          )}
        />
      </div>

      <div className="atlas-stage-head">
        <span>{escala}</span>
        <b>{vista.zoom.toFixed(1)}×</b>
        {vista.zoom > 1.05 && (
          <button type="button" onClick={atlas.enquadrar}>
            Ver estado inteiro
          </button>
        )}
      </div>

      {hover && hover.id !== selecionado?.id && <PreviaBem bem={hover} className="atlas-preview" />}

      <div className="atlas-legend" aria-label="Legenda do mapa">
        {NATUREZAS.map((n) => (
          <span key={n}>
            <PinMiniIcon emblema={NATUREZA_META[n].emblema} tinta={NATUREZA_META[n].tinta} size={20} />
            {NATUREZA_META[n].label}
          </span>
        ))}
        <span>
          <svg width="20" height="20" viewBox="-2.4 -2.4 4.8 4.8" aria-hidden="true">
            <circle r="2.05" fill="#F2E6C6" stroke="#C9A24B" strokeWidth="0.34" />
            <text y="0.62" textAnchor="middle" fontSize="1.75" fontFamily="var(--font-display)" fill="#1E2420">
              3
            </text>
          </svg>
          Bens agrupados
        </span>
      </div>

      <p className="atlas-hint">Role para aproximar · arraste para mover · clique num agrupamento para abri-lo</p>

      {carregando && (
        <div className="atlas-loading" role="status">
          <span className="atlas-spinner" aria-hidden="true" />
          Carregando acervo público…
        </div>
      )}
    </div>
  );
}

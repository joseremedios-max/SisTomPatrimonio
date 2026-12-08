import { useState } from 'react';
import { MapaMaranhao } from '../../../components/sip/mapa/MapaMaranhao';
import { ClusterMiniIcon } from '../../../components/sip/mapa/MapCluster';
import { PinMiniIcon } from '../../../components/sip/mapa/MapPin';
import { PinosAgrupados } from '../../../components/sip/mapa/PinosAgrupados';
import { PreviaBem } from '../../../components/sip/mapa/PreviaBem';
import { VISTA_INICIAL, type VistaMapa } from '../../../components/sip/mapa/vistaMapa';
import { NATUREZAS, NATUREZA_META } from '../../../components/sip/natureza';
import type { EstadoAtlas } from './useAtlas';

/** Área do mapa do atlas: carta do Maranhão, marcadores agrupados e sobreposições. */
export function AtlasPalco({ atlas, carregando }: { atlas: EstadoAtlas; carregando: boolean }) {
  const { camadas, ancoras, selecionado, hover, cameraRef } = atlas;
  // Vista assentada (fim de gesto ou voo): só o palco renderiza de novo, não o painel.
  const [vista, setVista] = useState<VistaMapa>(VISTA_INICIAL);
  const escala = vista.zoom < 1.5 ? 'Escala estadual' : vista.zoom < 3.5 ? 'Escala regional' : 'Escala municipal';

  return (
    <div className="atlas-stage">
      <div className="atlas-map">
        <MapaMaranhao
          interactive
          showGraticule
          showMunicipalities
          showLabels={camadas.nomes}
          showCities={camadas.cidades}
          ref={cameraRef}
          onViewChange={setVista}
          onBackgroundClick={() => atlas.selecionar(null)}
          renderPins={(k, upx, regiao) => (
            <PinosAgrupados
              k={k}
              upx={upx}
              regiao={regiao}
              ancoras={ancoras}
              raio={12}
              nomes
              selecionadoId={selecionado?.id}
              destaques={[hover?.id]}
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
          <button type="button" onClick={() => atlas.enquadrar()}>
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
          <ClusterMiniIcon size={20} />
          Bens próximos (clique para aproximar)
        </span>
      </div>

      <p className="atlas-hint">Role para aproximar · arraste para mover · clique num número para ver os bens</p>

      {carregando && (
        <div className="atlas-loading" role="status">
          <span className="atlas-spinner" aria-hidden="true" />
          Carregando acervo público…
        </div>
      )}
    </div>
  );
}

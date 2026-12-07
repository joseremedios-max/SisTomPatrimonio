import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAcervoPublico } from '../../hooks/useAcervoPublico';
import type { BemCulturalPublicoDTO } from '../../types/dtos';
import { AtlasDetalhe } from './mapa/AtlasDetalhe';
import { PainelCabecalho, PainelFiltros, PainelLista } from './mapa/PainelMapa';
import { useFiltroAcervo } from './mapa/useFiltroAcervo';
import { bemNoRecorte, useMapaSaoLuis } from './saoluis/useMapaSaoLuis';

/**
 * Mapa urbano de São Luís: os bens públicos georreferenciados na Ilha do
 * Maranhão e entorno sobre imagem de satélite ou carta urbana, com o mesmo
 * painel do atlas estadual. Sem parcelas ou matrículas, que o backend não fornece.
 */
export default function SaoLuisPage() {
  const [params] = useSearchParams();
  const { bens: acervo, carregando, erro } = useAcervoPublico();
  const bens = useMemo(() => acervo.filter(bemNoRecorte), [acervo]);
  const filtro = useFiltroAcervo(bens);
  const [hover, setHover] = useState<BemCulturalPublicoDTO | null>(null);

  const visiveis = useMemo(() => new Set(filtro.filtrados.map((b) => b.id)), [filtro.filtrados]);
  const { mapEl, selecionado, selecionar, base, setBase, coords } = useMapaSaoLuis(bens, visiveis, {
    inicial: params.get('bem'),
    destaque: hover?.id,
    onHover: setHover,
  });
  const selBem = filtro.filtrados.find((b) => b.id === selecionado) ?? null;

  return (
    <div
      className="atlas"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && selBem) selecionar(null);
      }}
    >
      <aside className="atlas-side" aria-label="Filtros e bens do mapa urbano">
        <PainelCabecalho
          escala="urbana"
          kicker="Escala urbana"
          titulo="São Luís"
          sub="Ilha do Maranhão e entorno sobre imagem de satélite ou carta urbana."
          stats={[
            { rotulo: 'Bens no recorte', valor: filtro.visiveis.total, de: filtro.total.total },
            { rotulo: 'Municípios', valor: filtro.visiveis.municipios },
            { rotulo: 'Protegidos', valor: filtro.visiveis.protegidos },
          ]}
        />
        {selBem ? (
          <AtlasDetalhe bem={selBem} escalaUrbana onFechar={() => selecionar(null)} />
        ) : (
          <>
            <PainelFiltros filtro={filtro} />
            <PainelLista
              filtro={filtro}
              carregando={carregando}
              erro={erro}
              hoverId={hover?.id}
              onHover={setHover}
              onSelecionar={(b) => selecionar(b.id)}
            />
          </>
        )}
      </aside>

      <div className="slz-map-wrap">
        <div ref={mapEl} className="slz-map" />

        <div className="slz-toolbar">
          <div className="slz-scope">São Luís/MA · Ilha do Maranhão</div>
          <div className="slz-base-toggle" role="group" aria-label="Base cartográfica">
            <button type="button" className={base === 'satelite' ? 'active' : ''} onClick={() => setBase('satelite')} aria-pressed={base === 'satelite'}>
              Satélite
            </button>
            <button type="button" className={base === 'ruas' ? 'active' : ''} onClick={() => setBase('ruas')} aria-pressed={base === 'ruas'}>
              Carta
            </button>
          </div>
        </div>

        <div className="slz-coords" aria-hidden="true">
          {coords ? (
            <>
              lat {coords[0].toFixed(5)} · lon {coords[1].toFixed(5)}
            </>
          ) : (
            <>lat −2.529 · lon −44.305</>
          )}
        </div>

        {carregando && (
          <div className="slz-loading" role="status">
            Carregando base cartográfica…
          </div>
        )}
      </div>
    </div>
  );
}

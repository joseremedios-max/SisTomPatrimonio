import { AtlasDetalhe } from './AtlasDetalhe';
import { PainelCabecalho, PainelFiltros, PainelLista } from './PainelMapa';
import type { EstadoAtlas } from './useAtlas';

interface AtlasPainelProps {
  atlas: EstadoAtlas;
  carregando: boolean;
  erro: boolean;
}

/** Painel lateral do atlas estadual: indicadores, filtros, camadas e lista. */
export function AtlasPainel({ atlas, carregando, erro }: AtlasPainelProps) {
  const { total, visiveis, camadas, setCamadas } = atlas;

  return (
    <aside className="atlas-side" aria-label="Filtros e bens do atlas">
      <PainelCabecalho
        escala="estado"
        kicker="Atlas do patrimônio cultural"
        titulo="Maranhão"
        sub="Bens públicos do acervo SIP-MA posicionados sobre as referências municipais do estado."
        stats={[
          { rotulo: 'Bens no mapa', valor: visiveis.total, de: total.total },
          { rotulo: 'Municípios', valor: visiveis.municipios },
          { rotulo: 'Protegidos', valor: visiveis.protegidos },
        ]}
      />

      {atlas.selecionado ? (
        <AtlasDetalhe bem={atlas.selecionado} onFechar={() => atlas.selecionar(null)} />
      ) : (
        <>
          <PainelFiltros filtro={atlas}>
            <div className="atlas-camadas">
              <label>
                <input type="checkbox" checked={camadas.cidades} onChange={(e) => setCamadas((c) => ({ ...c, cidades: e.target.checked }))} />
                <span>Cidades de referência</span>
              </label>
              <label>
                <input type="checkbox" checked={camadas.nomes} onChange={(e) => setCamadas((c) => ({ ...c, nomes: e.target.checked }))} />
                <span>Rios e estados vizinhos</span>
              </label>
            </div>
          </PainelFiltros>
          <PainelLista
            filtro={atlas}
            carregando={carregando}
            erro={erro}
            hoverId={atlas.hover?.id}
            onHover={atlas.setHover}
            onSelecionar={atlas.selecionar}
          />
        </>
      )}
    </aside>
  );
}

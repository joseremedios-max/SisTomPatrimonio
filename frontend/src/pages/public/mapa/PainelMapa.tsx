import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { tipologiaCurta } from '../../../components/sip/acervo/bemFormat';
import { Icon } from '../../../components/sip/Icon';
import { PinMiniIcon } from '../../../components/sip/mapa/MapPin';
import { NATUREZAS, NATUREZA_META, metaNatureza } from '../../../components/sip/natureza';
import type { FiltroAcervo } from './useFiltroAcervo';

interface CabecalhoProps {
  escala: 'estado' | 'urbana';
  kicker: string;
  titulo: string;
  sub: string;
  stats: { rotulo: string; valor: number; de?: number }[];
}

/** Cabeçalho dos mapas públicos: alternância de escala, título e indicadores. */
export function PainelCabecalho({ escala, kicker, titulo, sub, stats }: CabecalhoProps) {
  return (
    <header className="atlas-head">
      <div className="map-scope-toggle" role="tablist" aria-label="Escala do mapa">
        {escala === 'estado' ? (
          <button type="button" className="active" role="tab" aria-selected="true">Maranhão</button>
        ) : (
          <Link to="/mapa" role="tab" aria-selected="false">Maranhão</Link>
        )}
        {escala === 'urbana' ? (
          <button type="button" className="active" role="tab" aria-selected="true">São Luís</button>
        ) : (
          <Link to="/mapa/sao-luis" role="tab" aria-selected="false">São Luís</Link>
        )}
      </div>
      <span className="caps atlas-kicker">{kicker}</span>
      <h1 className="atlas-title">{titulo}</h1>
      <p className="atlas-sub">{sub}</p>
      <dl className="atlas-stats">
        {stats.map((s) => (
          <div key={s.rotulo}>
            <dt>{s.rotulo}</dt>
            <dd>
              {s.valor}
              {s.de != null && s.de !== s.valor && <small> / {s.de}</small>}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

/** Busca e filtros por natureza, com espaço para controles extras (camadas). */
export function PainelFiltros({ filtro, children }: { filtro: FiltroAcervo; children?: ReactNode }) {
  return (
    <div className="atlas-controls">
      <label className="atlas-field-label" htmlFor="atlas-busca">
        Buscar no mapa
      </label>
      <div className="atlas-search">
        <Icon name="search" size={14} />
        <input
          id="atlas-busca"
          value={filtro.busca}
          onChange={(e) => filtro.setBusca(e.target.value)}
          placeholder="Bem, código, tipologia ou município…"
          autoComplete="off"
        />
        {filtro.busca && (
          <button type="button" className="atlas-clear" onClick={() => filtro.setBusca('')} aria-label="Limpar busca">
            <Icon name="x" size={12} />
          </button>
        )}
      </div>

      <span className="atlas-field-label">Natureza do patrimônio</span>
      <div className="atlas-filtros">
        {NATUREZAS.map((n) => {
          const ativo = !filtro.ocultas.includes(n);
          const m = NATUREZA_META[n];
          return (
            <button
              key={n}
              type="button"
              className={`atlas-filtro ${ativo ? 'active' : ''}`}
              onClick={() => filtro.alternarNatureza(n)}
              aria-pressed={ativo}
            >
              <PinMiniIcon emblema={m.emblema} tinta={m.tinta} size={24} />
              <span className="l">{m.label}</span>
              <span className="n">{filtro.total.porNatureza[n]}</span>
              <span className="atlas-check" aria-hidden="true">
                {ativo && <Icon name="check" size={11} />}
              </span>
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}

interface ListaProps {
  filtro: FiltroAcervo;
  carregando: boolean;
  erro: boolean;
  hoverId?: string | null;
  onHover: (bem: BemCulturalPublicoDTO | null) => void;
  onSelecionar: (bem: BemCulturalPublicoDTO) => void;
}

/** Lista dos bens visíveis agrupada por município, sincronizada com o mapa. */
export function PainelLista({ filtro, carregando, erro, hoverId, onHover, onSelecionar }: ListaProps) {
  const { filtrados, porMunicipio } = filtro;
  return (
    <>
      <div className="atlas-list-head">
        <span>
          {filtrados.length} {filtrados.length === 1 ? 'bem' : 'bens'} · {porMunicipio.length}{' '}
          {porMunicipio.length === 1 ? 'município' : 'municípios'}
        </span>
        {filtro.filtrosAtivos && (
          <button type="button" className="atlas-link" onClick={filtro.limparFiltros}>
            Limpar filtros
          </button>
        )}
      </div>
      <div className="atlas-list">
        {carregando &&
          [0, 1, 2, 3].map((i) => (
            <div key={i} className="atlas-row-skel" aria-hidden="true">
              <span />
              <span />
            </div>
          ))}
        {!carregando && erro && <p className="atlas-empty">Não foi possível carregar o acervo público agora.</p>}
        {!carregando && !erro && filtrados.length === 0 && (
          <div className="atlas-empty">
            <p>Nenhum bem corresponde aos filtros.</p>
            {filtro.filtrosAtivos && (
              <button type="button" className="btn sm" onClick={filtro.limparFiltros}>
                Limpar filtros
              </button>
            )}
          </div>
        )}
        {!carregando &&
          porMunicipio.map((g) => (
            <section key={g.municipio} className="atlas-group">
              <h2 className="atlas-group-head">
                <span>{g.municipio}</span>
                <span className="n">{g.bens.length}</span>
              </h2>
              {g.bens.map((b) => {
                const m = metaNatureza(b.natureza);
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`atlas-row ${hoverId === b.id ? 'hover' : ''}`}
                    onClick={() => onSelecionar(b)}
                    onMouseEnter={() => onHover(b)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(b)}
                    onBlur={() => onHover(null)}
                  >
                    <PinMiniIcon emblema={m.emblema} tinta={m.tinta} size={28} />
                    <span className="atlas-row-body">
                      <span className="atlas-row-name">{b.nome}</span>
                      <span className="atlas-row-meta">
                        {b.codigo} · {tipologiaCurta(b)}
                      </span>
                    </span>
                    <Icon name="chev" size={14} />
                  </button>
                );
              })}
            </section>
          ))}
      </div>
    </>
  );
}

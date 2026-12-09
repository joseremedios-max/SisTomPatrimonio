import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { NATUREZAS, NATUREZA_META } from '../natureza';
import { MapaMaranhao } from './MapaMaranhao';
import { PinMiniIcon } from './MapPin';
import { PinosAgrupados } from './PinosAgrupados';
import { PreviaBem } from './PreviaBem';
import { ancorarBens } from './pinsDoAcervo';

interface ShowcaseProps {
  bens: BemCulturalPublicoDTO[];
  className?: string;
  stats?: { valor: string | number; rotulo: string; destaque?: boolean }[];
}

/** Mapa do acervo da página inicial com prévia do bem ao passar o cursor. */
export function MapaAcervoShowcase({ bens, className = '', stats = [] }: ShowcaseProps) {
  const navigate = useNavigate();
  const [hover, setHover] = useState<BemCulturalPublicoDTO | null>(null);
  const ancoras = useMemo(() => ancorarBens(bens), [bens]);

  return (
    <div className={`home-hero-map ${className}`.trim()}>
      <div className="home-hero-map-stage">
        <MapaMaranhao
          bare
          showChrome={false}
          showNeighbors={false}
          renderPins={(k, upx, regiao) => (
            <PinosAgrupados
              k={k}
              upx={upx}
              regiao={regiao}
              ancoras={ancoras}
              destaques={[hover?.id]}
              onHover={setHover}
              onPin={(bem) => navigate(`/ficha/${bem.codigo}`)}
              onGrupo={() => navigate('/mapa')}
            />
          )}
        />
      </div>

      {hover && <PreviaBem bem={hover} />}

      {stats.length > 0 && (
        <div className="home-hero-stats">
          {stats.map((s) => (
            <div key={s.rotulo} style={{ textAlign: 'right' }}>
              <div className="hero-emphasis" style={{ fontSize: 50, lineHeight: 0.9, color: s.destaque ? 'var(--clay-soft)' : 'var(--gold-soft)' }}>
                {s.valor}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.18em', color: s.destaque ? 'var(--clay-soft)' : '#E8D9AF', textTransform: 'uppercase', marginTop: 8 }}>
                {s.rotulo}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Legenda dos medalhões por natureza do patrimônio. */
export function MapaLegenda({ className = '' }: { className?: string }) {
  return (
    <div className={`home-hero-legend ${className}`.trim()}>
      <div className="between home-hero-legend-head">
        <span className="caps">Legenda</span>
      </div>
      {NATUREZAS.map((n) => (
        <div key={n} className="home-hero-legend-row">
          <PinMiniIcon emblema={NATUREZA_META[n].emblema} tinta={NATUREZA_META[n].tinta} size={24} />
          <span>{NATUREZA_META[n].label}</span>
        </div>
      ))}
    </div>
  );
}

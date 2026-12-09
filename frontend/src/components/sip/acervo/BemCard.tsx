import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../public/culturalMedia';
import { Icon } from '../Icon';
import { STATUS_BADGE, metaNatureza } from '../natureza';
import { primeiroTrecho, rotaFicha, tipologiaCurta } from './bemFormat';

export function BadgeNatureza({ bem }: { bem: BemCulturalPublicoDTO }) {
  const meta = metaNatureza(bem.natureza);
  return (
    <span className={`badge ${meta.badge}`}>
      <span className="dot" />
      {meta.label}
    </span>
  );
}

export function BadgeStatus({ bem }: { bem: BemCulturalPublicoDTO }) {
  const s = STATUS_BADGE[bem.status];
  if (!s) return null;
  return <span className={`badge ${s.badge}`}>{s.label}</span>;
}

/** Card do acervo em grade (protótipo · AcervoScreen). */
export function BemCard({ bem }: { bem: BemCulturalPublicoDTO }) {
  const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
  return (
    <Link to={rotaFicha(bem)} className="card acervo-card">
      <div className="ph-img has-photo" style={{ aspectRatio: '4/3' }} data-label={bem.nome}>
        <img className="ph-photo" src={midia.imagemCapa} alt={bem.nome} loading="lazy" />
      </div>
      <div className="acervo-card-body">
        <div className="acervo-card-badges">
          <BadgeNatureza bem={bem} />
          <BadgeStatus bem={bem} />
        </div>
        <div className="acervo-code">
          {bem.codigo} · {tipologiaCurta(bem)}
        </div>
        <h2 className="acervo-name">{bem.nome}</h2>
        <div className="acervo-place">
          <Icon name="pin" size={12} />
          {bem.municipioNome ?? 'Maranhão'}
        </div>
        <div className="acervo-foot">
          <div>
            <div className="label">Proteção</div>
            <div className="v">{primeiroTrecho(bem.esferaProtecao)}</div>
          </div>
          <div>
            <div className="label">Época</div>
            <div className="v">{primeiroTrecho(bem.periodoHistorico)}</div>
          </div>
          <span className="go" aria-hidden="true">
            <Icon name="arrow" size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}

import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';
import { Icon } from '../../../components/sip/Icon';
import { primeiroTrecho, rotaFicha, tipologiaCurta } from '../../../components/sip/acervo/bemFormat';

/** Grade editorial do patrimônio imaterial (protótipo · ImaterialScreen). */
export function ImaterialGrade({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  return (
    <div className="acervo-grid imaterial-grid" aria-live="polite">
      {bens.map((bem, i) => {
        const destaque = i === 0 && bens.length >= 3;
        const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
        const reconhecimento = primeiroTrecho(bem.esferaProtecao);
        const unesco = /unesco/i.test(bem.esferaProtecao ?? '');
        return (
          <Link key={bem.id} to={rotaFicha(bem)} className={`card acervo-card ${destaque ? 'destaque' : ''}`}>
            <div className="ph-img has-photo" style={{ aspectRatio: destaque ? '1/1' : '16/10' }} data-label={bem.nome}>
              <img className="ph-photo" src={midia.imagemCapa} alt={bem.nome} loading="lazy" />
            </div>
            <div className="acervo-card-body">
              <div className="acervo-code">
                {bem.codigo} · {tipologiaCurta(bem)}
              </div>
              <h2 className="acervo-name">{bem.nome}</h2>
              <div className="acervo-meta-row">
                <span>
                  <Icon name="pin" size={12} />
                  {bem.municipioNome ?? 'Maranhão'}
                </span>
                {bem.periodoHistorico && (
                  <span>
                    <Icon name="calendar" size={12} />
                    {primeiroTrecho(bem.periodoHistorico)}
                  </span>
                )}
              </div>
              {(bem.resumoPublico || bem.descricao) && (
                <p className="acervo-resumo" style={destaque ? undefined : clamp(3)}>
                  {bem.resumoPublico || bem.descricao}
                </p>
              )}
              <div className="acervo-badge-foot">
                <span className={`badge ${unesco ? 'unesco' : 'reconhecido'}`}>
                  <span className="dot" />
                  {reconhecimento}
                </span>
                <Icon name="arrow" size={14} />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function clamp(linhas: number): CSSProperties {
  return { display: '-webkit-box', WebkitLineClamp: linhas, WebkitBoxOrient: 'vertical', overflow: 'hidden' };
}

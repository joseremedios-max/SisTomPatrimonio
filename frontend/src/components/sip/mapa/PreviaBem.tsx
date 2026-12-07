import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../public/culturalMedia';
import { tipologiaCurta } from '../acervo/bemFormat';
import { Icon } from '../Icon';
import { metaNatureza } from '../natureza';

/** Cartão de prévia de um bem exibido sobre o mapa ao passar o cursor. */
export function PreviaBem({ bem, className = '' }: { bem: BemCulturalPublicoDTO; className?: string }) {
  const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
  const meta = metaNatureza(bem.natureza);
  const tipologia = tipologiaCurta(bem);
  return (
    <div className={`home-pin-preview fade-in ${className}`.trim()} aria-live="polite">
      <div className="home-pin-preview-photo">
        {midia.imagemCapa && <img src={midia.imagemCapa} alt="" loading="lazy" />}
        <span>{midia.etiquetaCuradoria || tipologia}</span>
      </div>
      <div className="home-pin-preview-body">
        <div className="home-pin-preview-badges">
          <span className={`badge ${meta.badge}`}>
            <span className="dot" />
            {meta.label}
          </span>
          {tipologia !== '—' && <span className="badge">{tipologia}</span>}
        </div>
        <h3 className="display">{bem.nome}</h3>
        <div className="home-pin-preview-place">
          <Icon name="pin" size={12} />
          {bem.municipioNome || 'Maranhão'}
          {bem.periodoHistorico ? ` · ${bem.periodoHistorico}` : ''}
        </div>
        {bem.resumoPublico && <p>{bem.resumoPublico}</p>}
        <div className="home-pin-preview-meta">
          <span>{bem.codigo}</span>
          <span>{bem.esferaProtecao?.split('·')[0]?.trim() || 'Acervo SIP-MA'}</span>
        </div>
      </div>
    </div>
  );
}

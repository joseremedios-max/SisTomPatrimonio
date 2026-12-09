import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';
import { rotaFicha, tipologiaCurta } from '../../../components/sip/acervo/bemFormat';
import { Icon } from '../../../components/sip/Icon';
import { STATUS_BADGE, metaNatureza } from '../../../components/sip/natureza';
import { bemNoRecorte } from '../saoluis/useMapaSaoLuis';

interface AtlasDetalheProps {
  bem: BemCulturalPublicoDTO;
  onFechar: () => void;
  /** Já na escala urbana: oculta o atalho para o mapa de São Luís. */
  escalaUrbana?: boolean;
}

/** Ficha resumida do bem selecionado no mapa, com acesso à ficha completa. */
export function AtlasDetalhe({ bem, onFechar, escalaUrbana = false }: AtlasDetalheProps) {
  const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
  const meta = metaNatureza(bem.natureza);
  const status = STATUS_BADGE[bem.status];
  const protecao = [bem.esferaProtecao, bem.instrumentoProtecao].filter(Boolean).join(' · ');

  return (
    <div className="atlas-detail fade-in" aria-live="polite">
      <button type="button" className="atlas-back" onClick={onFechar}>
        <Icon name="arrow" size={13} style={{ transform: 'rotate(180deg)' }} />
        Voltar à lista
      </button>

      <div className="atlas-detail-photo">
        {midia.imagemCapa && <img src={midia.imagemCapa} alt="" loading="lazy" />}
        <span>{midia.etiquetaCuradoria || meta.label}</span>
      </div>

      <div className="atlas-detail-body">
        <div className="atlas-detail-badges">
          <span className={`badge ${meta.badge}`}>
            <span className="dot" />
            {meta.label}
          </span>
          {status && <span className={`badge ${status.badge}`}>{status.label}</span>}
        </div>
        <h2 className="display atlas-detail-name">{bem.nome}</h2>
        <div className="atlas-detail-place">
          <Icon name="pin" size={12} />
          {bem.municipioNome ? `${bem.municipioNome}/MA` : 'Maranhão'}
          {bem.periodoHistorico ? ` · ${bem.periodoHistorico}` : ''}
        </div>
        {bem.resumoPublico && <p className="atlas-detail-resumo">{bem.resumoPublico}</p>}

        <dl className="atlas-detail-grid">
          <div>
            <dt>Código SIP</dt>
            <dd className="mono">{bem.codigo}</dd>
          </div>
          <div>
            <dt>Tipologia</dt>
            <dd>{tipologiaCurta(bem)}</dd>
          </div>
          {protecao && (
            <div className="full">
              <dt>Proteção</dt>
              <dd>{protecao}</dd>
            </div>
          )}
          {bem.latitude != null && bem.longitude != null && (
            <div className="full">
              <dt>Coordenadas · WGS 84</dt>
              <dd className="mono">
                {bem.latitude.toFixed(5)}, {bem.longitude.toFixed(5)}
              </dd>
            </div>
          )}
        </dl>

        <div className="atlas-detail-actions">
          <Link to={rotaFicha(bem)} className="btn primary">
            Abrir ficha completa <Icon name="arrow" size={13} />
          </Link>
          {!escalaUrbana && bemNoRecorte(bem) && (
            <Link to={`/mapa/sao-luis?bem=${encodeURIComponent(bem.id)}`} className="btn">
              <Icon name="map" size={13} /> Ver na escala urbana
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

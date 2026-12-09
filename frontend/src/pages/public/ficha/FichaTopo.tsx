import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { MidiaCuratorialBem } from '../../../components/public/culturalMediaTypes';
import { Icon } from '../../../components/sip/Icon';
import { BadgeNatureza, BadgeStatus } from '../../../components/sip/acervo/BemCard';
import { primeiroTrecho, tipologiaCurta } from '../../../components/sip/acervo/bemFormat';

/** Galeria de abertura (protótipo · hero gallery da FichaScreen). */
export function FichaGaleria({ bem, midia }: { bem: BemCulturalPublicoDTO; midia: MidiaCuratorialBem }) {
  const [idx, setIdx] = useState(0);
  const fotos = [
    { url: midia.imagemCapa, label: midia.etiquetaCuradoria || bem.nome },
    ...midia.galeriaHistorica.map((g) => ({ url: g.urlImagem, label: g.titulo })),
  ].filter((f, i, arr) => f.url && arr.findIndex((x) => x.url === f.url) === i);
  const atual = fotos[idx] ?? fotos[0];

  return (
    <div className="ficha-hero">
      <div className="ph-img dark has-photo" data-label={atual?.label}>
        {atual && <img key={atual.url} className="ph-photo fade-in" src={atual.url} alt={atual.label} />}
      </div>
      <div className="ficha-hero-back">
        <Link to="/acervo" className="btn ghost sm">
          ← Voltar ao acervo
        </Link>
      </div>
      {fotos.length > 1 && (
        <div className="ficha-hero-dots" role="group" aria-label="Fotografias do bem">
          {fotos.map((f, i) => (
            <button
              key={f.url}
              type="button"
              className={i === idx ? 'active' : ''}
              aria-label={`Foto ${i + 1}: ${f.label}`}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>
      )}
      <div className="ficha-hero-label">
        {idx + 1} / {fotos.length} · {atual?.label}
      </div>
    </div>
  );
}

/** Cabeçalho com selos, título e ações (protótipo · FichaScreen header). */
export function FichaCabecalho({ bem, onCompartilhar, copiado }: { bem: BemCulturalPublicoDTO; onCompartilhar: () => void; copiado: boolean }) {
  const tombado = bem.status === 'TOMBADO' || Boolean(bem.livroTombo);
  return (
    <div className="ficha-head">
      <div className="ficha-head-inner">
        <div>
          <div className="ficha-badges">
            <BadgeNatureza bem={bem} />
            <BadgeStatus bem={bem} />
            {tombado && bem.esferaProtecao && (
              <span className="badge tombado">
                <span className="dot" />
                Protegido · {primeiroTrecho(bem.esferaProtecao)}
              </span>
            )}
            {bem.natureza === 'ARQUEOLOGICO' && (
              <span className="badge atencao">
                <Icon name="lock" size={10} />
                Localização generalizada
              </span>
            )}
          </div>
          <div className="ficha-kicker">Acervo SIP · Maranhão · {bem.codigo}</div>
          <h1 className="ficha-title">{bem.nome}</h1>
          <div className="ficha-meta">
            <span>
              <Icon name="pin" size={14} />
              {bem.municipioNome ?? 'Maranhão'} · MA
            </span>
            {bem.tipologia && (
              <span>
                <Icon name="house" size={14} />
                {tipologiaCurta(bem)}
              </span>
            )}
            {bem.periodoHistorico && (
              <span>
                <Icon name="history" size={14} />
                {primeiroTrecho(bem.periodoHistorico)}
              </span>
            )}
          </div>
        </div>
        <div className="ficha-actions">
          <button type="button" className="btn primary" onClick={() => window.print()}>
            <Icon name="down2" size={13} />
            Imprimir ficha (PDF)
          </button>
          <button type="button" className="btn" onClick={onCompartilhar} aria-live="polite">
            <Icon name={copiado ? 'check' : 'external'} size={13} />
            {copiado ? 'Link copiado' : 'Compartilhar'}
          </button>
          <Link to="/reportar-inconsistencia" className="btn ghost sm">
            Reportar inconsistência
          </Link>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';
import { Icon } from '../../../components/sip/Icon';
import { primeiroTrecho, rotaFicha, tipologiaCurta } from '../../../components/sip/acervo/bemFormat';
import { MapaMaranhao } from '../../../components/sip/mapa/MapaMaranhao';
import { MapPin } from '../../../components/sip/mapa/MapPin';
import { posicionarPins } from '../../../components/sip/mapa/pinsDoAcervo';
import { NATUREZA_META } from '../../../components/sip/natureza';

const META = NATUREZA_META.ARQUEOLOGICO;

/** Lista de sítios + mapa fixo (protótipo · ArqueoScreen). */
export function ArqueologicoLista({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const navigate = useNavigate();
  const pins = useMemo(() => posicionarPins(bens), [bens]);

  return (
    <>
      <div className="card acervo-alert ochre">
        <Icon name="lock" size={18} />
        <div>
          <strong>Localização protegida</strong> · Para prevenir depredação e coleta clandestina (Lei nº 3.924/1961), as
          coordenadas públicas dos sítios exibem apenas referência generalizada. Achados fortuitos ou riscos podem ser
          comunicados pelo <Link to="/reportar-inconsistencia">formulário público</Link>.
        </div>
      </div>

      <div className="arq-layout">
        <div className="arq-list" aria-live="polite">
          {bens.map((bem) => {
            const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
            return (
              <Link key={bem.id} to={rotaFicha(bem)} className="arq-card">
                <div>
                  <div className="acervo-card-badges" style={{ marginBottom: 10 }}>
                    <span className="badge atencao">
                      <Icon name="lock" size={10} />
                      Localização generalizada
                    </span>
                    <span className="badge">
                      <span className="dot" />
                      {tipologiaCurta(bem)}
                    </span>
                  </div>
                  <div className="acervo-code">{bem.codigo}</div>
                  <h2 className="acervo-name">{bem.nome}</h2>
                  <div className="acervo-place" style={{ marginBottom: 10 }}>
                    <Icon name="pin" size={12} />
                    {bem.municipioNome ?? 'Maranhão'}
                  </div>
                  {(bem.resumoPublico || bem.descricao) && <p>{bem.resumoPublico || bem.descricao}</p>}
                  <div className="arq-meta">
                    <span>
                      <span className="label">Proteção</span> · <strong>{primeiroTrecho(bem.esferaProtecao)}</strong>
                    </span>
                    {bem.livroTombo && (
                      <span>
                        <span className="label">Inscrição</span> · <strong>{primeiroTrecho(bem.livroTombo)}</strong>
                      </span>
                    )}
                  </div>
                </div>
                <div className="ph-img has-photo" data-label={bem.nome}>
                  <img className="ph-photo" src={midia.imagemCapa} alt="" loading="lazy" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="arq-map">
          <MapaMaranhao
            bare
            showChrome={false}
            showNeighbors={false}
            showCompass={false}
            showScale={false}
            renderPins={(k) =>
              pins.map(({ bem, x, y }) => (
                <MapPin
                  key={bem.id}
                  x={x}
                  y={y}
                  emblema={META.emblema}
                  tinta={META.tinta}
                  rotulo={`${bem.nome} — ${bem.municipioNome || 'Maranhão'}`}
                  size={1.1 * k}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(rotaFicha(bem));
                  }}
                />
              ))
            }
          />
          <div className="arq-map-legend">
            <div className="caps">Sítios arqueológicos</div>
            <div className="items">
              <span>
                <span className="dot" style={{ background: 'var(--clay)', boxShadow: '0 0 0 2px rgba(147,67,42,0.18)' }} />
                Referência pública generalizada
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

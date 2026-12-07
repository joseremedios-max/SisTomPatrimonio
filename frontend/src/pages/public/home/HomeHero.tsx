import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { Icon } from '../../../components/sip/Icon';
import { MapaAcervoShowcase, MapaLegenda } from '../../../components/sip/mapa/MapaAcervoShowcase';
import { indicadoresDoAcervo } from '../../../components/sip/mapa/pinsDoAcervo';

const PARCEIROS: [string, string][] = [
  ['IPHAN-MA', 'Cooperação técnica'],
  ['Gov. Maranhão', 'Coordenação institucional'],
  ['SECMA', 'Gestão do acervo'],
];

/** Hero do protótipo: chamada editorial + mapa vivo do acervo sobre foto desfocada. */
export function HomeHero({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const ind = indicadoresDoAcervo(bens);

  return (
    <section className="home-hero">
      <div className="hero-photo-bg" aria-hidden="true" />
      <div className="hero-photo-wash" aria-hidden="true" />
      <div className="home-hero-inner">
        <div className="home-hero-copy fade-in">
          <h1 className="display home-hero-title">
            Um sistema integrado para
            <br />
            <em className="hero-emphasis">mapear, consultar e gerir</em>
            <br />o patrimônio do Maranhão.
          </h1>
          <p className="home-hero-lead">
            Acervo público georreferenciado de casarões históricos, sítios arqueológicos e manifestações culturais
            distribuídos pelos 217 municípios do estado.
          </p>
          <div className="home-hero-actions">
            <Link to="/mapa" className="btn lg gold">
              Explorar mapa <Icon name="arrow" size={14} />
            </Link>
            <Link
              to="/acervo"
              className="btn lg outline-hero"
              style={{ borderColor: 'rgba(236,230,212,0.40)', color: '#ECE6D4' }}
            >
              Consultar acervo
            </Link>
          </div>
          <div className="home-hero-partners">
            {PARCEIROS.map(([nome, papel]) => (
              <div key={nome}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--gold)', letterSpacing: '0.08em' }}>{nome}</div>
                <div style={{ fontSize: 11.5, color: '#B5AE97', marginTop: 2 }}>{papel}</div>
              </div>
            ))}
          </div>
        </div>

        <MapaAcervoShowcase
          bens={bens}
          stats={[
            { valor: ind.municipios, rotulo: 'municípios' },
            { valor: ind.total, rotulo: 'bens públicos' },
            { valor: ind.protegidos, rotulo: 'protegidos' },
          ]}
        />
      </div>
      <MapaLegenda />
    </section>
  );
}

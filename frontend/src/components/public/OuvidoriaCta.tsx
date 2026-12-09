import { Link } from 'react-router-dom';
import { Icon } from '../sip/Icon';

/** Chamada de participação cidadã → formulário público de inconsistências. */
export function OuvidoriaCta() {
  return (
    <section className="ouvidoria-card" aria-label="Participação cidadã e proteção patrimonial">
      <div>
        <span className="caps">Participação cidadã · Transparência ativa</span>
        <h2>Viu algum dano ou informação incorreta? Comunique.</h2>
        <p>
          A preservação do patrimônio maranhense depende do olhar atento de cada cidadão. Seu relato gera protocolo
          para a equipe técnica da SECMA e do IPHAN.
        </p>
      </div>
      <div className="acts">
        <Link to="/reportar-inconsistencia" className="btn gold">
          Reportar inconsistência <Icon name="arrow" size={13} />
        </Link>
        <Link to="/mapa" className="btn outline-hero">
          Ver no mapa
        </Link>
      </div>
    </section>
  );
}

import { useNavigate } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../public/culturalMedia';
import { Icon } from '../Icon';
import { BadgeNatureza, BadgeStatus } from './BemCard';
import { primeiroTrecho, rotaFicha, tipologiaCurta } from './bemFormat';

/** Visualização em lista do acervo (protótipo · AcervoScreen, modo "list"). */
export function BemTabela({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const navigate = useNavigate();
  return (
    <div className="card acervo-table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>Bem</th>
            <th>Município</th>
            <th>Natureza</th>
            <th>Situação</th>
            <th>Proteção</th>
            <th aria-label="Abrir ficha" />
          </tr>
        </thead>
        <tbody>
          {bens.map((bem) => {
            const capa = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome).imagemCapa;
            return (
              <tr
                key={bem.id}
                tabIndex={0}
                onClick={() => navigate(rotaFicha(bem))}
                onKeyDown={(e) => e.key === 'Enter' && navigate(rotaFicha(bem))}
              >
                <td>
                  <div className="cell-bem">
                    <div className="row-thumb" style={{ backgroundImage: `url("${capa}")` }} />
                    <div>
                      <div className="name">{bem.nome}</div>
                      <div className="sub">
                        {bem.codigo} · {tipologiaCurta(bem)}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{bem.municipioNome ?? '—'}</td>
                <td>
                  <BadgeNatureza bem={bem} />
                </td>
                <td>
                  <BadgeStatus bem={bem} />
                </td>
                <td>{primeiroTrecho(bem.esferaProtecao)}</td>
                <td>
                  <Icon name="chev" size={14} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

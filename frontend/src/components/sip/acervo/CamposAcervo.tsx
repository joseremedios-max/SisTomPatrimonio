import { useId } from 'react';
import { Icon } from '../Icon';

export type OpcaoSelect = string | [string, string];

/** Campo select rotulado (protótipo · Select). */
export function CampoSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: OpcaoSelect[];
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) =>
          Array.isArray(o) ? (
            <option key={o[0]} value={o[0]}>
              {o[1]}
            </option>
          ) : (
            <option key={o} value={o}>
              {o}
            </option>
          )
        )}
      </select>
    </div>
  );
}

/** Campo de busca com lupa (protótipo · .search). */
export function CampoBusca({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <div className="search">
      <Icon name="search" size={14} />
      <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className="btn ghost sm" onClick={() => onChange('')} aria-label="Limpar busca">
          <Icon name="x" size={12} />
        </button>
      )}
    </div>
  );
}

/** Alternância grade/lista. */
export function AlternarVisualizacao({ modo, onChange }: { modo: 'grid' | 'list'; onChange: (m: 'grid' | 'list') => void }) {
  return (
    <div className="view-toggle">
      <span className="caps">Visualizar</span>
      <div className="view-toggle-group" role="group" aria-label="Modo de visualização">
        <button type="button" className={`icon-btn ${modo === 'grid' ? 'active' : ''}`} aria-pressed={modo === 'grid'} aria-label="Grade" onClick={() => onChange('grid')}>
          <Icon name="grid" size={14} />
        </button>
        <button type="button" className={`icon-btn ${modo === 'list' ? 'active' : ''}`} aria-pressed={modo === 'list'} aria-label="Lista" onClick={() => onChange('list')}>
          <Icon name="list" size={14} />
        </button>
      </div>
    </div>
  );
}

/** Paginação no rodapé da listagem (protótipo · "EXIBINDO 1—N DE N REGISTROS"). */
export function Paginacao({
  pagina,
  totalPaginas,
  inicio,
  fim,
  total,
  onChange,
}: {
  pagina: number;
  totalPaginas: number;
  inicio: number;
  fim: number;
  total: number;
  onChange: (p: number) => void;
}) {
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  return (
    <div className="acervo-pager">
      <span>
        {total === 0 ? 'Nenhum registro' : `Exibindo ${inicio}—${fim} de ${total.toLocaleString('pt-BR')} ${total === 1 ? 'registro' : 'registros'}`}
      </span>
      <div className="pages">
        <button type="button" className="btn sm" disabled={pagina <= 1} onClick={() => onChange(pagina - 1)}>
          ← Anterior
        </button>
        {paginas.map((p) => (
          <button key={p} type="button" className={`btn sm ${p === pagina ? 'primary' : ''}`} aria-current={p === pagina ? 'page' : undefined} onClick={() => onChange(p)}>
            {p}
          </button>
        ))}
        <button type="button" className="btn sm" disabled={pagina >= totalPaginas} onClick={() => onChange(pagina + 1)}>
          Próxima →
        </button>
      </div>
    </div>
  );
}

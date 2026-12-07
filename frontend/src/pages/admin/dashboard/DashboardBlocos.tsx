import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { AlertaDTO, BemCulturalDTO, StatusVistoria, VistoriaDTO } from '../../../types/dtos';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';
import { Icon } from '../../../components/sip/Icon';
import { STATUS_BADGE, metaNatureza } from '../../../components/sip/natureza';

/** Indicador do painel (protótipo · StatBox). */
export function StatBox({ k, v, d, accent, risk }: { k: string; v: ReactNode; d?: ReactNode; accent?: boolean; risk?: boolean }) {
  return (
    <div className={`stat ${accent ? 'accent' : ''} ${risk ? 'risk' : ''}`}>
      <div className="k">{k}</div>
      <div className="v">{v}</div>
      {d && <div className="d">{d}</div>}
    </div>
  );
}

/** Barra empilhada com legenda (protótipo · SituationBar). */
export function BarraDistribuicao({ dados }: { dados: { label: string; n: number; cor: string }[] }) {
  const total = dados.reduce((s, d) => s + d.n, 0) || 1;
  return (
    <div>
      <div className="dash-bar">
        {dados.map((d) => (d.n > 0 ? <div key={d.label} style={{ width: `${(d.n / total) * 100}%`, background: d.cor }} title={`${d.label}: ${d.n}`} /> : null))}
      </div>
      <div className="dash-bar-legend">
        {dados.map((d) => (
          <div key={d.label}>
            <span className="sw" style={{ background: d.cor }} />
            <span className="l">{d.label}</span>
            <span className="n">{d.n}</span>
            <span className="p">{Math.round((d.n / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ranking horizontal (protótipo · distribuição por município). */
export function BarrasRanking({ itens }: { itens: [string, number][] }) {
  const max = Math.max(1, ...itens.map(([, n]) => n));
  if (!itens.length) return <p className="muted" style={{ fontSize: 13 }}>Sem dados públicos georreferenciados.</p>;
  return (
    <div className="dash-rank">
      {itens.map(([m, n]) => (
        <div key={m}>
          <span className="l">{m}</span>
          <div className="track">
            <div style={{ width: `${(n / max) * 100}%` }} />
          </div>
          <span className="n">{n}</span>
        </div>
      ))}
    </div>
  );
}

export function CardLista({ caps, titulo, acao, escuro, children }: { caps: string; titulo: string; acao?: ReactNode; escuro?: boolean; children: ReactNode }) {
  return (
    <div className={`card dash-list ${escuro ? 'dark' : ''}`}>
      <div className="dash-list-head">
        <div>
          <div className="caps">{caps}</div>
          <div className="display">{titulo}</div>
        </div>
        {acao}
      </div>
      {children}
    </div>
  );
}

export function ItemBem({ bem, podeEditar }: { bem: BemCulturalDTO; podeEditar: boolean }) {
  const capa = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome).imagemCapa;
  const st = bem.status ? STATUS_BADGE[bem.status] : undefined;
  return (
    <Link to={podeEditar && bem.id ? `/admin/bens/${bem.id}/editar` : '/admin/bens'} className="dash-row">
      <div className="row-thumb" style={{ width: 36, height: 36, backgroundImage: `url("${capa}")` }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t">{bem.nome}</div>
        <div className="m">
          {bem.codigo} · {metaNatureza(bem.natureza).codigo}
        </div>
      </div>
      {st && <span className={`badge ${st.badge}`}>{st.label}</span>}
    </Link>
  );
}

const VISTORIA_BADGE: Record<StatusVistoria, [string, string]> = {
  PLANEJADA: ['Planejada', 'semvist'],
  PENDENTE: ['Pendente', 'atencao'],
  EM_CAMPO: ['Em campo', 'restaurado'],
  EM_ANALISE: ['Em análise', 'tombado'],
  REALIZADA: ['Realizada', 'preservado'],
  CANCELADA: ['Cancelada', 'risco'],
};

export function ItemVistoria({ v }: { v: VistoriaDTO }) {
  const [rotulo, badge] = VISTORIA_BADGE[v.status] ?? [v.status, 'semvist'];
  const data = v.realizadaEm || v.agendadaEm;
  return (
    <div className="dash-row static">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="m">
          {v.codigo}
          {data ? ` · ${new Date(data).toLocaleDateString('pt-BR')}` : ''}
        </div>
        <div className="t" style={{ marginTop: 2 }}>{v.bemNome || 'Bem cultural'}</div>
        {v.responsavelNome && <div className="s">{v.responsavelNome}</div>}
      </div>
      <span className={`badge ${badge}`}>
        <span className="dot" />
        {rotulo}
      </span>
    </div>
  );
}

export function ItemAlerta({ a }: { a: AlertaDTO }) {
  const judicial = a.tipo === 'PROCESSO_JUDICIAL';
  return (
    <div className="dash-alert">
      <Icon name={judicial ? 'gavel' : 'alert'} size={16} style={{ color: judicial ? 'var(--gold)' : 'var(--clay)', marginTop: 2 }} />
      <div>
        <div className="t">{a.mensagem}</div>
        <div className="s">{judicial ? 'Ação judicial' : 'Risco de conservação'} · severidade {a.severidade?.toLowerCase()}</div>
      </div>
    </div>
  );
}

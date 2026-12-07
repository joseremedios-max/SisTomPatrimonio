import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Icon } from '../../components/sip/Icon';
import { NATUREZAS, NATUREZA_META } from '../../components/sip/natureza';
import { BarraDistribuicao, BarrasRanking, CardLista, ItemAlerta, ItemBem, ItemVistoria, StatBox } from './dashboard/DashboardBlocos';
import { useDashboardDados } from './dashboard/useDashboardDados';

const MUNICIPIOS_MA = 217;

function momentoAtual() {
  const agora = new Date();
  const h = agora.getHours();
  return {
    saudacao: h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite',
    hoje: agora
      .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
      .replace('.', '')
      .replace(/ de /g, ' '),
  };
}

const fmt = (n: number) => n.toLocaleString('pt-BR');

/** Visão geral do painel (protótipo · DashScreen) com indicadores reais. */
export default function DashboardPage() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil;
  const podeVerVistorias = perfil === 'ADMIN' || perfil === 'TECNICO' || perfil === 'CONSULTOR';
  const podeEditar = perfil === 'ADMIN' || perfil === 'TECNICO';
  const { carregado, erro, resumo, alertas, bens, publicos, vistorias } = useDashboardDados(podeVerVistorias);

  const porNatureza = useMemo(
    () =>
      NATUREZAS.map((n) => ({
        label: NATUREZA_META[n].plural,
        n: bens.filter((b) => b.natureza === n).length,
        cor: NATUREZA_META[n].cor,
      })),
    [bens]
  );
  const porMunicipio = useMemo(() => {
    const cont = new Map<string, number>();
    publicos.forEach((b) => b.municipioNome && cont.set(b.municipioNome, (cont.get(b.municipioNome) ?? 0) + 1));
    return [...cont.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [publicos]);
  const recentes = useMemo(
    () =>
      [...bens]
        .sort((a, b) => (b.atualizadoEm ?? b.criadoEm ?? '').localeCompare(a.atualizadoEm ?? a.criadoEm ?? ''))
        .slice(0, 5),
    [bens]
  );
  const vistoriasRecentes = useMemo(
    () =>
      [...(vistorias ?? [])]
        .sort((a, b) => (b.realizadaEm ?? b.agendadaEm ?? '').localeCompare(a.realizadaEm ?? a.agendadaEm ?? ''))
        .slice(0, 5),
    [vistorias]
  );
  const municipiosPublicos = new Set(publicos.map((b) => b.municipioNome).filter(Boolean)).size;
  const pctPublicado = resumo.totalBens ? Math.round((resumo.bensPublicados / resumo.totalBens) * 100) : 0;
  const [{ saudacao, hoje }] = useState(momentoAtual);
  const primeiroNome = (usuario?.nome || '').split(' ')[0];
  const v = (n: number) => (carregado ? fmt(n) : '—');

  return (
    <section className="admin-page">
      <div className="admin-page-head">
        <div>
          <div className="caps">Painel · {hoje}</div>
          <h1>
            {saudacao}
            {primeiroNome ? `, ${primeiroNome}` : ''}.
          </h1>
          <p>
            <span style={{ color: 'var(--clay)', fontWeight: 500 }}>● {v(resumo.bensAltoRisco)} em alto risco</span> ·{' '}
            {v(resumo.vistoriasPendentes)} vistorias pendentes · {v(resumo.processosAbertos)} ações judiciais ativas
          </p>
        </div>
        <div className="admin-page-actions">
          <Link to="/admin/relatorios" className="btn">
            <Icon name="down2" size={13} />
            Relatórios
          </Link>
          {podeEditar && (
            <Link to="/admin/bens/novo" className="btn primary">
              <Icon name="plus" size={12} />
              Cadastrar bem
            </Link>
          )}
        </div>
      </div>

      {erro && (
        <div role="alert" className="card acervo-alert risco">
          Não foi possível carregar os indicadores: {erro}
        </div>
      )}

      <div className="dash-stats">
        <StatBox k="Total de bens" v={v(resumo.totalBens)} d="Acervo cadastrado" accent />
        <StatBox k="Bens publicados" v={v(resumo.bensPublicados)} d={`${pctPublicado}% do acervo`} />
        <StatBox k="Bens em alto risco" v={v(resumo.bensAltoRisco)} d="Prioridade de conservação" risk />
        <StatBox k="Vistorias pendentes" v={v(resumo.vistoriasPendentes)} d="Inspeções de campo" />
      </div>
      <div className="dash-stats" style={{ marginBottom: 28 }}>
        <StatBox k="Bens em revisão" v={v(resumo.bensEmRevisao)} d="Instrução técnica" />
        <StatBox k="Ações judiciais ativas" v={v(resumo.processosAbertos)} d="Apoio jurídico à proteção" />
        <StatBox k="Municípios com bens públicos" v={carregado ? `${municipiosPublicos} / ${MUNICIPIOS_MA}` : '—'} d={`${Math.round((municipiosPublicos / MUNICIPIOS_MA) * 100)}% do estado`} />
        <StatBox k="Alertas ativos" v={v(alertas.length)} d="Monitoramento automático" />
      </div>

      <div className="dash-charts">
        <div className="card" style={{ padding: 24 }}>
          <div className="caps">Distribuição por natureza</div>
          <div className="display" style={{ fontSize: 22, margin: '4px 0 18px' }}>
            {v(bens.length)} bens classificados
          </div>
          <BarraDistribuicao dados={porNatureza} />
        </div>
        <div className="card" style={{ padding: 24 }}>
          <div className="caps">Bens públicos por município (top 8)</div>
          <div style={{ marginTop: 18 }}>
            <BarrasRanking itens={porMunicipio} />
          </div>
        </div>
      </div>

      <div className="dash-cols">
        <CardLista
          caps="Últimos bens atualizados"
          titulo="Atividade recente"
          acao={
            <Link to="/admin/bens" className="dash-link">
              Ver todos →
            </Link>
          }
        >
          {recentes.length ? recentes.map((b) => <ItemBem key={b.id ?? b.codigo} bem={b} podeEditar={podeEditar} />) : <p className="dash-empty">Nenhum bem cadastrado.</p>}
        </CardLista>

        <CardLista caps="Vistorias recentes" titulo="Atividade de campo">
          {vistorias === null ? (
            <p className="dash-empty">Vistorias disponíveis para perfis técnicos.</p>
          ) : vistoriasRecentes.length ? (
            vistoriasRecentes.map((vi) => <ItemVistoria key={vi.id ?? vi.codigo} v={vi} />)
          ) : (
            <p className="dash-empty">Nenhuma vistoria registrada.</p>
          )}
        </CardLista>

        <CardLista
          escuro
          caps="Alertas críticos"
          titulo={alertas.length ? `${alertas.length} ${alertas.length === 1 ? 'item requer' : 'itens requerem'} ação` : 'Nenhum alerta ativo'}
        >
          {alertas.map((a) => (
            <ItemAlerta key={`${a.referenciaId}-${a.tipo}-${a.mensagem}`} a={a} />
          ))}
        </CardLista>
      </div>
    </section>
  );
}

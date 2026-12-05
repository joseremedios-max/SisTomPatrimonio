import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../PageShell';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import type { PerfilUsuario } from '../../context/AuthContext';
import type { AlertaDTO, DashboardDTO } from '../../types/dtos';
import {
  IconAdminGeoGis,
  IconAdminJuridico,
  IconAdminRelatorios,
  IconAdminRisco,
  IconAdminTombamento,
  IconAdminVistorias,
  IconAdminWizard,
  IconAzulejoColonial,
  IconEscudoOuvidoria,
  IconSetaDireita,
  IconSetaNordeste,
  IconTamborCrioula,
} from '../../components/icons/SipmaIcons';

const initialDashboard: DashboardDTO = {
  totalBens: 0,
  bensPublicados: 0,
  bensEmRevisao: 0,
  vistoriasPendentes: 0,
  bensAltoRisco: 0,
  processosAbertos: 0,
};

export default function DashboardPage() {
  const { usuario } = useAuth();
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [alertas, setAlertas] = useState<AlertaDTO[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const temPermissao = (perfis?: PerfilUsuario[]) => {
    if (!perfis || perfis.length === 0) return true;
    if (!usuario?.perfil) return false;
    return perfis.includes(usuario.perfil);
  };

  useEffect(() => {
    Promise.all([
      api.get<DashboardDTO>('/v1/dashboard'),
      api.get<AlertaDTO[]>('/v1/dashboard/alertas'),
    ])
      .then(([dashboardResponse, alertasResponse]) => {
        setDashboard(dashboardResponse.data);
        setAlertas(alertasResponse.data);
      })
      .catch((error: Error) => setErro(error.message));
  }, []);

  const cards: {
    label: string;
    value: number;
    sub: string;
    icon: ReactNode;
    cor: string;
    link: string;
    novaAba?: boolean;
    perfis?: PerfilUsuario[];
  }[] = [
    {
      label: 'Bens cadastrados',
      value: dashboard.totalBens,
      sub: 'Inventário Estadual Integrado',
      icon: <IconAzulejoColonial size={22} />,
      cor: 'bg-sky-50 text-[#0F2C3D] border-sky-200',
      link: '/admin/bens',
    },
    {
      label: 'Bens publicados',
      value: dashboard.bensPublicados,
      sub: 'Abrir Vitrine Pública (Nova Aba)',
      icon: <IconAdminTombamento size={22} />,
      cor: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      link: '/acervo',
      novaAba: true,
    },
    {
      label: 'Vistorias pendentes',
      value: dashboard.vistoriasPendentes,
      sub: 'Inspeções de campo agendadas',
      icon: <IconAdminVistorias size={22} />,
      cor: 'bg-amber-50 text-amber-900 border-amber-200',
      link: '/admin/vistorias',
      perfis: ['ADMIN', 'TECNICO', 'CONSULTOR'],
    },
    {
      label: 'Bens em revisão',
      value: dashboard.bensEmRevisao,
      sub: 'Instrução Técnica / Homologação',
      icon: <IconTamborCrioula size={22} />,
      cor: 'bg-indigo-50 text-indigo-900 border-indigo-200',
      link: '/admin/protecao',
      perfis: ['ADMIN', 'TECNICO'],
    },
    {
      label: 'Bens em alto risco',
      value: dashboard.bensAltoRisco,
      sub: 'Prioridade de Conservação',
      icon: <IconAdminRisco size={22} />,
      cor: 'bg-red-50 text-red-900 border-red-200',
      link: '/admin/risco',
    },
    {
      label: 'Ações judiciais (apoio)',
      value: dashboard.processosAbertos,
      sub: 'Apoio Jurídico à Proteção',
      icon: <IconAdminJuridico size={22} />,
      cor: 'bg-slate-100 text-slate-900 border-slate-300',
      link: '/admin/processos',
      perfis: ['ADMIN', 'JURIDICO'],
    },
  ];

  return (
    <PageShell
      title="Painel de Gestão"
      subtitle="Visão consolidada do inventário patrimonial, vistorias de conservação e processos de proteção."
    >
      {erro && (
        <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {erro}
        </p>
      )}

      {/* Cards de Indicadores Executivos Respeitando o Escopo RBAC */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((item) => {
          const podeAcessarRota = temPermissao(item.perfis);

          const conteudoCard = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </p>
                  <strong className="mt-2 block font-serif text-4xl font-bold text-slate-900">
                    {item.value}
                  </strong>
                </div>
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${item.cor}`}
                >
                  {item.icon}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">
                <span>{item.sub}</span>
                {podeAcessarRota &&
                  (item.novaAba ? <IconSetaNordeste size={14} /> : <IconSetaDireita size={15} />)}
              </div>
            </>
          );

          if (!podeAcessarRota) {
            return (
              <div
                key={item.label}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                {conteudoCard}
              </div>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.link}
              target={item.novaAba ? '_blank' : undefined}
              rel={item.novaAba ? 'noopener noreferrer' : undefined}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#0F2C3D]/40 hover:shadow-lg"
            >
              {conteudoCard}
            </Link>
          );
        })}
      </div>

      {/* Atalhos Operacionais Filtrados por Perfil RBAC */}
      <div className="grid gap-4 md:grid-cols-3">
        {temPermissao(['ADMIN', 'TECNICO']) ? (
          <Link
            to="/admin/bens/novo"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-400 hover:shadow-md"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
              <IconAdminWizard size={20} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Cadastrar Bem Cultural</h2>
              <p className="text-xs text-slate-500">Cadastro em 10 etapas com salvamento automático</p>
            </div>
          </Link>
        ) : (
          <Link
            to="/admin/relatorios"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-400 hover:shadow-md"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
              <IconAdminRelatorios size={20} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Relatórios e Indicadores</h2>
              <p className="text-xs text-slate-500">Exportação gerencial e estatísticas do acervo</p>
            </div>
          </Link>
        )}

        <Link
          to="/admin/georreferenciamento"
          className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500 hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-emerald-200">
            <IconAdminGeoGis size={20} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Cartografia &amp; Poligonais GIS</h2>
            <p className="text-xs text-slate-500">Perímetros tombados e entorno (SIRGAS 2000)</p>
          </div>
        </Link>

        <Link
          to="/reportar-inconsistencia"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-500 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
              <IconEscudoOuvidoria size={20} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Canal da Ouvidoria (Nova Aba)</h2>
              <p className="text-xs text-slate-500">Consultar e triar relatos públicos sem sair do painel</p>
            </div>
          </div>
          <IconSetaNordeste size={15} className="shrink-0 text-slate-400" />
        </Link>
      </div>

      {/* Painel de Alertas Operacionais */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <IconAdminRisco size={18} />
            </span>
            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Alertas operacionais
              </h2>
              <p className="text-xs text-slate-500">
                Monitoramento automático de conservação, prazos processuais e vistorias
              </p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            {alertas.length} {alertas.length === 1 ? 'alerta ativo' : 'alertas ativos'}
          </span>
        </div>

        {alertas.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">Nenhum alerta de risco no momento.</p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {alertas.map((alerta) => (
              <li
                key={`${alerta.referenciaId}-${alerta.tipo}-${alerta.mensagem}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-sm font-medium text-amber-950"
              >
                <span>{alerta.mensagem}</span>
                <span className="shrink-0 rounded bg-amber-200/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {alerta.tipo === 'PROCESSO_JUDICIAL' ? 'Ação Judicial' : 'Risco de Conservação'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}

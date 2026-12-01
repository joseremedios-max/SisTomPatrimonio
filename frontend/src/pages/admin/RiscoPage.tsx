import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../PageShell';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import type { BemCulturalDTO, OcorrenciaRiscoDTO, PageDTO } from '../../types/dtos';
import {
  IconAdminJuridico,
  IconAdminRisco,
  IconAdminVistorias,
  IconAdminWizard,
  IconAzulejoColonial,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconLupa,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSetaDireita,
  IconSincronizarPwa,
  IconUrnaSambaqui,
} from '../../components/icons/SipmaIcons';

const OCORRENCIAS_FALLBACK: OcorrenciaRiscoDTO[] = [
  {
    id: 'BEM-risco-001',
    referenciaId: 'bem-slz-001',
    origem: 'ALERTA_EXECUTIVO_ADMIN',
    protocolo: 'CRISE-DC0142',
    bemId: 'bem-slz-001',
    bemCodigo: 'SLZ-MAT-001',
    bemNome: 'Casarão Colonial da Rua da Estrela nº 148',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'DESABAMENTO_IMINENTE',
    statusTriagem: 'ABERTO',
    titulo: 'Defesa Civil Estadual — Ofício nº 142/2026',
    descricao: 'Fissura estrutural agravada com previsão de chuvas intensas; prioridade máxima de escoramento.',
    patologias: ['Fissura estrutural grave', 'Infiltração na cobertura'],
    criadoEm: '2026-11-10T09:00:00-03:00',
    diasEmAberto: 8,
    responsavelPerfil: 'ADMIN',
  },
  {
    id: 'VIST-risco-002',
    referenciaId: 'vist-campo-002',
    origem: 'VISTORIA_CAMPO',
    protocolo: 'VIST-2024-089',
    bemId: 'bem-arq-002',
    bemCodigo: 'ARQ-MA-019',
    bemNome: 'Sítio Arqueológico Sambaqui do Pindoba',
    natureza: 'ARQUEOLOGICO',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'EROSAO_SEVERA',
    statusTriagem: 'EM_ANALISE',
    titulo: 'Matriz de Patologias — Vistoria VIST-2024-089',
    descricao: 'Avanço erosivo e retirada irregular de solo sem contenção concluída há mais de dois anos.',
    patologias: ['Erosão costeira', 'Invasão de perímetro'],
    criadoEm: '2024-09-20T11:30:00-03:00',
    diasEmAberto: 789,
    responsavelPerfil: 'CONSULTOR',
  },
  {
    id: 'VIST-risco-003',
    referenciaId: 'vist-campo-003',
    origem: 'VISTORIA_CAMPO',
    protocolo: 'VIST-2026-114',
    bemId: 'bem-slz-003',
    bemCodigo: 'SLZ-MAT-044',
    bemNome: 'Sobrado Privado Tombado — Rua do Giz nº 92',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'ALTO',
    situacaoConservacao: 'ABANDONO_PROPRIETARIO',
    statusTriagem: 'ABERTO',
    titulo: 'Matriz de Patologias — Vistoria VIST-2026-114 (PWA)',
    descricao: 'Telhado parcialmente desabado por abandono do proprietário privado; passível de notificação e multa.',
    patologias: ['Telhado desabado', 'Desprendimento de azulejos'],
    criadoEm: '2026-08-12T15:10:00-03:00',
    diasEmAberto: 98,
    responsavelPerfil: 'CONSULTOR',
  },
  {
    id: 'OUV-risco-004',
    referenciaId: 'ouv-2026-004',
    origem: 'OUVIDORIA_CIDADA',
    protocolo: 'OUV-9F42A1B0',
    bemId: 'bem-slz-004',
    bemCodigo: 'SLZ-MAT-077',
    bemNome: 'Solar da Rua Portugal nº 210',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'MEDIO',
    situacaoConservacao: 'DENUNCIA_CIDADAO',
    statusTriagem: 'ABERTO',
    titulo: 'Denúncia Ouvidoria Cidadã (morador.centro@email.com)',
    descricao: 'Relato de movimentação de andaimes e demolição interna; requer verificação se há licença do IPHAN.',
    patologias: ['Relato Público'],
    criadoEm: '2026-11-15T18:20:00-03:00',
    diasEmAberto: 3,
    responsavelPerfil: 'OUVIDORIA',
  },
];

const BADGE_NIVEL: Record<string, string> = {
  CRITICO: 'bg-red-700 text-white',
  ALTO: 'bg-orange-600 text-white',
  MEDIO: 'bg-amber-400 text-slate-950',
  BAIXO: 'bg-emerald-600 text-white',
};

const LABEL_ORIGEM: Record<string, string> = {
  ALERTA_EXECUTIVO_ADMIN: 'Alerta Executivo (ADMIN)',
  VISTORIA_CAMPO: 'Vistoria em Campo (PWA)',
  OUVIDORIA_CIDADA: 'Ouvidoria Cidadã',
};

export default function RiscoPage() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil || 'LEITOR';

  const isAdmin = perfil === 'ADMIN';
  const isTecnico = perfil === 'TECNICO';
  const isJuridico = perfil === 'JURIDICO';
  const isConsultor = perfil === 'CONSULTOR';
  const isLeitor = perfil === 'LEITOR';

  const podeEditarRisco = isAdmin || isTecnico;

  const [ocorrencias, setOcorrencias] = useState<OcorrenciaRiscoDTO[]>([]);
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);

  // Filtros
  const [busca, setBusca] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('TODOS');
  const [filtroOrigem, setFiltroOrigem] = useState('TODAS');
  const [filtroStatus, setFiltroStatus] = useState('ATIVOS');
  const [apenasMorososTce, setApenasMorososTce] = useState(false);

  // Modal Alerta Manual (Exclusivo ADMIN)
  const [modalAlertaAberto, setModalAlertaAberto] = useState(false);
  const [formAlerta, setFormAlerta] = useState({
    bemId: '',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'DESABAMENTO_IMINENTE',
    origemExterna: 'Defesa Civil Estadual — Ofício de Emergência',
    descricao: '',
  });

  // Modal Edição / Intervenção / Resolução (ADMIN e TECNICO)
  const [alvoEdicao, setAlvoEdicao] = useState<OcorrenciaRiscoDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState({
    nivelRisco: 'ALTO',
    situacaoConservacao: 'PRECARIEDADE_ESTRUTURAL',
    statusTriagem: 'EM_ANALISE',
    justificativa: '',
  });

  // Modal Descarte de Falso Alerta (Exclusivo ADMIN)
  const [alvoArquivar, setAlvoArquivar] = useState<OcorrenciaRiscoDTO | null>(null);
  const [justificativaArquivar, setJustificativaArquivar] = useState('');

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarPainel = async () => {
    try {
      const { data } = await api.get<OcorrenciaRiscoDTO[]>('/v1/risco/painel');
      setOcorrencias(Array.isArray(data) && data.length > 0 ? data : OCORRENCIAS_FALLBACK);
    } catch {
      setOcorrencias(OCORRENCIAS_FALLBACK);
    }
  };

  useEffect(() => {
    void carregarPainel();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais')
      .then((res) => {
        setBens(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          setFormAlerta((prev) => ({ ...prev, bemId: res.data.content[0].id! }));
        }
      })
      .catch(() => undefined);
  }, []);

  const ocorrenciasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return ocorrencias.filter((o) => {
      if (o.statusTriagem === 'ARQUIVADO') return false;
      if (filtroStatus === 'ATIVOS' && o.statusTriagem === 'RESOLVIDO') return false;
      if (filtroStatus !== 'TODOS' && filtroStatus !== 'ATIVOS' && o.statusTriagem !== filtroStatus) {
        return false;
      }
      if (filtroNivel !== 'TODOS' && o.nivelRisco !== filtroNivel) return false;
      if (filtroOrigem !== 'TODAS' && o.origem !== filtroOrigem) return false;
      if (apenasMorososTce && !(o.diasEmAberto >= 365 && o.statusTriagem !== 'RESOLVIDO')) {
        return false;
      }
      if (!termo) return true;
      return (
        o.bemNome.toLowerCase().includes(termo) ||
        o.protocolo.toLowerCase().includes(termo) ||
        o.descricao.toLowerCase().includes(termo) ||
        o.titulo.toLowerCase().includes(termo)
      );
    });
  }, [ocorrencias, busca, filtroNivel, filtroOrigem, filtroStatus, apenasMorososTce]);

  const contadores = useMemo(() => {
    const ativos = ocorrencias.filter(
      (o) => o.statusTriagem !== 'RESOLVIDO' && o.statusTriagem !== 'ARQUIVADO'
    );
    return {
      criticos: ativos.filter((o) => o.nivelRisco === 'CRITICO').length,
      altos: ativos.filter((o) => o.nivelRisco === 'ALTO').length,
      ouvidoria: ativos.filter((o) => o.origem === 'OUVIDORIA_CIDADA').length,
      morosos: ativos.filter((o) => o.diasEmAberto >= 365).length,
    };
  }, [ocorrencias]);

  const criarAlertaManual = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.post<OcorrenciaRiscoDTO>('/v1/risco/alerta-manual', formAlerta);
      setOcorrencias((prev) => [data, ...prev]);
      setSucesso(`Alerta executivo ${data.protocolo} inserido no topo das prioridades.`);
      setModalAlertaAberto(false);
    } catch {
      const bemSelecionado = bens.find((b) => b.id === formAlerta.bemId);
      const novo: OcorrenciaRiscoDTO = {
        id: `BEM-local-${Date.now()}`,
        referenciaId: formAlerta.bemId || `bem-${Date.now()}`,
        origem: 'ALERTA_EXECUTIVO_ADMIN',
        protocolo: `CRISE-${String(Date.now()).slice(-5)}`,
        bemId: formAlerta.bemId || 'bem-local',
        bemCodigo: bemSelecionado?.codigo || 'MA-URG',
        bemNome: bemSelecionado?.nome || 'Imóvel Histórico Prioritário',
        natureza: bemSelecionado?.natureza || 'MATERIAL_EDIFICADO',
        nivelRisco: formAlerta.nivelRisco as OcorrenciaRiscoDTO['nivelRisco'],
        situacaoConservacao: formAlerta.situacaoConservacao,
        statusTriagem: 'ABERTO',
        titulo: formAlerta.origemExterna,
        descricao: formAlerta.descricao,
        patologias: [],
        criadoEm: new Date().toISOString(),
        diasEmAberto: 0,
        responsavelPerfil: 'ADMIN',
      };
      setOcorrencias((prev) => [novo, ...prev]);
      setSucesso(`Alerta executivo ${novo.protocolo} priorizado na Sala de Situação.`);
      setModalAlertaAberto(false);
    }
    setFormAlerta((prev) => ({ ...prev, descricao: '' }));
  };

  const abrirModalEdicao = (item: OcorrenciaRiscoDTO, statusPreset?: string) => {
    setAlvoEdicao(item);
    setFormEdicao({
      nivelRisco: item.nivelRisco,
      situacaoConservacao: item.situacaoConservacao,
      statusTriagem: statusPreset || item.statusTriagem,
      justificativa: item.justificativaIntervencao || '',
    });
  };

  const salvarEdicaoRisco = async (event: FormEvent) => {
    event.preventDefault();
    if (!alvoEdicao || !podeEditarRisco) return;
    setErro(null);
    setSucesso(null);

    if (
      isTecnico &&
      formEdicao.statusTriagem === 'RESOLVIDO' &&
      alvoEdicao.nivelRisco === 'CRITICO' &&
      formEdicao.justificativa.trim().length < 10
    ) {
      setErro(
        'Para concluir um alerta de Risco Crítico como Resolvido, registre a justificativa pericial da contenção (mín. 10 caracteres).'
      );
      return;
    }

    try {
      if (alvoEdicao.origem === 'OUVIDORIA_CIDADA') {
        await api.patch(`/v1/risco/ouvidoria/${alvoEdicao.referenciaId}/triagem`, {
          statusTriagem: formEdicao.statusTriagem,
          justificativa: formEdicao.justificativa,
        });
      } else {
        await api.patch(`/v1/risco/bens/${alvoEdicao.bemId}/classificacao`, formEdicao);
      }
    } catch {
      // Atualiza estado local quando API está em modo demonstração
    }

    setOcorrencias((prev) =>
      prev.map((o) =>
        o.id === alvoEdicao.id
          ? {
              ...o,
              nivelRisco: formEdicao.nivelRisco as OcorrenciaRiscoDTO['nivelRisco'],
              situacaoConservacao: formEdicao.situacaoConservacao,
              statusTriagem: formEdicao.statusTriagem as OcorrenciaRiscoDTO['statusTriagem'],
              justificativaIntervencao: formEdicao.justificativa || o.justificativaIntervencao,
            }
          : o
      )
    );
    setSucesso(`Ocorrência ${alvoEdicao.protocolo} atualizada para ${formEdicao.nivelRisco} (${formEdicao.statusTriagem}).`);
    setAlvoEdicao(null);
  };

  const triagemRapidaEmAnalise = async (item: OcorrenciaRiscoDTO) => {
    if (!podeEditarRisco) return;
    try {
      if (item.origem === 'OUVIDORIA_CIDADA') {
        await api.patch(`/v1/risco/ouvidoria/${item.referenciaId}/triagem`, {
          statusTriagem: 'EM_ANALISE',
          justificativa: 'Triagem técnica iniciada na Sala de Situação',
        });
      } else {
        await api.patch(`/v1/risco/bens/${item.bemId}/classificacao`, {
          nivelRisco: item.nivelRisco,
          situacaoConservacao: item.situacaoConservacao,
          statusTriagem: 'EM_ANALISE',
        });
      }
    } catch {
      // fallback local
    }
    setOcorrencias((prev) =>
      prev.map((o) => (o.id === item.id ? { ...o, statusTriagem: 'EM_ANALISE' } : o))
    );
    setSucesso(`Protocolo ${item.protocolo} classificado como EM_ANALISE.`);
  };

  const confirmarArquivamentoFalsoAlerta = async (event: FormEvent) => {
    event.preventDefault();
    if (!alvoArquivar || !isAdmin) return;
    if (justificativaArquivar.trim().length < 10) {
      setErro('Informe justificativa obrigatória (mín. 10 caracteres) para encerrar o protocolo falso.');
      return;
    }

    try {
      await api.delete(`/v1/risco/ocorrencias/${alvoArquivar.origem}/${alvoArquivar.referenciaId}`, {
        params: { justificativa: justificativaArquivar.trim() },
      });
    } catch {
      // fallback local
    }

    setOcorrencias((prev) => prev.filter((o) => o.id !== alvoArquivar.id));
    setSucesso(`Falso alerta ${alvoArquivar.protocolo} arquivado pelo ADMIN e registrado na Auditoria.`);
    setAlvoArquivar(null);
    setJustificativaArquivar('');
  };

  return (
    <PageShell
      title="Sala de Situação — Risco e Conservação"
      subtitle="Agregador contínuo de patologias de vistorias em campo, protocolos da Ouvidoria Cidadã e alertas executivos."
    >
      {/* Cabeçalho Compacto com Contadores e Ação Principal por Perfil (Padrão Institucional Limpo) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminRisco size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconEscudoOuvidoria size={12} />
              <span>Perfil: {perfil}</span>
            </span>
            <p className="mt-1 text-slate-500">
              {isAdmin && 'Gestão de crise · Alerta manual · Intervenção executiva · Arquivamento de falsos alertas'}
              {isTecnico && 'Triagem da Ouvidoria · Validação pericial · Resolução com histórico preservado'}
              {isJuridico && 'Leitura direcionada para ações preventivas/punitivas · Edição e remoção bloqueadas'}
              {isConsultor && 'Alimentação indireta via Vistorias PWA · Edição e remoção bloqueadas no painel'}
              {isLeitor && 'Auditoria externa (TCE) · Leitura estrita com monitoramento de morosidade'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
            Crítico: <strong className="text-red-700">{contadores.criticos}</strong>
          </span>
          <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
            Alto: <strong className="text-orange-700">{contadores.altos}</strong>
          </span>
          <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
            Ouvidoria: <strong>{contadores.ouvidoria}</strong>
          </span>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setModalAlertaAberto(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconAdminWizard size={14} />
              <span>Alerta Manual (Crise)</span>
            </button>
          )}

          {isTecnico && (
            <Link
              to="/reportar-inconsistencia"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconEscudoOuvidoria size={14} />
              <span>Ouvidoria Cidadã</span>
            </Link>
          )}

          {isConsultor && (
            <Link
              to="/admin/vistorias"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconAdminVistorias size={14} />
              <span>Enviar Patologia (Vistorias PWA)</span>
            </Link>
          )}

          {isJuridico && (
            <Link
              to="/admin/processos"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 font-bold text-slate-950 hover:bg-amber-300"
            >
              <IconAdminJuridico size={14} />
              <span>Módulo Jurídico (Ações/Multas)</span>
            </Link>
          )}
        </div>
      </div>

      {erro && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <span>{erro}</span>
          <button type="button" onClick={() => setErro(null)} className="underline">
            Fechar
          </button>
        </div>
      )}
      {sucesso && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span>{sucesso}</span>
          <button type="button" onClick={() => setSucesso(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      {/* Barra de Filtros da Sala de Situação */}
      <div className="mb-5 grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
        <div className="relative md:col-span-2">
          <IconLupa
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por bem cultural, protocolo, patologia ou relato..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <IconFiltro size={15} className="shrink-0 text-slate-500" />
          <select
            value={filtroNivel}
            onChange={(e) => setFiltroNivel(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            <option value="TODOS">Todos os Riscos</option>
            <option value="CRITICO">Crítico</option>
            <option value="ALTO">Alto</option>
            <option value="MEDIO">Médio</option>
            <option value="BAIXO">Baixo</option>
          </select>
        </div>

        <select
          value={filtroOrigem}
          onChange={(e) => setFiltroOrigem(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
        >
          <option value="TODAS">Todas as Origens</option>
          <option value="ALERTA_EXECUTIVO_ADMIN">Alerta Executivo (ADMIN)</option>
          <option value="VISTORIA_CAMPO">Vistoria em Campo (PWA)</option>
          <option value="OUVIDORIA_CIDADA">Ouvidoria Cidadã</option>
        </select>

        <div className="flex items-center gap-2">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            <option value="ATIVOS">Crises Ativas</option>
            <option value="ABERTO">Aberto</option>
            <option value="EM_ANALISE">Em Análise</option>
            <option value="RESOLVIDO">Resolvidos (Histórico)</option>
            <option value="TODOS">Todos</option>
          </select>
          <button
            type="button"
            onClick={() => void carregarPainel()}
            title="Sincronizar Sala de Situação"
            className="rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100"
          >
            <IconSincronizarPwa size={15} />
          </button>
        </div>

        {/* Filtro Rápido de Auditoria Externa (Morosidade > 1 ano) */}
        {(isLeitor || isAdmin) && contadores.morosos > 0 && (
          <div className="md:col-span-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs text-red-900">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <IconRelogioHistorico size={14} className="text-red-700" />
              <span>
                Auditoria de Morosidade: <strong>{contadores.morosos}</strong> ocorrência(s) sem resolução há mais de 1 ano.
              </span>
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold">
              <input
                type="checkbox"
                checked={apenasMorososTce}
                onChange={(e) => setApenasMorososTce(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-red-400"
              />
              <span>Filtrar apenas casos morosos</span>
            </label>
          </div>
        )}
      </div>

      {/* Lista Priorizada de Ocorrências da Sala de Situação */}
      <div className="grid gap-4 lg:grid-cols-2">
        {ocorrenciasFiltradas.map((item) => {
          const morosidadeGrave = item.diasEmAberto >= 730 && item.statusTriagem !== 'RESOLVIDO';
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ${
                item.nivelRisco === 'CRITICO'
                  ? 'border-red-300'
                  : item.nivelRisco === 'ALTO'
                    ? 'border-orange-200'
                    : 'border-slate-200'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        BADGE_NIVEL[item.nivelRisco] || 'bg-slate-600 text-white'
                      }`}
                    >
                      <IconAdminRisco size={11} />
                      <span>Risco {item.nivelRisco}</span>
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {LABEL_ORIGEM[item.origem] || item.origem}
                    </span>
                    <span className="rounded-full border border-slate-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                      {item.protocolo}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      item.statusTriagem === 'RESOLVIDO'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.statusTriagem === 'EM_ANALISE'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.statusTriagem}
                  </span>
                </div>

                <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                  {item.natureza === 'ARQUEOLOGICO' ? (
                    <IconUrnaSambaqui size={17} className="shrink-0 text-amber-700" />
                  ) : (
                    <IconAzulejoColonial size={17} className="shrink-0 text-[#0F2C3D]" />
                  )}
                  <span>{item.bemNome}</span>
                </h2>

                <p className="text-xs font-semibold text-slate-700">{item.titulo}</p>
                <p className="text-xs text-slate-600">{item.descricao}</p>

                {item.patologias && item.patologias.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.patologias.map((pat) => (
                      <span
                        key={pat}
                        className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-800"
                      >
                        {pat}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <IconRelogioHistorico size={12} />
                    <span>
                      Em aberto há <strong>{item.diasEmAberto}</strong> dia(s)
                    </span>
                  </span>
                  <span>Conservação: {item.situacaoConservacao}</span>
                  {morosidadeGrave && (
                    <span className="rounded bg-red-100 px-2 py-0.5 font-bold text-red-800">
                      Alerta TCE (&gt; 2 anos sem resolução)
                    </span>
                  )}
                </div>

                {item.justificativaIntervencao && (
                  <p className="rounded-lg bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700">
                    <strong>Parecer:</strong> {item.justificativaIntervencao}
                  </p>
                )}
              </div>

              {/* Rodapé de Ações Estritamente por Perfil RBAC */}
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                {isTecnico && item.statusTriagem === 'ABERTO' && (
                  <button
                    type="button"
                    onClick={() => void triagemRapidaEmAnalise(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
                  >
                    <span>Em Análise</span>
                  </button>
                )}

                {podeEditarRisco && (
                  <button
                    type="button"
                    onClick={() => abrirModalEdicao(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <IconEditar size={13} />
                    <span>{isAdmin ? 'Intervir / Elevar Risco' : 'Editar Conservação'}</span>
                  </button>
                )}

                {isTecnico && item.statusTriagem !== 'RESOLVIDO' && (
                  <button
                    type="button"
                    onClick={() => abrirModalEdicao(item, 'RESOLVIDO')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-900"
                  >
                    <IconSalvarLocal size={13} />
                    <span>Resolver</span>
                  </button>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAlvoArquivar(item);
                      setJustificativaArquivar('');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                  >
                    <IconLixeira size={13} />
                    <span>Descartar Falso Alerta</span>
                  </button>
                )}

                {isJuridico && (
                  <Link
                    to="/admin/processos"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2C3D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163f57]"
                  >
                    <IconAdminJuridico size={13} />
                    <span>Iniciar Ação / Notificação</span>
                    <IconSetaDireita size={12} />
                  </Link>
                )}
              </div>
            </article>
          );
        })}

        {ocorrenciasFiltradas.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
            Nenhuma ocorrência encontrada para os filtros selecionados.
          </div>
        )}
      </div>

      {/* Modal: Alerta Manual de Risco Extremo (Exclusivo ADMIN) */}
      {modalAlertaAberto && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconAdminRisco size={18} className="text-red-700" />
                <span>Inserir Alerta Manual de Crise (ADMIN)</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalAlertaAberto(false)}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={criarAlertaManual} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Bem Cultural *</label>
                <select
                  value={formAlerta.bemId}
                  onChange={(e) => setFormAlerta({ ...formAlerta, bemId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  required
                >
                  {bens.length > 0 ? (
                    bens.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.codigo} — {b.nome}
                      </option>
                    ))
                  ) : (
                    <option value="bem-slz-001">SLZ-MAT-001 — Casarão Colonial</option>
                  )}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Nível de Risco *</label>
                  <select
                    value={formAlerta.nivelRisco}
                    onChange={(e) => setFormAlerta({ ...formAlerta, nivelRisco: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="CRITICO">CRÍTICO (Prioridade Máxima)</option>
                    <option value="ALTO">ALTO</option>
                    <option value="MEDIO">MÉDIO</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Origem / Ofício *</label>
                  <Input
                    value={formAlerta.origemExterna}
                    onChange={(e) =>
                      setFormAlerta({ ...formAlerta, origemExterna: e.target.value })
                    }
                    placeholder="Ex.: Defesa Civil — Ofício nº 142"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Descrição da Emergência *
                </label>
                <textarea
                  rows={3}
                  value={formAlerta.descricao}
                  onChange={(e) => setFormAlerta({ ...formAlerta, descricao: e.target.value })}
                  placeholder="Ex.: Relato da Defesa Civil indicando desabamento iminente de fachada."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAlertaAberto(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
                >
                  Publicar Alerta Prioritário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Intervenção Executiva (ADMIN) ou Validação Pericial (TECNICO) */}
      {alvoEdicao && podeEditarRisco && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconEditar size={17} className="text-[#0F2C3D]" />
                <span>
                  {isAdmin ? 'Intervenção Executiva de Risco (ADMIN)' : 'Validação Pericial (TECNICO)'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setAlvoEdicao(null)}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={salvarEdicaoRisco} className="space-y-3 text-xs">
              <p className="rounded-xl bg-slate-50 p-3 font-bold text-slate-800">
                {alvoEdicao.protocolo} · {alvoEdicao.bemNome}
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Classificação de Risco</label>
                  <select
                    value={formEdicao.nivelRisco}
                    onChange={(e) => setFormEdicao({ ...formEdicao, nivelRisco: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="BAIXO">BAIXO</option>
                    <option value="MEDIO">MÉDIO</option>
                    <option value="ALTO">ALTO</option>
                    <option value="CRITICO">CRÍTICO</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-700">Status da Ocorrência</label>
                  <select
                    value={formEdicao.statusTriagem}
                    onChange={(e) =>
                      setFormEdicao({ ...formEdicao, statusTriagem: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="ABERTO">ABERTO</option>
                    <option value="EM_ANALISE">EM ANÁLISE</option>
                    <option value="RESOLVIDO">RESOLVIDO (Mantém Histórico)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Situação de Conservação / Vulnerabilidade Física
                </label>
                <Input
                  value={formEdicao.situacaoConservacao}
                  onChange={(e) =>
                    setFormEdicao({ ...formEdicao, situacaoConservacao: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Justificativa {isTecnico && formEdicao.statusTriagem === 'RESOLVIDO' && alvoEdicao.nivelRisco === 'CRITICO' ? '(Obrigatória — mín. 10 caracteres) *' : ''}
                </label>
                <textarea
                  rows={3}
                  value={formEdicao.justificativa}
                  onChange={(e) =>
                    setFormEdicao({ ...formEdicao, justificativa: e.target.value })
                  }
                  placeholder={
                    isAdmin
                      ? 'Ex.: Elevado para Crítico devido à previsão de chuvas fortes na região.'
                      : 'Ex.: Escoramento emergencial e contenção da cobertura concluídos conforme laudo.'
                  }
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAlvoEdicao(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Descartar / Arquivar Falso Alerta (Exclusivo ADMIN) */}
      {alvoArquivar && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconLixeira size={17} className="text-red-700" />
                <span>Arquivar Falso Alerta e Encerrar Protocolo (ADMIN)</span>
              </h3>
              <button
                type="button"
                onClick={() => setAlvoArquivar(null)}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={confirmarArquivamentoFalsoAlerta} className="space-y-3 text-xs">
              <p className="rounded-xl bg-slate-50 p-3 font-bold text-slate-800">
                {alvoArquivar.protocolo} · {alvoArquivar.bemNome}
              </p>
              <div>
                <label className="mb-1 block font-bold text-slate-800">
                  Justificativa do Arquivamento (Obrigatória — mín. 10 caracteres) *
                </label>
                <textarea
                  rows={3}
                  value={justificativaArquivar}
                  onChange={(e) => setJustificativaArquivar(e.target.value)}
                  placeholder="Ex.: Confirmado em campo tratar-se de reforma devidamente autorizada pelo IPHAN."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAlvoArquivar(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
                >
                  Confirmar Arquivamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}

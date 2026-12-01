import { useEffect, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import type { BemCulturalDTO, PageDTO, SalvaguardaDTO } from '../../types/dtos';
import {
  IconAdminWizard,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSetaDireita,
  IconSincronizarPwa,
  IconTamborCrioula,
} from '../../components/icons/SipmaIcons';

type StatusCicloSalvaguarda = 'PLANEJADO' | 'ATIVO' | 'CONCLUIDO' | 'CANCELADO';

export const SalvaguardaPage = () => {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [bemId, setBemId] = useState('');
  const [apenasImateriaisNoSeletor, setApenasImateriaisNoSeletor] = useState(false);
  const [planos, setPlanos] = useState<SalvaguardaDTO[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<string>('TODOS');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Estado do formulário de Criação
  const [planoAcao, setPlanoAcao] = useState('');
  const [objetivoMetas, setObjetivoMetas] = useState('');
  const [statusCriacao, setStatusCriacao] = useState<StatusCicloSalvaguarda>('PLANEJADO');
  const [dataInicio, setDataInicio] = useState('2026-10-21');
  const [dataPrevisaoFim, setDataPrevisaoFim] = useState('2027-12-31');

  // Estado do Modal de Edição de Metas, Vigência e Ciclo de Vida (TECNICO & ADMIN)
  const [planoEmEdicao, setPlanoEmEdicao] = useState<SalvaguardaDTO | null>(null);
  const [editPlanoAcao, setEditPlanoAcao] = useState('');
  const [editObjetivoMetas, setEditObjetivoMetas] = useState('');
  const [editStatus, setEditStatus] = useState<StatusCicloSalvaguarda>('ATIVO');
  const [editDataInicio, setEditDataInicio] = useState('');
  const [editDataPrevisaoFim, setEditDataPrevisaoFim] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // Estado do Modal de Solicitação de Remoção Lógica pelo TECNICO
  const [planoSolicitarRemocao, setPlanoSolicitarRemocao] = useState<SalvaguardaDTO | null>(null);
  const [motivoSolicitacaoTecnico, setMotivoSolicitacaoTecnico] = useState('');
  const [enviandoSolicitacao, setEnviandoSolicitacao] = useState(false);

  // Estado do Modal de Exclusão Administrativa (Soft Delete — Exclusivo ADMIN)
  const [planoParaSoftDelete, setPlanoParaSoftDelete] = useState<SalvaguardaDTO | null>(null);
  const [motivoExclusaoAdmin, setMotivoExclusaoAdmin] = useState('DUPLICIDADE_OU_TESTE');
  const [justificativaExclusaoAdmin, setJustificativaExclusaoAdmin] = useState('');
  const [executandoSoftDelete, setExecutandoSoftDelete] = useState(false);

  const perfilAtivo = usuario?.perfil || 'TECNICO';
  const isAdmin = perfilAtivo === 'ADMIN';
  const isTecnico = perfilAtivo === 'TECNICO';

  const carregarPlanos = async (idAlvo: string) => {
    if (!idAlvo) return;
    setCarregando(true);
    setErro(null);
    try {
      const response = await api.get<SalvaguardaDTO[]>(`/v1/salvaguardas/bem/${idAlvo.trim()}`);
      setPlanos(response.data);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', { params: { size: 100 } })
      .then((r) => {
        setBens(r.data.content);
        const bemImaterial = r.data.content.find((b) => b.natureza === 'IMATERIAL');
        const idInicial = bemImaterial?.id || r.data.content[0]?.id || '';
        if (idInicial) {
          setBemId(idInicial);
        }
      })
      .catch((e: Error) => setErro(e.message));
  }, []);

  useEffect(() => {
    if (bemId) {
      void carregarPlanos(bemId);
    }
  }, [bemId]);

  const consultar = async (event: FormEvent) => {
    event.preventDefault();
    await carregarPlanos(bemId);
  };

  const criarPlano = async (event: FormEvent) => {
    event.preventDefault();
    if (!bemId) return;

    if (isTecnico && statusCriacao !== 'PLANEJADO' && statusCriacao !== 'ATIVO') {
      setErro(
        'Regra Operacional (RBAC): Ao criar um novo Plano de Salvaguarda, o perfil TECNICO deve iniciar o registro com Status PLANEJADO ou ATIVO.',
      );
      return;
    }

    setSalvando(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.post('/v1/salvaguardas', {
        bemCulturalId: bemId.trim(),
        planoAcao: planoAcao.trim(),
        objetivo: objetivoMetas.trim() || undefined,
        status: statusCriacao,
        dataInicio: dataInicio || undefined,
        dataPrevisaoFim: dataPrevisaoFim || undefined,
        responsavelId: usuario?.id || '00000000-0000-0000-0000-000000000001',
      });
      setSucesso(
        'Plano de salvaguarda cadastrado com sucesso (RN02 validada) e vinculado à Trilha de Auditoria.',
      );
      setPlanoAcao('');
      setObjetivoMetas('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirModalEdicao = (plano: SalvaguardaDTO) => {
    setErro(null);
    setSucesso(null);
    setPlanoEmEdicao(plano);
    setEditPlanoAcao(plano.planoAcao || '');
    setEditObjetivoMetas(plano.objetivo || '');
    const st = (plano.status || 'ATIVO') as StatusCicloSalvaguarda;
    setEditStatus(
      ['PLANEJADO', 'ATIVO', 'CONCLUIDO', 'CANCELADO'].includes(st) ? st : 'ATIVO',
    );
    setEditDataInicio(plano.dataInicio || '2026-10-21');
    setEditDataPrevisaoFim(plano.dataPrevisaoFim || '2027-12-31');
  };

  const salvarEdicaoPlano = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoEmEdicao) return;
    setSalvandoEdicao(true);
    setErro(null);
    try {
      await api.put(`/v1/salvaguardas/${planoEmEdicao.id}`, {
        bemCulturalId: planoEmEdicao.bemCulturalId || bemId,
        planoAcao: editPlanoAcao.trim(),
        objetivo: editObjetivoMetas.trim() || undefined,
        status: editStatus,
        dataInicio: editDataInicio || undefined,
        dataPrevisaoFim: editDataPrevisaoFim || undefined,
        responsavelId: planoEmEdicao.responsavelId || usuario?.id,
      });
      setSucesso(
        `Plano de salvaguarda atualizado com sucesso! Novo status do ciclo de vida: ${editStatus}.`,
      );
      setPlanoEmEdicao(null);
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const alterarStatusRapido = async (
    plano: SalvaguardaDTO,
    novoStatus: StatusCicloSalvaguarda,
  ) => {
    setErro(null);
    setSucesso(null);
    try {
      await api.put(`/v1/salvaguardas/${plano.id}`, {
        bemCulturalId: plano.bemCulturalId || bemId,
        planoAcao: plano.planoAcao,
        objetivo: plano.objetivo,
        status: novoStatus,
        dataInicio: plano.dataInicio,
        dataPrevisaoFim: plano.dataPrevisaoFim,
        responsavelId: plano.responsavelId || usuario?.id,
      });
      setSucesso(`Ciclo de vida do plano alterado para ${novoStatus} com sucesso.`);
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const enviarSolicitacaoRemocaoTecnico = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoSolicitarRemocao) return;
    if (motivoSolicitacaoTecnico.trim().length < 10) {
      setErro(
        'Descreva o erro grosseiro de cadastro ou duplicidade com no mínimo 10 caracteres para solicitar a remoção lógica ao ADMIN.',
      );
      return;
    }

    setEnviandoSolicitacao(true);
    setErro(null);
    try {
      await api.post(`/v1/salvaguardas/${planoSolicitarRemocao.id}/solicitar-remocao`, {
        motivo: motivoSolicitacaoTecnico.trim(),
      });
      setSucesso(
        'Solicitação de remoção lógica enviada ao ADMIN e registrada na Trilha de Auditoria.',
      );
      setPlanoSolicitarRemocao(null);
      setMotivoSolicitacaoTecnico('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setEnviandoSolicitacao(false);
    }
  };

  const confirmarSoftDeleteAdmin = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoParaSoftDelete || !isAdmin) return;
    if (justificativaExclusaoAdmin.trim().length < 10) {
      setErro(
        'Informe a justificativa administrativa (mínimo de 10 caracteres) para gravação na Trilha de Auditoria.',
      );
      return;
    }

    setExecutandoSoftDelete(true);
    setErro(null);
    try {
      await api.delete(`/v1/salvaguardas/${planoParaSoftDelete.id}`, {
        params: {
          motivo: motivoExclusaoAdmin,
          justificativa: justificativaExclusaoAdmin.trim(),
        },
        data: {
          motivo: motivoExclusaoAdmin,
          justificativa: justificativaExclusaoAdmin.trim(),
        },
      });
      setSucesso(
        'Plano de salvaguarda excluído administrativamente (Soft Delete) pelo ADMIN e registrado na Trilha de Auditoria.',
      );
      setPlanoParaSoftDelete(null);
      setJustificativaExclusaoAdmin('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setExecutandoSoftDelete(false);
    }
  };

  const bensExibidosNoSeletor = apenasImateriaisNoSeletor
    ? bens.filter((b) => b.natureza === 'IMATERIAL')
    : bens;
  const bemSelecionado = bens.find((b) => b.id === bemId);
  const isBemImaterial = bemSelecionado?.natureza === 'IMATERIAL';

  const planosFiltrados = planos.filter((p) => {
    if (filtroStatus === 'TODOS') return true;
    return p.status === filtroStatus;
  });

  return (
    <PageShell
      title="Planos de salvaguarda"
      subtitle="Políticas públicas de fomento, transmissão de saberes, oficinas e inventários participativos do Patrimônio Imaterial (Regra RN02)."
    >
      {/* Banner da Matriz RBAC e Regra RN02 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B0912] to-[#0F2C3D] text-amber-300">
              <IconTamborCrioula size={22} />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
                Governança do Patrimônio Imaterial · Decreto nº 3.551/2000 &amp; Regra RN02
              </span>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Acesso Exclusivo <span className="text-[#0F2C3D]">ADMIN &amp; TECNICO</span> · Perfil
                Ativo: <span className="text-emerald-800">{perfilAtivo}</span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${
                isAdmin
                  ? 'border-amber-300 bg-amber-50 text-amber-950'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-950'
              }`}
            >
              <IconCadeado size={13} />
              <span>
                {isAdmin
                  ? 'ADMIN · Supervisão Estadual, Edição Irrestrita & Soft Delete Auditado'
                  : 'TECNICO · Execução de Políticas Culturais, Metas & Ciclo de Vida'}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 text-xs md:grid-cols-3">
          <div
            className={`rounded-xl border p-3.5 ${
              isTecnico
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <IconTamborCrioula size={15} className="text-emerald-800" />
                <span>1. Perfil TECNICO (Perito IPHAN/SECMA)</span>
              </span>
              {isTecnico && (
                <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] text-white">
                  SEU PERFIL
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              <strong>Criar:</strong> Cadastra planos em bens <code className="font-mono">IMATERIAL</code>{' '}
              iniciando com <code className="font-mono">PLANEJADO</code> ou{' '}
              <code className="font-mono">ATIVO</code>. <strong>Editar:</strong> Atualiza metas e
              muda status para <code className="font-mono">ATIVO</code>,{' '}
              <code className="font-mono">CONCLUIDO</code> ou{' '}
              <code className="font-mono">CANCELADO</code>. <strong>Remover (Restrito):</strong>{' '}
              Cancela via edição ou solicita remoção lógica ao ADMIN.
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 ${
              isAdmin ? 'border-amber-300 bg-amber-50/70' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <IconEscudoOuvidoria size={15} className="text-amber-700" />
                <span>2. Perfil ADMIN (Administrador Geral SECMA)</span>
              </span>
              {isAdmin && (
                <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] text-slate-950">
                  SEU PERFIL
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              <strong>Criar &amp; Editar Irrestrito:</strong> Oficializa planos estratégicos, supre
              vacância técnica e valida prazos de vigência e metas.{' '}
              <strong>Remover Irrestrito (Soft Delete):</strong> Exclui administrativamente testes,
              duplicidades ou erros com registro na Trilha de Auditoria.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <IconCadeado size={15} className="text-red-700" />
                <span>3. Perfis JURIDICO, CONSULTOR e LEITOR</span>
              </span>
              <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-900">
                BLOQUEADOS DA ROTA
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              Totalmente excluídos da rota <code className="font-mono">/admin/salvaguarda</code> para
              impedir que consultores externos ou procuradores manipulem metas de políticas públicas
              ou recursos de fomento imaterial.
            </p>
          </div>
        </div>
      </section>

      {erro && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
        >
          {erro}
        </div>
      )}
      {sucesso && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          {sucesso}
        </div>
      )}

      {/* Seletor de Bem Cultural com Verificação RN02 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="seletor-bem-salvaguarda"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900"
          >
            <IconTamborCrioula size={17} className="text-amber-700" />
            <span>
              Selecionar Bem Cultural (Regra RN02: Exclusivo para Bens de Natureza IMATERIAL)
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setApenasImateriaisNoSeletor((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <IconFiltro size={13} />
              <span>
                {apenasImateriaisNoSeletor
                  ? 'Exibindo apenas Bens IMATERIAIS'
                  : 'Filtrar apenas Bens IMATERIAIS'}
              </span>
            </button>
            {bemSelecionado && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isBemImaterial
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-red-100 text-red-900'
                }`}
              >
                Natureza: {bemSelecionado.natureza}{' '}
                {isBemImaterial ? '✓ Elegível (RN02)' : '✕ Bloqueado pela RN02'}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={consultar} className="flex flex-wrap gap-2">
          <select
            id="seletor-bem-salvaguarda"
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none"
            value={bemId}
            onChange={(e) => setBemId(e.target.value)}
          >
            {bensExibidosNoSeletor.map((bem) => (
              <option key={bem.id} value={bem.id}>
                {bem.codigo} — {bem.nome} [{bem.natureza}]
              </option>
            ))}
          </select>
          <button
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-900"
            type="submit"
          >
            <IconSincronizarPwa size={14} />
            <span>Atualizar Consulta</span>
          </button>
        </form>

        {bemSelecionado && !isBemImaterial && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
            <strong>Aviso da Regra de Negócio RN02:</strong> O bem selecionado (
            <strong>{bemSelecionado.nome}</strong>) possui natureza{' '}
            <code className="font-mono font-bold">{bemSelecionado.natureza}</code>. Caso tente
            submeter um Plano de Salvaguarda para este bem, o backend Spring Boot rejeitará a
            operação com erro de regra de negócio, pois Planos de Salvaguarda destinam-se
            exclusivamente ao Patrimônio Imaterial.
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Cadastro de Novo Plano de Salvaguarda */}
        <form
          onSubmit={criarPlano}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
        >
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              {isAdmin
                ? 'Cadastro Estratégico / Suprimento de Vacância (ADMIN)'
                : 'Desenho e Execução de Política Cultural (TECNICO)'}
            </span>
            <h2 className="mt-0.5 inline-flex items-center gap-2 font-serif text-lg font-bold text-slate-900">
              <IconTamborCrioula size={19} className="text-amber-700" />
              <span>Cadastrar Novo Plano de Salvaguarda</span>
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Vincule ações concretas (oficinas de transmissão de saberes, fomento a mestres e
              inventários participativos) às comunidades detentoras.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Título / Plano de Ação Principal *
            </label>
            <textarea
              value={planoAcao}
              onChange={(e) => setPlanoAcao(e.target.value)}
              required
              className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Ex.: Programa de Transmissão Intergeracional dos Toques de Tambor de Crioula e Apoio aos Mestres Artesãos..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Metas Detalhadas, Oficinas e Indicadores de Execução
            </label>
            <textarea
              value={objetivoMetas}
              onChange={(e) => setObjetivoMetas(e.target.value)}
              className="min-h-20 w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Ex.: Meta 1: Realizar 12 oficinas de afinação e parelha; Meta 2: Documentar 30 mestres cantadores..."
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status Inicial
              </label>
              <select
                value={statusCriacao}
                onChange={(e) => setStatusCriacao(e.target.value as StatusCicloSalvaguarda)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-semibold"
              >
                <option value="PLANEJADO">PLANEJADO</option>
                <option value="ATIVO">ATIVO</option>
                {isAdmin && (
                  <>
                    <option value="CONCLUIDO">CONCLUIDO (ADMIN)</option>
                    <option value="CANCELADO">CANCELADO (ADMIN)</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Início da Vigência
              </label>
              <Input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Previsão de Fim
              </label>
              <Input
                type="date"
                value={dataPrevisaoFim}
                onChange={(e) => setDataPrevisaoFim(e.target.value)}
              />
            </div>
          </div>

          {isTecnico && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
              <strong>Ciclo de Vida (TECNICO):</strong> Novos planos iniciam como{' '}
              <strong>PLANEJADO</strong> ou <strong>ATIVO</strong>. Após o cadastro, utilize a
              edição nos cartões ao lado para avançar o status para <strong>CONCLUIDO</strong> ou{' '}
              <strong>CANCELADO</strong>.
            </p>
          )}

          <button
            type="submit"
            disabled={salvando}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
          >
            <IconAdminWizard size={16} />
            <span>{salvando ? 'Salvando...' : 'Registrar Plano de Salvaguarda'}</span>
          </button>
        </form>

        {/* Coluna Direita: Listagem de Planos, Gestão de Ciclo de Vida e Remoção/Soft Delete */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Planos de Salvaguarda Vinculados ({planosFiltrados.length})
              </h2>
              <p className="text-xs text-slate-500">
                Acompanhamento de metas, prazos de vigência e solicitações de auditoria
              </p>
            </div>

            <div className="flex items-center gap-2">
              <IconFiltro size={15} className="text-emerald-800" />
              <select
                aria-label="Filtrar planos por status"
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="TODOS">Todos os Status ({planos.length})</option>
                <option value="PLANEJADO">PLANEJADO</option>
                <option value="ATIVO">ATIVO</option>
                <option value="CONCLUIDO">CONCLUIDO</option>
                <option value="CANCELADO">CANCELADO / Soft Delete</option>
              </select>
            </div>
          </div>

          {carregando && <p className="text-sm text-slate-500">Carregando planos...</p>}
          {!carregando && planosFiltrados.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              Nenhum plano de salvaguarda encontrado para este bem cultural.
            </p>
          )}

          <div className="space-y-3.5">
            {planosFiltrados.map((plano) => {
              const isSoftDeleted = Boolean(plano.excluidoLogicamente);
              const temSolicitacaoRemocao = Boolean(plano.solicitacaoRemocaoAdmin);

              return (
                <article
                  key={plano.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm space-y-3 transition ${
                    isSoftDeleted
                      ? 'border-red-200 bg-red-50/20 opacity-85'
                      : temSolicitacaoRemocao
                        ? 'border-amber-300 bg-amber-50/20'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          plano.status === 'ATIVO' || plano.status === 'EM_EXECUCAO'
                            ? 'bg-emerald-100 text-emerald-900'
                            : plano.status === 'CONCLUIDO' || plano.status === 'CONCLUIDA'
                              ? 'bg-sky-100 text-sky-900'
                              : plano.status === 'CANCELADO' || plano.status === 'CANCELADA'
                                ? 'bg-red-100 text-red-900'
                                : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {plano.status}
                      </span>

                      {isSoftDeleted && (
                        <span className="rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-900">
                          Excluído Administrativamente (Soft Delete ADMIN)
                        </span>
                      )}

                      {temSolicitacaoRemocao && !isSoftDeleted && (
                        <span className="rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                          Solicitação de Remoção Técnica Pendente
                        </span>
                      )}
                    </div>

                    <span className="font-mono text-xs text-slate-400">{plano.id}</span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 leading-relaxed">
                    {plano.planoAcao}
                  </p>

                  {plano.objetivo && (
                    <p className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                      <strong className="text-slate-900">Metas / Histórico Auditado:</strong>{' '}
                      {plano.objetivo}
                    </p>
                  )}

                  {temSolicitacaoRemocao && plano.motivoSolicitacaoRemocao && !isSoftDeleted && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                      <strong>Solicitação do TECNICO para Remoção Lógica pelo ADMIN:</strong>{' '}
                      {plano.motivoSolicitacaoRemocao}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <IconRelogioHistorico size={13} />
                      <span>
                        Vigência: {plano.dataInicio ?? 'Não informado'} até{' '}
                        {plano.dataPrevisaoFim ?? 'Não informada'}
                      </span>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Transições Rápidas de Ciclo de Vida (TECNICO & ADMIN) */}
                      {!isSoftDeleted && plano.status === 'PLANEJADO' && (
                        <button
                          type="button"
                          onClick={() => void alterarStatusRapido(plano, 'ATIVO')}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                          <span>Iniciar Execução (ATIVO)</span>
                          <IconSetaDireita size={12} />
                        </button>
                      )}

                      {!isSoftDeleted &&
                        (plano.status === 'ATIVO' || plano.status === 'EM_EXECUCAO') && (
                          <button
                            type="button"
                            onClick={() => void alterarStatusRapido(plano, 'CONCLUIDO')}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-900 hover:bg-sky-100"
                          >
                            <span>Marcar CONCLUÍDO</span>
                            <IconSetaDireita size={12} />
                          </button>
                        )}

                      {/* Botão Editar Metas / Vigência / Status */}
                      {(!isSoftDeleted || isAdmin) && (
                        <button
                          type="button"
                          onClick={() => abrirModalEdicao(plano)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                        >
                          <IconEditar size={13} />
                          <span>Editar Metas / Status</span>
                        </button>
                      )}

                      {/* Ação de Remoção: TECNICO (Solicitar Remoção ou Cancelar) vs ADMIN (Soft Delete Irrestrito) */}
                      {isAdmin ? (
                        !isSoftDeleted && (
                          <button
                            type="button"
                            onClick={() => {
                              setErro(null);
                              setSucesso(null);
                              setPlanoParaSoftDelete(plano);
                              setMotivoExclusaoAdmin(
                                temSolicitacaoRemocao
                                  ? 'SOLICITACAO_TECNICA_ERRO_CADASTRO'
                                  : 'DUPLICIDADE_OU_TESTE',
                              );
                              setJustificativaExclusaoAdmin(
                                plano.motivoSolicitacaoRemocao || '',
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                          >
                            <IconLixeira size={13} />
                            <span>Excluir (Soft Delete ADMIN)</span>
                          </button>
                        )
                      ) : (
                        !isSoftDeleted && (
                          <button
                            type="button"
                            onClick={() => {
                              setErro(null);
                              setSucesso(null);
                              setPlanoSolicitarRemocao(plano);
                              setMotivoSolicitacaoTecnico('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-100"
                          >
                            <IconEscudoOuvidoria size={13} />
                            <span>Solicitar Remoção ao ADMIN</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* MODAL 1: Edição de Metas, Prazos de Vigência e Ciclo de Vida (TECNICO & ADMIN) */}
      {planoEmEdicao && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-edicao-salvaguarda"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={salvarEdicaoPlano}
            className="w-full max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  {isAdmin
                    ? 'Supervisão e Validação de Diretrizes (ADMIN)'
                    : 'Atualização de Metas e Ciclo de Vida (TECNICO)'}
                </span>
                <h3
                  id="titulo-modal-edicao-salvaguarda"
                  className="font-serif text-xl font-bold text-slate-900"
                >
                  Editar Plano de Salvaguarda
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlanoEmEdicao(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Plano de Ação Principal *
              </label>
              <textarea
                value={editPlanoAcao}
                onChange={(e) => setEditPlanoAcao(e.target.value)}
                required
                className="min-h-20 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Metas Alcançadas, Oficinas Realizadas e Parecer de Acompanhamento
              </label>
              <textarea
                value={editObjetivoMetas}
                onChange={(e) => setEditObjetivoMetas(e.target.value)}
                className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                placeholder="Registre o avanço das oficinas, entregas de inventário participativo ou motivo de inviabilidade..."
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Status do Ciclo de Vida
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as StatusCicloSalvaguarda)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold"
                >
                  <option value="PLANEJADO">PLANEJADO</option>
                  <option value="ATIVO">ATIVO (Em Execução)</option>
                  <option value="CONCLUIDO">CONCLUIDO (Metas Entregues)</option>
                  <option value="CANCELADO">CANCELADO (Plano Inviabilizado)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Início da Vigência
                </label>
                <Input
                  type="date"
                  value={editDataInicio}
                  onChange={(e) => setEditDataInicio(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Previsão de Fim
                </label>
                <Input
                  type="date"
                  value={editDataPrevisaoFim}
                  onChange={(e) => setEditDataPrevisaoFim(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setPlanoEmEdicao(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvandoEdicao}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
              >
                <IconSalvarLocal size={14} />
                <span>{salvandoEdicao ? 'Salvando...' : 'Salvar Metas e Ciclo de Vida'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: Solicitação de Remoção Lógica ao ADMIN (Exclusivo TECNICO) */}
      {planoSolicitarRemocao && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-solicitar-remocao"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={enviarSolicitacaoRemocaoTecnico}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-amber-100 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  <IconEscudoOuvidoria size={14} />
                  <span>Governança RBAC · Perfil TECNICO</span>
                </span>
                <h3
                  id="titulo-modal-solicitar-remocao"
                  className="mt-1 font-serif text-xl font-bold text-slate-900"
                >
                  Solicitar Remoção Lógica ao Administrador
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlanoSolicitarRemocao(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>

            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              <strong>Regra para TECNICO:</strong> O Técnico não realiza exclusão física ou
              administrativa direta. Se o plano foi apenas inviabilizado, utilize{' '}
              <strong>Editar Metas / Status</strong> para alterar o status para{' '}
              <code className="font-mono">CANCELADO</code>. Para erro grosseiro de cadastro ou
              duplicidade, envie a solicitação abaixo ao <strong>ADMIN</strong>.
            </p>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Descrição do Erro de Cadastro ou Duplicidade (mín. 10 caracteres) *
              </label>
              <textarea
                value={motivoSolicitacaoTecnico}
                onChange={(e) => setMotivoSolicitacaoTecnico(e.target.value)}
                required
                minLength={10}
                className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                placeholder="Explique o erro material ou informe o ID do plano duplicado para análise do Administrador..."
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setPlanoSolicitarRemocao(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={enviandoSolicitacao}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <IconEscudoOuvidoria size={14} />
                <span>
                  {enviandoSolicitacao
                    ? 'Enviando ao ADMIN...'
                    : 'Enviar Solicitação Auditada ao ADMIN'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: Exclusão Administrativa Soft Delete (Exclusivo ADMIN) */}
      {planoParaSoftDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-soft-delete-salvaguarda"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={confirmarSoftDeleteAdmin}
            className="w-full max-w-xl space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-red-100 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
                  <IconEscudoOuvidoria size={14} />
                  <span>Autoridade Exclusiva ADMIN · Soft Delete Auditado</span>
                </span>
                <h3
                  id="titulo-modal-soft-delete-salvaguarda"
                  className="mt-1 font-serif text-xl font-bold text-slate-900"
                >
                  Excluir Administrativamente Plano de Salvaguarda
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlanoParaSoftDelete(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-red-950">
              <strong>Rastreabilidade Perpétua:</strong> O registro sofrerá{' '}
              <strong>Exclusão Lógica (Soft Delete)</strong> e ficará cravado na Trilha de Auditoria
              com seu e-mail (<code className="font-mono">{usuario?.email}</code>), IP de origem e
              justificativa.
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Motivo da Exclusão Administrativa *
              </label>
              <select
                value={motivoExclusaoAdmin}
                onChange={(e) => setMotivoExclusaoAdmin(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-semibold"
              >
                <option value="DUPLICIDADE_OU_TESTE">
                  Cadastro Indevido (Registro de Teste ou Duplicidade)
                </option>
                <option value="SOLICITACAO_TECNICA_ERRO_CADASTRO">
                  Atendimento à Solicitação de Erro Material do Técnico
                </option>
                <option value="DESCONFORMIDADE_DIRETRIZES_SECMA">
                  Desconformidade com Diretrizes Estratégicas da SECMA
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Justificativa Obrigatória para a Trilha de Auditoria (mín. 10 caracteres) *
              </label>
              <textarea
                value={justificativaExclusaoAdmin}
                onChange={(e) => setJustificativaExclusaoAdmin(e.target.value)}
                required
                minLength={10}
                className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                placeholder="Fundamente a exclusão administrativa para registro na Trilha de Auditoria..."
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setPlanoParaSoftDelete(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={executandoSoftDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
              >
                <IconLixeira size={14} />
                <span>
                  {executandoSoftDelete
                    ? 'Executando Soft Delete...'
                    : 'Confirmar Exclusão Lógica Auditada'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
};

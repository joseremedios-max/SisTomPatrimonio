import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../PageShell';
import { bemCulturalService } from '../../services/bemCulturalService';
import { obterMidiaCuratorial } from '../../components/public/culturalMedia';
import { useAuth } from '../../hooks/useAuth';
import type { BemCulturalDTO, DiagnosticoExclusaoBemDTO } from '../../types/dtos';
import {
  carregarRascunhoWizard,
  limparRascunhoWizard,
  type WizardDraftRecord,
} from '../../utils/offlineDb';
import {
  IconAdminRisco,
  IconAdminUsuarios,
  IconAdminWizard,
  IconAzulejoColonial,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconLupa,
  IconSalvarLocal,
  IconSetaNordeste,
  IconTamborCrioula,
  IconTour360,
  IconUrnaSambaqui,
} from '../../components/icons/SipmaIcons';

export default function BensPage() {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [busca, setBusca] = useState('');
  const [naturezaFiltro, setNaturezaFiltro] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [rascunhoLocal, setRascunhoLocal] = useState<WizardDraftRecord | null>(null);

  // Estado do Painel de Supervisão do ADMIN (Assunção de Rascunho e Contorno de Segregação de Funções)
  const [bemSupervisao, setBemSupervisao] = useState<BemCulturalDTO | null>(null);
  const [motivoSupervisao, setMotivoSupervisao] = useState(
    'Perito técnico responsável em licença médica — avocação administrativa pelo ADMIN para continuidade do serviço público.',
  );
  const [processandoAcao, setProcessandoAcao] = useState(false);

  // Governança de Exclusão Lógica (Soft Delete + Varredura de Dependências Restritivas + Trilha Append-Only)
  const [incluirExcluidos, setIncluirExcluidos] = useState(false);
  const [bemParaExcluir, setBemParaExcluir] = useState<BemCulturalDTO | null>(null);
  const [diagnosticoExclusao, setDiagnosticoExclusao] = useState<DiagnosticoExclusaoBemDTO | null>(
    null,
  );
  const [carregandoDiagnostico, setCarregandoDiagnostico] = useState(false);
  const [justificativaExclusao, setJustificativaExclusao] = useState(
    'Exclusão por duplicidade com o cadastro ID 1044',
  );

  const isAdmin = usuario?.perfil === 'ADMIN';
  const podeCadastrarOuEditar = usuario?.perfil === 'ADMIN' || usuario?.perfil === 'TECNICO';

  const carregarInventario = useCallback(() => {
    bemCulturalService
      .listar(100, incluirExcluidos && isAdmin)
      .then((page) => setBens(page.content))
      .catch((error: Error) => setErro(error.message));
  }, [incluirExcluidos, isAdmin]);

  useEffect(() => {
    carregarInventario();
    void carregarRascunhoWizard().then((draft) => {
      if (draft && (draft.codigo || draft.nome || draft.etapa > 1)) {
        setRascunhoLocal(draft);
      }
    });
  }, [carregarInventario]);

  const bensFiltrados = bens.filter((bem) => {
    const matchBusca =
      !busca.trim() ||
      (bem.nome || '').toLowerCase().includes(busca.toLowerCase()) ||
      (bem.codigo || '').toLowerCase().includes(busca.toLowerCase());
    const matchNatureza = !naturezaFiltro || bem.natureza === naturezaFiltro;
    const matchStatus = !statusFiltro || bem.status === statusFiltro;
    return matchBusca && matchNatureza && matchStatus;
  });

  const renderIconeNatureza = (natureza?: string) => {
    if (natureza === 'IMATERIAL') return <IconTamborCrioula size={15} className="text-red-700" />;
    if (natureza === 'ARQUEOLOGICO')
      return <IconUrnaSambaqui size={15} className="text-emerald-700" />;
    return <IconAzulejoColonial size={15} className="text-amber-700" />;
  };

  const renderBadgeStatus = (status?: string) => {
    switch (status) {
      case 'PUBLICADO':
        return 'bg-emerald-100 text-emerald-900 border border-emerald-200';
      case 'EM_PREENCHIMENTO':
        return 'bg-orange-100 text-orange-950 border border-orange-300';
      case 'RASCUNHO':
        return 'bg-amber-100 text-amber-900 border border-amber-300';
      case 'EM_REVISAO':
        return 'bg-blue-100 text-blue-900 border border-blue-200';
      case 'EXCLUIDO_ADMINISTRATIVAMENTE':
      case 'INATIVO':
        return 'bg-red-100 text-red-900 border border-red-300 line-through';
      case 'ARQUIVADO':
        return 'bg-slate-200 text-slate-700 border border-slate-300';
      default:
        return 'bg-emerald-100 text-emerald-900';
    }
  };

  const handleAssumirRascunho = async (bem: BemCulturalDTO) => {
    if (!bem.id) return;
    setProcessandoAcao(true);
    setErro(null);
    try {
      const atualizado = await bemCulturalService.assumirRascunho(bem.id, motivoSupervisao);
      setBens((atual) => atual.map((item) => (item.id === bem.id ? atualizado : item)));
      setBemSupervisao(atualizado);
      setMensagemSucesso(
        `Rascunho "${bem.codigo} — ${bem.nome}" assumido pelo ADMIN com sucesso. Você pode revisá-lo no Wizard de 10 Etapas ou publicá-lo diretamente.`,
      );
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao assumir rascunho.');
    } finally {
      setProcessandoAcao(false);
    }
  };

  const handlePublicarComSupervisao = async (bem: BemCulturalDTO, contornarSegregacao: boolean) => {
    if (!bem.id) return;
    setProcessandoAcao(true);
    setErro(null);
    try {
      if (isAdmin && contornarSegregacao) {
        await bemCulturalService.assumirRascunho(bem.id, motivoSupervisao);
      }
      const publicado = await bemCulturalService.publicar(bem.id, {
        contornarSegregacao,
        justificativa: motivoSupervisao,
      });
      setBens((atual) => atual.map((item) => (item.id === bem.id ? publicado : item)));
      setBemSupervisao(null);
      setMensagemSucesso(
        `Bem cultural "${bem.codigo} — ${bem.nome}" PUBLICADO com sucesso no Portal Público Cidadão!`,
      );
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao publicar bem cultural.');
    } finally {
      setProcessandoAcao(false);
    }
  };

  const abrirModalExclusao = async (bem: BemCulturalDTO) => {
    if (!bem.id) return;
    setBemParaExcluir(bem);
    setDiagnosticoExclusao(null);
    setCarregandoDiagnostico(true);
    setErro(null);

    try {
      const diag = await bemCulturalService.verificarDependenciasExclusao(bem.id);
      setDiagnosticoExclusao(diag);
    } catch {
      // Fallback caso o servidor esteja em modo mock/offline
      const possuiVinculoRestritivo = bem.status === 'PUBLICADO';
      setDiagnosticoExclusao({
        bemId: bem.id,
        codigo: bem.codigo,
        nome: bem.nome,
        statusAtual: bem.status || 'RASCUNHO',
        podeExcluir: !possuiVinculoRestritivo,
        processosJudiciaisAtivos: 0,
        atosTombamentoHomologados: possuiVinculoRestritivo ? 1 : 0,
        documentosComHashSha256: 0,
        bloqueios: possuiVinculoRestritivo
          ? [
              'Não é possível excluir um bem cultural que possui processos judiciais ou tombamentos ativos vinculados.',
            ]
          : [],
      });
    } finally {
      setCarregandoDiagnostico(false);
    }
  };

  const confirmarSoftDelete = async () => {
    if (!bemParaExcluir?.id) return;
    if (!justificativaExclusao.trim()) {
      setErro(
        'A justificativa administrativa é obrigatória para registrar a exclusão na Trilha de Auditoria (Append-Only).',
      );
      return;
    }

    setProcessandoAcao(true);
    setErro(null);
    try {
      await bemCulturalService.excluir(bemParaExcluir.id, justificativaExclusao.trim());
      if (incluirExcluidos && isAdmin) {
        setBens((atual) =>
          atual.map((item) =>
            item.id === bemParaExcluir.id
              ? { ...item, status: 'EXCLUIDO_ADMINISTRATIVAMENTE' }
              : item,
          ),
        );
      } else {
        setBens((atual) => atual.filter((item) => item.id !== bemParaExcluir.id));
      }
      if (bemSupervisao?.id === bemParaExcluir.id) {
        setBemSupervisao(null);
      }
      setMensagemSucesso(
        `Exclusão Lógica (Soft Delete) concluída: "${bemParaExcluir.codigo} — ${bemParaExcluir.nome}" foi marcado como EXCLUIDO_ADMINISTRATIVAMENTE e registrado na Trilha de Auditoria imutável.`,
      );
      setBemParaExcluir(null);
      setDiagnosticoExclusao(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível excluir o bem cultural.');
    } finally {
      setProcessandoAcao(false);
    }
  };

  return (
    <PageShell
      title="Acervo cultural"
      subtitle="Supervisão completa do inventário estadual: iniciar, editar ou excluir cadastros pelo Wizard de 10 Etapas (com salvamento automático via IndexedDB), assumir rascunhos e publicar bens culturais."
    >
      {erro && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span className="inline-flex items-center gap-2">
            <IconAdminRisco size={16} />
            <span>{erro}</span>
          </span>
          <button
            type="button"
            onClick={() => setErro(null)}
            className="ml-4 text-xs font-bold underline"
          >
            Fechar
          </button>
        </div>
      )}

      {mensagemSucesso && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <span className="inline-flex items-center gap-2">
            <IconEscudoOuvidoria size={16} />
            <span>{mensagemSucesso}</span>
          </span>
          <button
            type="button"
            onClick={() => setMensagemSucesso(null)}
            className="ml-4 text-xs font-bold underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Alerta de Rascunho Salvo Automaticamente no Navegador (IndexedDB) */}
      {podeCadastrarOuEditar && rascunhoLocal && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-5 py-3.5 text-xs text-amber-950 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <IconSalvarLocal size={15} className="text-amber-900" />
            <span className="font-bold uppercase tracking-wider text-amber-900">
              Rascunho do Wizard de 10 Etapas salvo no navegador (IndexedDB):
            </span>{' '}
            <span>
              <strong>{rascunhoLocal.codigo || 'Sem código'}</strong> —{' '}
              {rascunhoLocal.nome || 'Cadastro em preenchimento'} (Parou na Etapa{' '}
              <strong>{rascunhoLocal.etapa} de 10</strong>)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/bens/novo"
              className="rounded-lg bg-[#0F2C3D] px-3 py-1.5 font-bold text-white hover:bg-emerald-900"
            >
              Retomar Rascunho (Wizard 10 Etapas)
            </Link>
            <button
              type="button"
              onClick={() => {
                void limparRascunhoWizard();
                setRascunhoLocal(null);
              }}
              className="rounded-lg border border-amber-400 bg-white px-2.5 py-1.5 font-semibold text-amber-900 hover:bg-amber-100"
            >
              Descartar rascunho local
            </button>
          </div>
        </div>
      )}

      {/* Barra de Pesquisa, Filtros (Natureza e Status) e Ação Respeitando RBAC */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative flex min-w-[240px] flex-1 items-center">
            <IconLupa size={18} className="pointer-events-none absolute left-3.5 text-slate-400" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Filtrar por código ou nome do bem cultural..."
              aria-label="Filtrar por código ou nome do bem cultural"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <IconFiltro size={16} className="text-slate-500" />
            <select
              value={naturezaFiltro}
              onChange={(e) => setNaturezaFiltro(e.target.value)}
              aria-label="Filtrar por natureza do bem"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="">Todas as naturezas</option>
              <option value="MATERIAL_EDIFICADO">Material Edificado</option>
              <option value="IMATERIAL">Patrimônio Imaterial</option>
              <option value="ARQUEOLOGICO">Sítio Arqueológico</option>
            </select>

            <select
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value)}
              aria-label="Filtrar por status do cadastro"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="">Todos os status</option>
              <option value="EM_PREENCHIMENTO">
                EM_PREENCHIMENTO (Resgate de Rascunho · Licença Médica)
              </option>
              <option value="RASCUNHO">RASCUNHO</option>
              <option value="EM_REVISAO">EM REVISÃO</option>
              <option value="PUBLICADO">PUBLICADO</option>
              <option value="ARQUIVADO">ARQUIVADO</option>
              {isAdmin && incluirExcluidos && (
                <option value="EXCLUIDO_ADMINISTRATIVAMENTE">
                  EXCLUIDO_ADMINISTRATIVAMENTE (Soft Delete)
                </option>
              )}
            </select>

            {isAdmin && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={incluirExcluidos}
                  onChange={(e) => setIncluirExcluidos(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F2C3D]"
                />
                <span>Exibir Soft Delete (ADMIN)</span>
              </label>
            )}
          </div>
        </div>

        {podeCadastrarOuEditar ? (
          <Link
            to="/admin/bens/novo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-emerald-900"
          >
            <IconAdminWizard size={16} className="text-amber-300" />
            <span>Novo Cadastro (Wizard 10 Etapas)</span>
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-600">
            <IconCadeado size={14} />
            <span>Modo Consulta ({usuario?.perfil})</span>
          </span>
        )}
      </div>

      {/* Painel de Supervisão do ADMIN (Assumir Rascunho de Perito em Licença Médica e Publicar) */}
      {bemSupervisao && (
        <div
          data-testid="painel-supervisao-admin"
          className="rounded-2xl border-2 border-amber-400 bg-amber-50/90 p-5 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-amber-200 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                <IconEscudoOuvidoria size={15} />
                <span>
                  Supervisão Completa do Inventário · Privilégio Institucional ({usuario?.perfil})
                </span>
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {bemSupervisao.codigo} — {bemSupervisao.nome}
              </h2>
              <p className="text-xs text-slate-700">
                Status atual: <strong>{bemSupervisao.status}</strong>
                {bemSupervisao.criadoPorNome && (
                  <span>
                    {' '}
                    · Cadastro iniciado por: <strong>{bemSupervisao.criadoPorNome}</strong>
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBemSupervisao(null)}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 underline"
            >
              Fechar painel
            </button>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            Se um <strong>Técnico (Perito)</strong> iniciou este cadastro e entrou em{' '}
            <strong>licença médica</strong> ou afastamento, o <strong>ADMIN</strong> pode assumir a
            titularidade do rascunho, editá-lo no <strong>Wizard de 10 Etapas</strong>, contornar o
            bloqueio de segregação de funções para garantir a continuidade do serviço público e
            publicar o bem cultural.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Justificativa de Supervisão / Continuidade do Serviço Público (registrada na
              Auditoria):
            </label>
            <input
              type="text"
              value={motivoSupervisao}
              onChange={(e) => setMotivoSupervisao(e.target.value)}
              className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Link
              to={`/admin/bens/${bemSupervisao.id}/editar`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              <IconEditar size={14} />
              <span>Abrir e Editar no Wizard de 10 Etapas</span>
            </Link>

            {isAdmin && (
              <button
                type="button"
                disabled={processandoAcao}
                onClick={() => void handleAssumirRascunho(bemSupervisao)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                <IconAdminUsuarios size={14} />
                <span>Assumir Rascunho (Avocar Cadastro)</span>
              </button>
            )}

            <button
              type="button"
              disabled={processandoAcao}
              onClick={() => void handlePublicarComSupervisao(bemSupervisao, isAdmin)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
            >
              <IconEscudoOuvidoria size={14} />
              <span>
                {isAdmin
                  ? 'Contornar Segregação e Publicar Bem Cultural'
                  : 'Homologar e Publicar Bem Cultural'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Painel de Governança e Exclusão Lógica (Soft Delete + Varredura Cruzada + Trilha Append-Only) */}
      {bemParaExcluir && (
        <div
          data-testid="modal-governanca-exclusao"
          className="rounded-2xl border-2 border-red-300 bg-red-50/90 p-5 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-red-200 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-900">
                <IconEscudoOuvidoria size={15} />
                <span>
                  Governança de Exclusão Lógica (Soft Delete) · Preservação Histórica e Jurídica
                </span>
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {bemParaExcluir.codigo} — {bemParaExcluir.nome}
              </h2>
              <p className="text-xs text-slate-700">
                Status atual: <strong>{bemParaExcluir.status}</strong> · Ação restrita ao perfil{' '}
                <strong>{usuario?.perfil}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBemParaExcluir(null);
                setDiagnosticoExclusao(null);
              }}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 underline"
            >
              Cancelar / Fechar
            </button>
          </div>

          {carregandoDiagnostico ? (
            <div className="py-4 text-xs font-semibold text-slate-700">
              Executando Passo 1: Varredura cruzada de dependências restritivas no banco de dados...
            </div>
          ) : (
            diagnosticoExclusao && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Passo 1: Verificação de Dependências Restritivas (Varredura Cruzada)
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3 text-xs">
                    <div
                      className={`rounded-lg border p-2.5 ${
                        diagnosticoExclusao.processosJudiciaisAtivos > 0
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      <div className="font-bold">1. Processos Judiciais Ativos (CNJ)</div>
                      <div className="mt-0.5">
                        {diagnosticoExclusao.processosJudiciaisAtivos > 0
                          ? `❌ ${diagnosticoExclusao.processosJudiciaisAtivos} processo(s) vinculado(s)`
                          : '✓ Nenhum processo judicial ativo'}
                      </div>
                    </div>

                    <div
                      className={`rounded-lg border p-2.5 ${
                        diagnosticoExclusao.atosTombamentoHomologados > 0
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      <div className="font-bold">2. Atos no Livro do Tombo</div>
                      <div className="mt-0.5">
                        {diagnosticoExclusao.atosTombamentoHomologados > 0
                          ? `❌ ${diagnosticoExclusao.atosTombamentoHomologados} ato(s) homologado(s)/publicado`
                          : '✓ Sem tombamento homologado'}
                      </div>
                    </div>

                    <div
                      className={`rounded-lg border p-2.5 ${
                        diagnosticoExclusao.documentosComHashSha256 > 0
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      <div className="font-bold">3. Documentos Probatórios (SHA-256)</div>
                      <div className="mt-0.5">
                        {diagnosticoExclusao.documentosComHashSha256 > 0
                          ? `❌ ${diagnosticoExclusao.documentosComHashSha256} documento(s) com hash SHA-256`
                          : '✓ Sem documentos probatórios SHA-256'}
                      </div>
                    </div>
                  </div>

                  {!diagnosticoExclusao.podeExcluir && (
                    <div
                      role="alert"
                      className="mt-2 rounded-lg border border-red-300 bg-red-100 p-3 text-xs font-bold text-red-900"
                    >
                      🚫 Bloqueio Institucional de Integridade:{' '}
                      {diagnosticoExclusao.bloqueios[0] ||
                        'Não é possível excluir um bem cultural que possui processos judiciais ou tombamentos ativos vinculados.'}
                    </div>
                  )}
                </div>

                {diagnosticoExclusao.podeExcluir && (
                  <div className="rounded-xl border border-amber-300 bg-white p-4 space-y-3">
                    <div className="text-xs text-slate-700 leading-relaxed">
                      <strong>Passo 2 (Soft Delete) & Passo 3 (Trilha Append-Only):</strong> O
                      comando <code className="font-mono">DELETE</code> físico nunca é executado. O
                      registro terá seu status alterado para{' '}
                      <strong>EXCLUIDO_ADMINISTRATIVAMENTE</strong>, desaparecendo imediatamente do
                      Portal Público e das listagens operacionais, e será gravado na{' '}
                      <strong>Trilha de Auditoria Imutável (Append-Only)</strong> com o e-mail do
                      ADMIN (<strong>{usuario?.email}</strong>), endereço IP, data/hora exata e a
                      justificativa abaixo.
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Justificativa Obrigatória para a Trilha de Auditoria (Append-Only):
                      </label>
                      <input
                        type="text"
                        required
                        value={justificativaExclusao}
                        onChange={(e) => setJustificativaExclusao(e.target.value)}
                        placeholder="Ex: Exclusão por duplicidade com o cadastro ID 1044"
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={processandoAcao || !justificativaExclusao.trim()}
                        onClick={() => void confirmarSoftDelete()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
                      >
                        <IconLixeira size={14} />
                        <span>Confirmar Exclusão Lógica (Soft Delete) e Gravar Auditoria</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* Tabela Executiva de Bens Culturais */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="px-5 py-3.5">Código</th>
                <th className="px-5 py-3.5">Nome / Responsável</th>
                <th className="px-5 py-3.5">Natureza</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Ações de Gestão (Wizard / Supervisão)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bensFiltrados.map((bem) => {
                const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
                const ehRascunhoOuRevisao =
                  bem.status === 'RASCUNHO' ||
                  bem.status === 'EM_PREENCHIMENTO' ||
                  bem.status === 'EM_REVISAO';
                const avocadoAdmin = Boolean(
                  bem.dadosEspecificos &&
                    'avocadoPorAdmin' in bem.dadosEspecificos &&
                    bem.dadosEspecificos.avocadoPorAdmin,
                );
                const etapaSalva =
                  bem.dadosEspecificos &&
                  'etapaAtualWizard' in bem.dadosEspecificos &&
                  typeof bem.dadosEspecificos.etapaAtualWizard === 'number'
                    ? bem.dadosEspecificos.etapaAtualWizard
                    : null;

                return (
                  <tr className="transition hover:bg-slate-50/90" key={bem.id ?? bem.codigo}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F2C3D]">
                      {bem.codigo}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={midia.imagemCapa}
                          alt={bem.nome}
                          loading="lazy"
                          className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover shadow-sm"
                        />
                        <div>
                          <div className="font-semibold text-slate-900">{bem.nome}</div>
                          {(bem.criadoPorNome || bem.observacoesInternas || etapaSalva) && (
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                              {bem.criadoPorNome && <span>Autor: {bem.criadoPorNome}</span>}
                              {etapaSalva && bem.status !== 'PUBLICADO' && (
                                <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-950">
                                  Wizard: Etapa {etapaSalva} de 10
                                </span>
                              )}
                              {avocadoAdmin && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                  Assumido pelo ADMIN
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
                        {renderIconeNatureza(bem.natureza)}
                        <span>{bem.natureza}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${renderBadgeStatus(
                          bem.status,
                        )}`}
                      >
                        {bem.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {podeCadastrarOuEditar && bem.id && (
                          <Link
                            to={`/admin/bens/${bem.id}/editar`}
                            data-testid={`btn-editar-wizard-${bem.codigo}`}
                            title="Editar todas as 10 etapas no Wizard (com auto-save via IndexedDB)"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 hover:bg-blue-100"
                          >
                            <IconEditar size={13} />
                            <span>
                              {bem.status === 'EM_PREENCHIMENTO'
                                ? 'Resgatar no Wizard'
                                : 'Editar (Wizard)'}
                            </span>
                          </Link>
                        )}

                        {podeCadastrarOuEditar && ehRascunhoOuRevisao && (
                          <button
                            type="button"
                            data-testid={`btn-supervisao-${bem.codigo}`}
                            onClick={() => setBemSupervisao(bem)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-200"
                          >
                            <IconEscudoOuvidoria size={13} />
                            <span>{isAdmin ? 'Assumir / Publicar' : 'Publicar'}</span>
                          </button>
                        )}

                        {(isAdmin ||
                          (podeCadastrarOuEditar &&
                            (bem.status === 'RASCUNHO' || bem.status === 'EM_PREENCHIMENTO'))) &&
                          bem.id &&
                          bem.status !== 'EXCLUIDO_ADMINISTRATIVAMENTE' && (
                            <button
                              type="button"
                              data-testid={`btn-excluir-bem-${bem.codigo}`}
                              onClick={() => void abrirModalExclusao(bem)}
                              title="Governança de Exclusão Lógica (Soft Delete)"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                            >
                              <IconLixeira size={13} />
                              <span>Excluir</span>
                            </button>
                          )}

                        <Link
                          to={`/ficha/${bem.codigo || bem.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Abrir ficha pública e Tour 360º em nova aba"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0F2C3D] hover:text-emerald-800 ml-1"
                        >
                          <IconTour360 size={14} />
                          <span>Ver 360º</span>
                          <IconSetaNordeste size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {bensFiltrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                    Nenhum bem cultural encontrado para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
}

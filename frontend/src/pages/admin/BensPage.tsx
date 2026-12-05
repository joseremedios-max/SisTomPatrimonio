import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../PageShell';
import { bemCulturalService } from '../../services/bemCulturalService';
import { useAuth } from '../../hooks/useAuth';
import type { BemCulturalDTO, DiagnosticoExclusaoBemDTO } from '../../types/dtos';
import {
  carregarRascunhoWizard,
  limparRascunhoWizard,
  type WizardDraftRecord,
} from '../../utils/offlineDb';
import {
  IconAdminRisco,
  IconAdminWizard,
  IconCadeado,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLupa,
  IconSalvarLocal,
} from '../../components/icons/SipmaIcons';
import { PainelSupervisaoAdmin } from './bens/PainelSupervisaoAdmin';
import { ModalGovernancaExclusao } from './bens/ModalGovernancaExclusao';
import { BensTabela } from './bens/BensTabela';

export default function BensPage() {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [busca, setBusca] = useState('');
  const [naturezaFiltro, setNaturezaFiltro] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [rascunhoLocal, setRascunhoLocal] = useState<WizardDraftRecord | null>(null);

  const [bemSupervisao, setBemSupervisao] = useState<BemCulturalDTO | null>(null);
  const [motivoSupervisao, setMotivoSupervisao] = useState(
    'Perito técnico responsável em licença médica — avocação administrativa pelo ADMIN para continuidade do serviço público.',
  );
  const [processandoAcao, setProcessandoAcao] = useState(false);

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
      if (bemSupervisao?.id === bemParaExcluir.id) setBemSupervisao(null);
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
          <button type="button" onClick={() => setErro(null)} className="ml-4 text-xs font-bold underline">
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

      <PainelSupervisaoAdmin
        bemSupervisao={bemSupervisao}
        perfilUsuario={usuario?.perfil}
        isAdmin={isAdmin}
        motivoSupervisao={motivoSupervisao}
        processandoAcao={processandoAcao}
        onChangeMotivo={setMotivoSupervisao}
        onFechar={() => setBemSupervisao(null)}
        onAssumirRascunho={(b) => void handleAssumirRascunho(b)}
        onPublicar={(b, contornar) => void handlePublicarComSupervisao(b, contornar)}
      />

      <ModalGovernancaExclusao
        bemParaExcluir={bemParaExcluir}
        perfilUsuario={usuario?.perfil}
        emailUsuario={usuario?.email}
        diagnosticoExclusao={diagnosticoExclusao}
        carregandoDiagnostico={carregandoDiagnostico}
        justificativaExclusao={justificativaExclusao}
        processandoAcao={processandoAcao}
        onChangeJustificativa={setJustificativaExclusao}
        onFechar={() => {
          setBemParaExcluir(null);
          setDiagnosticoExclusao(null);
        }}
        onConfirmarSoftDelete={() => void confirmarSoftDelete()}
      />

      <BensTabela
        bensFiltrados={bensFiltrados}
        isAdmin={isAdmin}
        podeCadastrarOuEditar={podeCadastrarOuEditar}
        onSupervisionar={setBemSupervisao}
        onExcluir={(b) => void abrirModalExclusao(b)}
      />
    </PageShell>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import type { BemCulturalDTO, PageDTO } from '../../types/dtos';
import {
  IconAdminTombamento,
  IconAdminWizard,
  IconAzulejoColonial,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSetaDireita,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

type Protecao = {
  id: string;
  bemId?: string;
  bemNome: string;
  numeroProcesso: string;
  esfera?: string;
  fase?: string;
  tipoProtecao?: string;
  vigente?: boolean;
  dataAbertura?: string;
  dataDecisao?: string;
  dataFim?: string;
  atoNormativo?: string;
  livroTombo?: string;
  numeroInscricao?: string;
  folha?: string;
  observacao?: string;
  criadoEm?: string;
};

export default function ProtecaoPage() {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [bemId, setBemId] = useState('');
  const [protecao, setProtecao] = useState<Protecao[]>([]);
  const [filtroFase, setFiltroFase] = useState<string>('TODAS');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Estado do formulário de Criação
  const [numeroProcesso, setNumeroProcesso] = useState('');
  const [esfera, setEsfera] = useState('ESTADUAL');
  const [tipoProtecao, setTipoProtecao] = useState('TOMBAMENTO');
  const [fase, setFase] = useState('EM_ESTUDO');
  const [dataAbertura, setDataAbertura] = useState('2026-10-21');
  const [atoNormativo, setAtoNormativo] = useState('');
  const [livroTombo, setLivroTombo] = useState('');
  const [numeroInscricao, setNumeroInscricao] = useState('');
  const [folha, setFolha] = useState('');
  const [observacao, setObservacao] = useState('');

  // Estado do Modal de Edição / Homologação (TECNICO & ADMIN)
  const [processoEmEdicao, setProcessoEmEdicao] = useState<Protecao | null>(null);
  const [editNumeroProcesso, setEditNumeroProcesso] = useState('');
  const [editEsfera, setEditEsfera] = useState('ESTADUAL');
  const [editTipoProtecao, setEditTipoProtecao] = useState('TOMBAMENTO');
  const [editFase, setEditFase] = useState('EM_INSTRUCAO');
  const [editAtoNormativo, setEditAtoNormativo] = useState('');
  const [editLivroTombo, setEditLivroTombo] = useState('');
  const [editNumeroInscricao, setEditNumeroInscricao] = useState('');
  const [editFolha, setEditFolha] = useState('');
  const [editObservacao, setEditObservacao] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // Estado do Modal de Remoção Restrita (TECNICO) / Destombamento Auditado (ADMIN)
  const [processoParaRemover, setProcessoParaRemover] = useState<Protecao | null>(null);
  const [motivoRemocao, setMotivoRemocao] = useState<string>('INDEFERIMENTO_TECNICO');
  const [justificativaRemocao, setJsutificativaRemocao] = useState<string>('');
  const [removendo, setRemovendo] = useState(false);

  const perfilAtivo = usuario?.perfil || 'LEITOR';
  const isAdmin = perfilAtivo === 'ADMIN';
  const isTecnico = perfilAtivo === 'TECNICO';
  const podeAlterar = isAdmin || isTecnico;

  const carregarBens = async () => {
    try {
      const r = await api.get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', {
        params: { size: 100 },
      });
      setBens(r.data.content);
      if (!bemId && r.data.content[0]?.id) {
        setBemId(r.data.content[0].id);
      }
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const carregarProtecoes = async (idAlvo: string) => {
    if (!idAlvo) return;
    try {
      const r = await api.get<Protecao[]>(`/v1/protecoes/bem/${idAlvo}`);
      setProtecao(r.data);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  useEffect(() => {
    void carregarBens();
  }, []);

  useEffect(() => {
    void carregarProtecoes(bemId);
  }, [bemId]);

  const cadastrarProtecao = async (event: FormEvent) => {
    event.preventDefault();
    if (!bemId || !podeAlterar) return;

    if (isTecnico && fase === 'HOMOLOGADO') {
      setErro(
        'Segregação de Funções (RBAC): O perfil TECNICO conduz a instrução até a fase PROVISORIO. A fase final HOMOLOGADO é exclusiva do perfil ADMIN.',
      );
      return;
    }

    if (
      fase === 'HOMOLOGADO' &&
      (!livroTombo.trim() || !numeroInscricao.trim() || !atoNormativo.trim())
    ) {
      setErro(
        'Para registrar diretamente na fase HOMOLOGADO, informe obrigatoriamente o Livro do Tombo, o Nº de Inscrição e o Ato Normativo definitivo.',
      );
      return;
    }

    setSalvando(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.post('/v1/protecoes', {
        bemId,
        numeroProcesso: numeroProcesso.trim(),
        esfera,
        tipoProtecao,
        fase,
        dataAbertura: dataAbertura || undefined,
        atoNormativo: atoNormativo.trim() || undefined,
        livroTombo: livroTombo.trim() || undefined,
        numeroInscricao: numeroInscricao.trim() || undefined,
        folha: folha.trim() || undefined,
        observacao: observacao.trim() || undefined,
      });
      setSucesso(
        fase === 'HOMOLOGADO'
          ? 'Processo de tombamento HOMOLOGADO pelo ADMIN! O status do bem cultural foi atualizado automaticamente para TOMBADO.'
          : 'Processo de tombamento/proteção registrado com sucesso e vinculado à Trilha de Auditoria.',
      );
      setNumeroProcesso('');
      setAtoNormativo('');
      setLivroTombo('');
      setNumeroInscricao('');
      setFolha('');
      setObservacao('');
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirModalEdicao = (item: Protecao, forcarFaseHomologado = false) => {
    setErro(null);
    setSucesso(null);
    setProcessoEmEdicao(item);
    setEditNumeroProcesso(item.numeroProcesso || '');
    setEditEsfera(item.esfera || 'ESTADUAL');
    setEditTipoProtecao(item.tipoProtecao || 'TOMBAMENTO');
    setEditFase(forcarFaseHomologado ? 'HOMOLOGADO' : item.fase || 'EM_INSTRUCAO');
    setEditAtoNormativo(item.atoNormativo || '');
    setEditLivroTombo(item.livroTombo || '');
    setEditNumeroInscricao(item.numeroInscricao || '');
    setEditFolha(item.folha || '');
    setEditObservacao(item.observacao || '');
  };

  const salvarEdicaoOuHomologacao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoEmEdicao) return;

    if (isTecnico && editFase === 'HOMOLOGADO') {
      setErro(
        'Segregação de Funções (RBAC): O perfil TECNICO pode avançar o processo até a fase PROVISORIO. A homologação final é exclusiva do perfil ADMIN.',
      );
      return;
    }

    if (
      editFase === 'HOMOLOGADO' &&
      (!editLivroTombo.trim() || !editNumeroInscricao.trim() || !editAtoNormativo.trim())
    ) {
      setErro(
        'Homologação Oficial (RN01): Informe obrigatoriamente o Livro do Tombo, o Nº de Inscrição e o Ato Normativo definitivo.',
      );
      return;
    }

    setSalvandoEdicao(true);
    setErro(null);
    try {
      await api.put(`/v1/protecoes/${processoEmEdicao.id}`, {
        bemId: processoEmEdicao.bemId || bemId,
        numeroProcesso: editNumeroProcesso.trim(),
        esfera: editEsfera,
        tipoProtecao: editTipoProtecao,
        fase: editFase,
        atoNormativo: editAtoNormativo.trim() || undefined,
        livroTombo: editLivroTombo.trim() || undefined,
        numeroInscricao: editNumeroInscricao.trim() || undefined,
        folha: editFolha.trim() || undefined,
        observacao: editObservacao.trim() || undefined,
      });

      setSucesso(
        editFase === 'HOMOLOGADO'
          ? `Processo ${editNumeroProcesso} HOMOLOGADO pelo ADMIN no ${editLivroTombo} (Inscrição ${editNumeroInscricao}). Rotina automática disparada: Bem Cultural TOMBADO!`
          : `Processo ${editNumeroProcesso} atualizado para a fase ${editFase} com parecer registrado na Trilha de Auditoria.`,
      );
      setProcessoEmEdicao(null);
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const avancarFaseRapida = async (item: Protecao, proximaFase: string) => {
    setErro(null);
    setSucesso(null);
    try {
      await api.put(`/v1/protecoes/${item.id}`, {
        bemId: item.bemId || bemId,
        numeroProcesso: item.numeroProcesso,
        esfera: item.esfera || 'ESTADUAL',
        tipoProtecao: item.tipoProtecao || 'TOMBAMENTO',
        fase: proximaFase,
        atoNormativo: item.atoNormativo,
        livroTombo: item.livroTombo,
        numeroInscricao: item.numeroInscricao,
        folha: item.folha,
        observacao: item.observacao,
      });
      setSucesso(
        `Fase processual de ${item.numeroProcesso} avançada para ${proximaFase} com sucesso.`,
      );
      await carregarProtecoes(bemId);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const abrirModalRemocao = (item: Protecao) => {
    setErro(null);
    setSucesso(null);
    setProcessoParaRemover(item);
    if (item.fase === 'HOMOLOGADO') {
      setMotivoRemocao('DESTOMBAMENTO_DECISAO_JUDICIAL_SUPERIOR');
    } else if (item.fase === 'EM_ESTUDO') {
      setMotivoRemocao('ERRO_DIGITACAO_INICIAL');
    } else {
      setMotivoRemocao('INDEFERIMENTO_TECNICO');
    }
    setJsutificativaRemocao('');
  };

  const confirmarRemocaoAuditada = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoParaRemover) return;

    if (justificativaRemocao.trim().length < 10) {
      setErro(
        'A justificativa técnica/legal deve conter no mínimo 10 caracteres para registro perpétuo na Trilha de Auditoria.',
      );
      return;
    }

    setRemovendo(true);
    setErro(null);
    try {
      await api.delete(`/v1/protecoes/${processoParaRemover.id}`, {
        params: {
          motivo: motivoRemocao,
          justificativa: justificativaRemocao.trim(),
        },
        data: {
          motivo: motivoRemocao,
          justificativa: justificativaRemocao.trim(),
        },
      });
      setSucesso(
        processoParaRemover.fase === 'HOMOLOGADO'
          ? `Destombamento administrativo (Soft Delete) do processo ${processoParaRemover.numeroProcesso} executado e cravado na Trilha de Auditoria com e-mail e IP do ADMIN.`
          : `Processo ${processoParaRemover.numeroProcesso} encerrado/removido (${motivoRemocao}) com registro na Trilha de Auditoria.`,
      );
      setProcessoParaRemover(null);
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setRemovendo(false);
    }
  };

  const bemSelecionado = bens.find((b) => b.id === bemId);
  const protecoesFiltradas = protecao.filter((item) => {
    if (filtroFase === 'TODAS') return true;
    return (item.fase || 'EM_ESTUDO') === filtroFase;
  });

  return (
    <PageShell
      title="Tombamento e proteção"
      subtitle="Governança de processos administrativos de tombamento, livros de registro, homologação final e destombamento auditado."
    >
      {/* Banner Institucional da Matriz RBAC de Criticidade Legal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
              <IconAdminTombamento size={22} />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
                Matriz RBAC de Alta Criticidade Legal · Decreto-Lei nº 25/1937 &amp; Legislação Estadual
              </span>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Escopo Operacional do Perfil Ativo:{' '}
                <span className="text-[#0F2C3D]">{perfilAtivo}</span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${
                isAdmin
                  ? 'border-amber-300 bg-amber-50 text-amber-950'
                  : isTecnico
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-slate-300 bg-slate-100 text-slate-700'
              }`}
            >
              <IconCadeado size={13} />
              <span>
                {isAdmin
                  ? 'ADMIN · Governança Absoluta, Homologação & Destombamento'
                  : isTecnico
                    ? 'TECNICO · Instrução Processual (Em Estudo → Provisório)'
                    : `${perfilAtivo} · Modo Estritamente Consultivo (Leitura)`}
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
                <IconAzulejoColonial size={15} className="text-emerald-800" />
                <span>1. Perfil TECNICO (Perito IPHAN/SECMA)</span>
              </span>
              {isTecnico && (
                <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] text-white">
                  SEU PERFIL
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              <strong>Criar &amp; Editar:</strong> Registra processos, anexa pareceres e avança fases (
              <code className="font-mono">EM_ESTUDO → EM_INSTRUCAO → PROVISORIO</code>).{' '}
              <strong>Remover (Restrito):</strong> Apenas erro de digitação inicial (
              <code className="font-mono">EM_ESTUDO</code>) ou indeferimento técnico. Bloqueado de
              remover atos <code className="font-mono">HOMOLOGADOS</code>.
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
              <strong>Criar &amp; Editar Irrestrito:</strong> Validador responsável por alterar a fase
              final para <code className="font-mono">HOMOLOGADO</code> com Livro do Tombo e Ato
              Normativo, tombando o bem automaticamente. <strong>Remover Irrestrito:</strong> Único
              capaz de executar o <strong>Destombamento</strong> (Soft Delete auditado com IP e
              e-mail).
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 ${
              !podeAlterar
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <IconCadeado size={15} className="text-slate-700" />
                <span>3. Perfis JURIDICO, CONSULTOR e LEITOR</span>
              </span>
              {!podeAlterar && (
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-white">
                  SEU PERFIL
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              <strong>Bloqueio de Escrita:</strong> Totalmente bloqueados de criar, editar ou remover
              processos de tombamento; consomem os dados de forma exclusivamente consultiva.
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
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
        >
          {sucesso}
        </div>
      )}

      {/* Seletor do Bem Cultural e Status Legal Atual */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="seletor-bem-protecao"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900"
          >
            <IconAzulejoColonial size={17} className="text-[#0F2C3D]" />
            <span>Selecionar Bem Cultural para Instrução ou Consulta de Tombamento</span>
          </label>
          {bemSelecionado && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-slate-100 px-3 py-1 font-mono font-bold text-slate-800">
                Código: {bemSelecionado.codigo}
              </span>
              <span
                className={`rounded-full px-3 py-1 font-bold uppercase ${
                  bemSelecionado.status === 'TOMBADO' || bemSelecionado.status === 'PUBLICADO'
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                Status do Bem: {bemSelecionado.status ?? 'RASCUNHO'}
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          <select
            id="seletor-bem-protecao"
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none"
            value={bemId}
            onChange={(e) => setBemId(e.target.value)}
          >
            {bens.map((bem) => (
              <option key={bem.id} value={bem.id}>
                {bem.codigo} — {bem.nome} ({bem.natureza} · Status: {bem.status ?? 'PUBLICADO'})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void carregarProtecoes(bemId)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <IconSincronizarPwa size={14} />
            <span>Atualizar Processos</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Criação de Processo (Visível para ADMIN e TECNICO; Bloqueio Consultivo para demais) */}
        <div className="lg:col-span-5">
          {podeAlterar ? (
            <form
              onSubmit={cadastrarProtecao}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  {isAdmin
                    ? 'Abertura Irrestrita / Homologação Direta (ADMIN)'
                    : 'Instrução Processual Técnica (TECNICO)'}
                </span>
                <h2 className="mt-0.5 inline-flex items-center gap-2 font-serif text-lg font-bold text-slate-900">
                  <IconAdminTombamento size={19} className="text-[#0F2C3D]" />
                  <span>Registrar Ato ou Processo de Proteção</span>
                </h2>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Número do Processo Administrativo *
                </label>
                <Input
                  value={numeroProcesso}
                  onChange={(e) => setNumeroProcesso(e.target.value)}
                  placeholder="Ex.: PROC-TOMB-2026/00310-SECMA"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Esfera</label>
                  <select
                    value={esfera}
                    onChange={(e) => setEsfera(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                  >
                    <option value="ESTADUAL">ESTADUAL</option>
                    <option value="FEDERAL">FEDERAL</option>
                    <option value="MUNICIPAL">MUNICIPAL</option>
                    <option value="INTERNACIONAL">INTERNACIONAL</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tipo de Proteção
                  </label>
                  <select
                    value={tipoProtecao}
                    onChange={(e) => setTipoProtecao(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                  >
                    <option value="TOMBAMENTO">TOMBAMENTO</option>
                    <option value="REGISTRO">REGISTRO</option>
                    <option value="VALORACAO">VALORACAO</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Fase Inicial
                  </label>
                  <select
                    value={fase}
                    onChange={(e) => setFase(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-semibold"
                  >
                    <option value="EM_ESTUDO">EM_ESTUDO</option>
                    <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
                    <option value="PROVISORIO">PROVISORIO</option>
                    {isAdmin && <option value="HOMOLOGADO">HOMOLOGADO (Exclusivo ADMIN)</option>}
                  </select>
                </div>
              </div>

              {isTecnico && (
                <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
                  <strong>Nota de Segregação (RBAC):</strong> Como <strong>TECNICO</strong>, você pode
                  iniciar e conduzir o processo até a fase <strong>PROVISORIO</strong>. A mudança final
                  para <strong>HOMOLOGADO</strong> será validada pelo <strong>ADMIN</strong>.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Data de Abertura
                  </label>
                  <Input
                    type="date"
                    value={dataAbertura}
                    onChange={(e) => setDataAbertura(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Ato Normativo {fase === 'HOMOLOGADO' ? '*' : '(Decreto/Portaria)'}
                  </label>
                  <Input
                    value={atoNormativo}
                    onChange={(e) => setAtoNormativo(e.target.value)}
                    placeholder="Ex.: Decreto Estadual nº 39.812/2026"
                    required={fase === 'HOMOLOGADO'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Livro do Tombo {fase === 'HOMOLOGADO' ? '*' : ''}
                  </label>
                  <Input
                    value={livroTombo}
                    onChange={(e) => setLivroTombo(e.target.value)}
                    placeholder="Livro Histórico"
                    required={fase === 'HOMOLOGADO'}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nº de Inscrição {fase === 'HOMOLOGADO' ? '*' : ''}
                  </label>
                  <Input
                    value={numeroInscricao}
                    onChange={(e) => setNumeroInscricao(e.target.value)}
                    placeholder="INS-MA-0090"
                    required={fase === 'HOMOLOGADO'}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Folha</label>
                  <Input
                    value={folha}
                    onChange={(e) => setFolha(e.target.value)}
                    placeholder="Fl. 14v"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Parecer Técnico / Delimitação da Poligonal de Entorno
                </label>
                <textarea
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                  placeholder="Parecer técnico de instrução, fundamentação histórica/arquitetônica ou delimitação da poligonal..."
                />
              </div>

              <button
                type="submit"
                disabled={salvando}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
              >
                <IconAdminWizard size={16} />
                <span>
                  {salvando
                    ? 'Registrando no Banco...'
                    : fase === 'HOMOLOGADO'
                      ? 'Registrar e Homologar Tombamento (ADMIN)'
                      : 'Registrar Processo de Proteção'}
                </span>
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                <IconCadeado size={14} />
                <span>Acesso Consultivo ({perfilAtivo})</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Alterações Bloqueadas para este Perfil
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                De acordo com a arquitetura RBAC do SIP-MA, os perfis <strong>JURIDICO</strong>,{' '}
                <strong>CONSULTOR</strong> e <strong>LEITOR</strong> estão bloqueados de criar,
                editar ou remover processos de tombamento. Você pode consultar todos os autos,
                números de inscrição e atos normativos na coluna ao lado.
              </p>
            </div>
          )}
        </div>

        {/* Coluna Direita: Lista de Processos, Avanço de Fase, Homologação ADMIN e Remoção/Destombamento */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Processos Vinculados ao Bem ({protecoesFiltradas.length})
              </h2>
              <p className="text-xs text-slate-500">
                Histórico de instrução técnica, inscrições no Livro do Tombo e atos revogados
              </p>
            </div>

            <div className="flex items-center gap-2">
              <IconFiltro size={15} className="text-emerald-800" />
              <select
                aria-label="Filtrar processos por fase"
                value={filtroFase}
                onChange={(e) => setFiltroFase(e.target.value)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="TODAS">Todas as Fases ({protecao.length})</option>
                <option value="EM_ESTUDO">EM_ESTUDO</option>
                <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
                <option value="PROVISORIO">PROVISORIO</option>
                <option value="HOMOLOGADO">HOMOLOGADO</option>
                <option value="INDEFERIDO">INDEFERIDO (Cancelado Técnico)</option>
                <option value="REVOGADO">REVOGADO (Destombado ADMIN)</option>
              </select>
            </div>
          </div>

          {protecoesFiltradas.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              Nenhum processo de proteção encontrado para o filtro selecionado.
            </p>
          ) : (
            <div className="space-y-3.5">
              {protecoesFiltradas.map((item) => {
                const faseItem = item.fase ?? 'EM_ESTUDO';
                const isHomologado = faseItem === 'HOMOLOGADO';
                const isEncerrado =
                  item.vigente === false || faseItem === 'REVOGADO' || faseItem === 'INDEFERIDO';

                const proximaFaseTecnica =
                  faseItem === 'EM_ESTUDO'
                    ? 'EM_INSTRUCAO'
                    : faseItem === 'EM_INSTRUCAO'
                      ? 'PROVISORIO'
                      : null;

                const podeEditarEste =
                  isAdmin || (isTecnico && !isHomologado && !isEncerrado);
                const podeRemoverEste =
                  isAdmin || (isTecnico && !isHomologado && !isEncerrado);

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border bg-white p-5 shadow-sm transition space-y-3 ${
                      isEncerrado
                        ? 'border-red-200 bg-red-50/20 opacity-85'
                        : isHomologado
                          ? 'border-emerald-300'
                          : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#0F2C3D]">
                          {item.numeroProcesso}
                        </span>
                        <p className="text-xs font-semibold text-slate-700">
                          {item.tipoProtecao ?? 'TOMBAMENTO'} · Esfera {item.esfera ?? 'ESTADUAL'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            isHomologado
                              ? 'bg-emerald-100 text-emerald-900'
                              : isEncerrado
                                ? 'bg-red-100 text-red-900'
                                : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {faseItem}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            item.vigente
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-red-50 text-red-800 border border-red-200'
                          }`}
                        >
                          {item.vigente ? 'Vigente' : 'Não Vigente / Soft Delete'}
                        </span>
                      </div>
                    </div>

                    {/* Metadados de Homologação e Livro do Tombo */}
                    {(item.livroTombo || item.numeroInscricao || item.atoNormativo) && (
                      <div className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs sm:grid-cols-3">
                        <div>
                          <span className="block text-[10px] font-bold uppercase text-slate-400">
                            Livro do Tombo
                          </span>
                          <strong className="text-slate-800">
                            {item.livroTombo || 'Aguardando Homologação'}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold uppercase text-slate-400">
                            Nº Inscrição / Folha
                          </span>
                          <strong className="font-mono text-slate-800">
                            {item.numeroInscricao || '—'}
                            {item.folha ? ` (${item.folha})` : ''}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold uppercase text-slate-400">
                            Ato Normativo
                          </span>
                          <strong className="text-slate-800">{item.atoNormativo || '—'}</strong>
                        </div>
                      </div>
                    )}

                    {item.observacao && (
                      <p className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900">Parecer / Histórico Auditado:</strong>{' '}
                        {item.observacao}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <IconRelogioHistorico size={13} />
                        <span>
                          Abertura: {item.dataAbertura || 'Não informada'}
                          {item.dataDecisao ? ` · Decisão: ${item.dataDecisao}` : ''}
                        </span>
                      </span>

                      {/* Barra de Ações RBAC para TECNICO e ADMIN */}
                      {podeAlterar && (
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Avanço Rápido de Fase de Instrução (EM_ESTUDO -> EM_INSTRUCAO -> PROVISORIO) */}
                          {proximaFaseTecnica && !isEncerrado && (
                            <button
                              type="button"
                              onClick={() => void avancarFaseRapida(item, proximaFaseTecnica)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              <span>Avançar p/ {proximaFaseTecnica}</span>
                              <IconSetaDireita size={12} />
                            </button>
                          )}

                          {/* Botão de Edição de Instrução / Parecer */}
                          {podeEditarEste ? (
                            <button
                              type="button"
                              onClick={() => abrirModalEdicao(item, false)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                            >
                              <IconEditar size={13} />
                              <span>Editar / Parecer</span>
                            </button>
                          ) : (
                            <span
                              title="Processos HOMOLOGADOS ou encerrados só podem ser editados pelo perfil ADMIN"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-400"
                            >
                              <IconCadeado size={12} />
                              <span>Edição Bloqueada (TECNICO)</span>
                            </span>
                          )}

                          {/* Botão Exclusivo ADMIN: Homologar no Livro do Tombo */}
                          {isAdmin && !isHomologado && !isEncerrado && (
                            <button
                              type="button"
                              onClick={() => abrirModalEdicao(item, true)}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-300"
                            >
                              <IconAdminTombamento size={13} />
                              <span>Homologar (Livro do Tombo)</span>
                            </button>
                          )}

                          {/* Botão de Remoção Restrita (TECNICO) ou Destombamento Auditado (ADMIN) */}
                          {podeRemoverEste ? (
                            <button
                              type="button"
                              onClick={() => abrirModalRemocao(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                            >
                              <IconLixeira size={13} />
                              <span>
                                {isHomologado
                                  ? 'Destombar (Soft Delete ADMIN)'
                                  : isTecnico
                                    ? 'Cancelar / Erro'
                                    : 'Remover (Soft Delete)'}
                              </span>
                            </button>
                          ) : (
                            <span
                              title="O perfil TECNICO não pode remover ou destombar um processo que já esteja na fase HOMOLOGADO"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-400"
                            >
                              <IconCadeado size={12} />
                              <span>Protegido contra Remoção</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* MODAL 1: Edição de Processo / Parecer Técnico (TECNICO & ADMIN) e Homologação Final (ADMIN) */}
      {processoEmEdicao && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-edicao-protecao"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={salvarEdicaoOuHomologacao}
            className="w-full max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  {editFase === 'HOMOLOGADO'
                    ? 'Validação Final & Inscrição no Livro do Tombo (Exclusivo ADMIN)'
                    : `Atualização de Instrução Processual (${perfilAtivo})`}
                </span>
                <h3
                  id="titulo-modal-edicao-protecao"
                  className="font-serif text-xl font-bold text-slate-900"
                >
                  Processo {processoEmEdicao.numeroProcesso}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProcessoEmEdicao(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Esfera</label>
                <select
                  value={editEsfera}
                  onChange={(e) => setEditEsfera(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                >
                  <option value="ESTADUAL">ESTADUAL</option>
                  <option value="FEDERAL">FEDERAL</option>
                  <option value="MUNICIPAL">MUNICIPAL</option>
                  <option value="INTERNACIONAL">INTERNACIONAL</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tipo de Proteção
                </label>
                <select
                  value={editTipoProtecao}
                  onChange={(e) => setEditTipoProtecao(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                >
                  <option value="TOMBAMENTO">TOMBAMENTO</option>
                  <option value="REGISTRO">REGISTRO</option>
                  <option value="VALORACAO">VALORACAO</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Fase Processual
                </label>
                <select
                  value={editFase}
                  onChange={(e) => setEditFase(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold"
                >
                  <option value="EM_ESTUDO">EM_ESTUDO</option>
                  <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
                  <option value="PROVISORIO">PROVISORIO</option>
                  {isAdmin && <option value="HOMOLOGADO">HOMOLOGADO (ADMIN)</option>}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Livro do Tombo / Registro {editFase === 'HOMOLOGADO' ? '*' : ''}
                </label>
                <Input
                  value={editLivroTombo}
                  onChange={(e) => setEditLivroTombo(e.target.value)}
                  placeholder="Ex.: Livro do Tombo Histórico e Etnográfico"
                  required={editFase === 'HOMOLOGADO'}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ato Normativo Definitivo {editFase === 'HOMOLOGADO' ? '*' : ''}
                </label>
                <Input
                  value={editAtoNormativo}
                  onChange={(e) => setEditAtoNormativo(e.target.value)}
                  placeholder="Ex.: Decreto Estadual nº 39.990/2026"
                  required={editFase === 'HOMOLOGADO'}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nº de Inscrição no Livro {editFase === 'HOMOLOGADO' ? '*' : ''}
                </label>
                <Input
                  value={editNumeroInscricao}
                  onChange={(e) => setEditNumeroInscricao(e.target.value)}
                  placeholder="Ex.: INS-MA-0105"
                  required={editFase === 'HOMOLOGADO'}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Folha</label>
                <Input
                  value={editFolha}
                  onChange={(e) => setEditFolha(e.target.value)}
                  placeholder="Ex.: Folha 22"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Parecer Técnico / Despacho de Instrução
              </label>
              <textarea
                value={editObservacao}
                onChange={(e) => setEditObservacao(e.target.value)}
                className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                placeholder="Anexe ou atualize o parecer técnico de instrução ou despacho de homologação..."
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setProcessoEmEdicao(null)}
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
                <span>
                  {salvandoEdicao
                    ? 'Salvando...'
                    : editFase === 'HOMOLOGADO'
                      ? 'Confirmar Homologação e Tombar Bem'
                      : 'Salvar Alterações e Parecer'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: Remoção Restrita (TECNICO) vs. Destombamento Auditado Soft Delete (ADMIN) */}
      {processoParaRemover && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-remocao-protecao"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={confirmarRemocaoAuditada}
            className="w-full max-w-xl space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-red-100 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
                  <IconEscudoOuvidoria size={14} />
                  <span>
                    {processoParaRemover.fase === 'HOMOLOGADO'
                      ? 'Operação Crítica: Destombamento Administrativo (Exclusivo ADMIN)'
                      : `Cancelamento / Remoção Lógica Auditada (${perfilAtivo})`}
                  </span>
                </span>
                <h3
                  id="titulo-modal-remocao-protecao"
                  className="mt-1 font-serif text-xl font-bold text-slate-900"
                >
                  {processoParaRemover.numeroProcesso} ({processoParaRemover.fase})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProcessoParaRemover(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
              {processoParaRemover.fase === 'HOMOLOGADO' ? (
                <>
                  <strong>Atenção (Destombamento / Soft Delete):</strong> Este ato já se encontra{' '}
                  <strong>HOMOLOGADO</strong>. Apenas o perfil <strong>ADMIN</strong> possui
                  autoridade para revogá-lo por decisão judicial ou superior. O registro permanecerá
                  retido na base com status <code className="font-mono">REVOGADO</code> e seu e-mail
                  (<code className="font-mono">{usuario?.email || 'admin@secma.ma.gov.br'}</code>) e
                  IP ficarão perpetuamente cravados na Trilha de Auditoria.
                </>
              ) : isTecnico ? (
                <>
                  <strong>Regra para TECNICO:</strong> O perfil Técnico pode remover processos apenas
                  por <strong>erro de digitação inicial</strong> (quando ainda na fase{' '}
                  <code className="font-mono">EM_ESTUDO</code>) ou cancelar processos que foram{' '}
                  <strong>indeferidos tecnicamente</strong>, sempre deixando registro na Trilha de
                  Auditoria.
                </>
              ) : (
                <>
                  <strong>Governança ADMIN (Soft Delete):</strong> A remoção lógica encerra a
                  vigência do processo e grava o snapshot completo na Trilha de Auditoria com seu
                  e-mail e IP.
                </>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Classificação Legal do Motivo *
              </label>
              <select
                value={motivoRemocao}
                onChange={(e) => setMotivoRemocao(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-semibold"
              >
                {isAdmin && (
                  <>
                    <option value="DESTOMBAMENTO_DECISAO_JUDICIAL_SUPERIOR">
                      Destombamento por Decisão Judicial ou Superior (Ato Homologado)
                    </option>
                    <option value="REMOCAO_ADMINISTRATIVA">
                      Remoção Administrativa de Processo Avançado (ADMIN)
                    </option>
                  </>
                )}
                {(isAdmin || processoParaRemover.fase === 'EM_ESTUDO') && (
                  <option value="ERRO_DIGITACAO_INICIAL">
                    Erro Material de Digitação após a Criação (Fase Inicial: EM_ESTUDO)
                  </option>
                )}
                <option value="INDEFERIMENTO_TECNICO">
                  Cancelamento por Indeferimento Técnico Fundamentado
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Justificativa Obrigatória para a Trilha de Auditoria (mín. 10 caracteres) *
              </label>
              <textarea
                value={justificativaRemocao}
                onChange={(e) => setJsutificativaRemocao(e.target.value)}
                required
                minLength={10}
                className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
                placeholder="Informe o número do acórdão/decisão judicial, despacho superior ou parecer técnico que fundamenta o ato..."
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setProcessoParaRemover(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={removendo}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
              >
                <IconLixeira size={14} />
                <span>
                  {removendo
                    ? 'Registrando na Auditoria...'
                    : processoParaRemover.fase === 'HOMOLOGADO'
                      ? 'Confirmar Destombamento Auditado'
                      : 'Confirmar Remoção / Cancelamento'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
}

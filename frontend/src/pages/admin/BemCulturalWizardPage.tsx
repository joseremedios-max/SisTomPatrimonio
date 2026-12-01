import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { NaturezaBem, ClassificacaoSeguranca, StatusBemCultural } from '../../types/dtos';
import type { BemCulturalDTO } from '../../types/dtos';
import { useBemCultural } from '../../hooks/useBemCultural';
import { useAuth } from '../../hooks/useAuth';
import { bemCulturalService } from '../../services/bemCulturalService';
import {
  DEFAULT_WIZARD_DRAFT_ID,
  carregarRascunhoWizard,
  limparRascunhoWizard,
  salvarRascunhoWizard,
} from '../../utils/offlineDb';
import {
  IconEscudoOuvidoria,
  IconLixeira,
  IconSalvarLocal,
  IconSetaDireita,
  IconSetaEsquerda,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

type CampoValor = string | number | boolean;
type DadosCadastro = Record<string, CampoValor>;

const etapas = [
  'Identificação',
  'Localização',
  'Características arquitetônicas',
  'Proteção e tombamento',
  'Situação jurídica',
  'Conservação e risco',
  'Vistorias',
  'Imagens e documentos',
  'Observações e histórico',
  'Revisão final',
];

function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function normalizarDadosEspecificos(
  raw?: Record<string, unknown> | null,
  lat?: number,
  lng?: number,
): DadosCadastro {
  const resultado: DadosCadastro = {};
  if (raw && typeof raw === 'object') {
    for (const [chave, val] of Object.entries(raw)) {
      if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
        resultado[chave] = val;
      } else if (val !== null && val !== undefined) {
        resultado[chave] = JSON.stringify(val);
      }
    }
  }
  if (lat !== undefined && lat !== null && resultado.latitude === undefined) {
    resultado.latitude = String(lat);
  }
  if (lng !== undefined && lng !== null && resultado.longitude === undefined) {
    resultado.longitude = String(lng);
  }
  return resultado;
}

export const BemCulturalWizardPage = () => {
  const { id: bemIdEdicao } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { salvar, atualizar, excluir, loading, error } = useBemCultural();

  const modoEdicao = Boolean(bemIdEdicao);
  const isAdmin = usuario?.perfil === 'ADMIN';
  const draftKey = bemIdEdicao
    ? `bem_cultural_wizard_edit_${bemIdEdicao}`
    : DEFAULT_WIZARD_DRAFT_ID;

  const [etapa, setEtapa] = useState(1);
  const [sucesso, setSucesso] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [carregandoBem, setCarregandoBem] = useState(false);
  const [erroOperacao, setErroOperacao] = useState<string | null>(null);

  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [natureza, setNatureza] = useState<NaturezaBem>(NaturezaBem.MATERIAL_EDIFICADO);
  const [classificacao, setClassificacao] = useState<ClassificacaoSeguranca>(
    ClassificacaoSeguranca.INTERNA,
  );
  const [statusAtual, setStatusAtual] = useState<StatusBemCultural>(StatusBemCultural.RASCUNHO);
  const [autorOriginalNome, setAutorOriginalNome] = useState<string | null>(null);
  const [organizacaoResponsavelId, setOrganizacaoResponsavelId] = useState('');
  const [resumoPublico, setResumoPublico] = useState('');
  const [descricao, setDescricao] = useState('');
  const [observacoesInternas, setObservacoesInternas] = useState('');
  const [dados, setDados] = useState<DadosCadastro>({});
  const [rascunhoCarregado, setRascunhoCarregado] = useState(false);
  const [ultimoSaveLocal, setUltimoSaveLocal] = useState<string | null>(null);
  const [idSincronizadoServidor, setIdSincronizadoServidor] = useState<string | undefined>(
    bemIdEdicao,
  );
  const [ultimoSyncServidor, setUltimoSyncServidor] = useState<string | null>(null);
  const [etapaResgatadaServidor, setEtapaResgatadaServidor] = useState<number | null>(null);

  // Estados exclusivos de Supervisão do ADMIN (Assunção de Rascunho + Contorno de Segregação de Funções)
  const [publicarDiretoAdmin, setPublicarDiretoAdmin] = useState(false);
  const [justificativaContinuidade, setJustificativaContinuidade] = useState(
    'Assunção administrativa do rascunho pelo ADMIN para continuidade do serviço público (afastamento/licença médica do perito).',
  );

  // Carrega dados do servidor (se modo edição) e verifica rascunho salvo no IndexedDB
  useEffect(() => {
    let ativo = true;

    async function inicializarWizard() {
      let etapaInicialServidor = 1;
      if (bemIdEdicao) {
        setCarregandoBem(true);
        try {
          const bemServidor = await bemCulturalService.buscarPorId(bemIdEdicao);
          if (!ativo) return;

          setIdSincronizadoServidor(bemServidor.id || bemIdEdicao);
          setCodigo(bemServidor.codigo || '');
          setNome(bemServidor.nome || '');
          setNatureza(bemServidor.natureza || NaturezaBem.MATERIAL_EDIFICADO);
          setClassificacao(
            (bemServidor.classificacao as ClassificacaoSeguranca) ||
              ClassificacaoSeguranca.INTERNA,
          );
          setStatusAtual(bemServidor.status || StatusBemCultural.RASCUNHO);
          setAutorOriginalNome(bemServidor.criadoPorNome || null);
          setOrganizacaoResponsavelId(bemServidor.organizacaoResponsavelId || '');
          setResumoPublico(bemServidor.resumoPublico || '');
          setDescricao(bemServidor.descricao || '');
          setObservacoesInternas(bemServidor.observacoesInternas || '');
          const dadosNormalizados = normalizarDadosEspecificos(
            bemServidor.dadosEspecificos as Record<string, unknown> | undefined,
            bemServidor.latitude,
            bemServidor.longitude,
          );
          setDados(dadosNormalizados);

          const etapaSalvaNoBanco = Number(dadosNormalizados.etapaAtualWizard || 0);
          if (
            (bemServidor.status === 'EM_PREENCHIMENTO' || bemServidor.status === 'RASCUNHO') &&
            etapaSalvaNoBanco >= 1 &&
            etapaSalvaNoBanco < 10
          ) {
            etapaInicialServidor = Math.min(etapaSalvaNoBanco + 1, 10);
            setEtapa(etapaInicialServidor);
            setEtapaResgatadaServidor(etapaSalvaNoBanco);
            if (isAdmin) {
              setPublicarDiretoAdmin(true);
            }
          }
        } catch (err) {
          if (ativo) {
            setErroOperacao(
              err instanceof Error ? err.message : 'Não foi possível carregar o bem cultural.',
            );
          }
        } finally {
          if (ativo) setCarregandoBem(false);
        }
      }

      const draft = await carregarRascunhoWizard(draftKey);
      if (!ativo) return;
      if (draft) {
        setEtapa(draft.etapa || etapaInicialServidor || 1);
        setCodigo(draft.codigo || '');
        setNome(draft.nome || '');
        setNatureza(draft.natureza || NaturezaBem.MATERIAL_EDIFICADO);
        setClassificacao(draft.classificacao || ClassificacaoSeguranca.INTERNA);
        setOrganizacaoResponsavelId(draft.organizacaoResponsavelId || '');
        setResumoPublico(draft.resumoPublico || '');
        setDescricao(draft.descricao || '');
        setDados(draft.dados || {});
        setUltimoSaveLocal(draft.atualizadoEm);
      }
      setRascunhoCarregado(true);
    }

    void inicializarWizard();
    return () => {
      ativo = false;
    };
  }, [bemIdEdicao, draftKey, isAdmin]);

  // Auto-save contínuo no navegador via IndexedDB a cada alteração nas 10 etapas
  useEffect(() => {
    if (!rascunhoCarregado || sucesso || carregandoBem) return;
    const temConteudo =
      Boolean(codigo || nome || organizacaoResponsavelId || resumoPublico || descricao) ||
      Object.keys(dados).length > 0 ||
      etapa > 1;
    if (!temConteudo) return;

    const timer = window.setTimeout(() => {
      void salvarRascunhoWizard(
        {
          etapa,
          codigo,
          nome,
          natureza,
          classificacao,
          organizacaoResponsavelId,
          resumoPublico,
          descricao,
          dados,
        },
        draftKey,
      ).then((salvo) => {
        setUltimoSaveLocal(salvo.atualizadoEm);
      });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    rascunhoCarregado,
    sucesso,
    carregandoBem,
    etapa,
    codigo,
    nome,
    natureza,
    classificacao,
    organizacaoResponsavelId,
    resumoPublico,
    descricao,
    dados,
    draftKey,
  ]);

  const alterar = (campo: string, valorCampo: CampoValor) =>
    setDados((anterior) => ({ ...anterior, [campo]: valorCampo }));
  const valor = (campo: string) => dados[campo] ?? '';
  const avancar = () => {
    const proximaEtapa = Math.min(etapa + 1, etapas.length);
    setEtapa(proximaEtapa);

    // Cliques em "Próxima Etapa / Avançar" sincronizam o estado EM_PREENCHIMENTO com o banco central (Spring Boot)
    if (codigo.trim() && nome.trim() && statusAtual !== StatusBemCultural.PUBLICADO) {
      const latNum = dados.latitude ? Number(dados.latitude) : undefined;
      const lngNum = dados.longitude ? Number(dados.longitude) : undefined;
      const payloadSync: BemCulturalDTO = {
        codigo,
        nome,
        natureza,
        resumoPublico,
        descricao,
        observacoesInternas: observacoesInternas || String(dados.observacoesHistorico ?? ''),
        classificacao,
        status: StatusBemCultural.EM_PREENCHIMENTO,
        organizacaoResponsavelId: organizacaoResponsavelId.trim() || undefined,
        latitude: latNum !== undefined && !Number.isNaN(latNum) ? latNum : undefined,
        longitude: lngNum !== undefined && !Number.isNaN(lngNum) ? lngNum : undefined,
        dadosEspecificos: {
          ...dados,
          etapaAtualWizard: etapa,
        },
      };

      void bemCulturalService
        .sincronizarEtapa(payloadSync, etapa, idSincronizadoServidor || bemIdEdicao)
        .then((salvo) => {
          if (salvo?.id) {
            setIdSincronizadoServidor(salvo.id);
          }
          setStatusAtual(StatusBemCultural.EM_PREENCHIMENTO);
          setUltimoSyncServidor(`Etapa ${etapa}/10 sincronizada (EM_PREENCHIMENTO)`);
        })
        .catch(() => {
          // Caso offline, o rascunho permanece íntegro no IndexedDB (300ms)
        });
    }
  };
  const voltar = () => setEtapa((atual) => Math.max(atual - 1, 1));

  const reiniciar = () => {
    setSucesso(false);
    setMensagemSucesso(null);
    setErroOperacao(null);
    setEtapa(1);
    if (!modoEdicao) {
      setCodigo('');
      setNome('');
      setOrganizacaoResponsavelId('');
      setResumoPublico('');
      setDescricao('');
      setObservacoesInternas('');
      setDados({});
    }
    setUltimoSaveLocal(null);
    void limparRascunhoWizard(draftKey);
  };

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    setErroOperacao(null);

    const latNum = dados.latitude ? Number(dados.latitude) : undefined;
    const lngNum = dados.longitude ? Number(dados.longitude) : undefined;

    const payload: BemCulturalDTO = {
      codigo,
      nome,
      natureza,
      resumoPublico,
      descricao,
      observacoesInternas: observacoesInternas || String(dados.observacoesHistorico ?? ''),
      classificacao,
      status: publicarDiretoAdmin && isAdmin ? StatusBemCultural.PUBLICADO : statusAtual,
      organizacaoResponsavelId: organizacaoResponsavelId.trim() || undefined,
      latitude: latNum !== undefined && !Number.isNaN(latNum) ? latNum : undefined,
      longitude: lngNum !== undefined && !Number.isNaN(lngNum) ? lngNum : undefined,
      dadosEspecificos: dados,
    };

    try {
      let registroSalvo: BemCulturalDTO;
      if (modoEdicao && bemIdEdicao) {
        registroSalvo = await atualizar(bemIdEdicao, payload);
      } else {
        registroSalvo = await salvar(payload);
      }

      const idAlvo = registroSalvo.id || bemIdEdicao;

      // Se o ADMIN optou por assumir o rascunho e publicar imediatamente (contornando segregação de funções)
      if (isAdmin && publicarDiretoAdmin && idAlvo) {
        await bemCulturalService.assumirRascunho(idAlvo, justificativaContinuidade);
        await bemCulturalService.publicar(idAlvo, {
          contornarSegregacao: true,
          justificativa: justificativaContinuidade,
        });
        setMensagemSucesso(
          `O bem cultural ${codigo} foi atualizado, assumido pela supervisão do ADMIN e PUBLICADO com sucesso no Portal Público!`,
        );
      } else if (modoEdicao) {
        setMensagemSucesso(`As alterações do bem cultural ${codigo} foram salvas com sucesso!`);
      } else {
        setMensagemSucesso(`O registro ${codigo} foi salvo como rascunho.`);
      }

      await limparRascunhoWizard(draftKey);
      setUltimoSaveLocal(null);
      setSucesso(true);
    } catch (err) {
      setErroOperacao(
        err instanceof Error ? err.message : 'Falha ao salvar o cadastro do bem cultural.',
      );
    }
  };

  const handleExcluirNoWizard = async () => {
    if (!bemIdEdicao || !isAdmin) return;
    const justificativa = window.prompt(
      `Governança de Exclusão Lógica (Soft Delete) — "${codigo} — ${nome}".\nInforme a justificativa obrigatória para a Trilha de Auditoria (Append-Only):`,
      'Exclusão por duplicidade com o cadastro ID 1044',
    );
    if (!justificativa || !justificativa.trim()) return;

    try {
      await excluir(bemIdEdicao, justificativa.trim());
      await limparRascunhoWizard(draftKey);
      navigate('/admin/bens');
    } catch (err) {
      setErroOperacao(err instanceof Error ? err.message : 'Erro ao excluir bem cultural.');
    }
  };

  const texto = (campo: string, placeholder?: string) => (
    <input
      className="w-full rounded border border-slate-300 px-3 py-2"
      value={String(valor(campo))}
      placeholder={placeholder}
      onChange={(event) => alterar(campo, event.target.value)}
    />
  );

  return (
    <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-md">
      <div className="mb-6 border-b pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin/bens"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                <IconSetaEsquerda size={14} />
                <span>Voltar ao Acervo Cultural</span>
              </Link>
              {modoEdicao && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                  Modo Edição / Supervisão · Status: {statusAtual}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-800">
                {modoEdicao
                  ? `Editar Bem Cultural no Wizard (${codigo || 'Carregando...'})`
                  : 'Cadastro de Bem Cultural'}
              </h1>
            </div>
            <p className="text-sm text-slate-500">
              Etapa {etapa} de {etapas.length} — <strong>{etapas[etapa - 1]}</strong>
              {autorOriginalNome && (
                <span className="ml-2 text-xs text-slate-600">
                  · Iniciado por: <strong>{autorOriginalNome}</strong>
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ultimoSyncServidor && (
              <div className="flex items-center gap-1.5 rounded border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800">
                <IconSincronizarPwa size={14} />
                <span>{ultimoSyncServidor}</span>
              </div>
            )}

            {ultimoSaveLocal && (
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded">
                <IconSalvarLocal size={14} />
                <span>Auto-save 300ms (IndexedDB)</span>
                <button
                  type="button"
                  onClick={reiniciar}
                  className="font-semibold underline hover:text-emerald-950"
                >
                  Limpar rascunho
                </button>
              </div>
            )}

            {modoEdicao && isAdmin && (
              <button
                type="button"
                onClick={() => void handleExcluirNoWizard()}
                className="inline-flex items-center gap-1.5 rounded border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
              >
                <IconLixeira size={14} />
                <span>Excluir (Soft Delete)</span>
              </button>
            )}
          </div>
        </div>

        {/* Banner de Resgate de Cadastro EM_PREENCHIMENTO (Cenário de Licença Médica do Técnico) */}
        {etapaResgatadaServidor && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <IconEscudoOuvidoria size={16} className="mt-0.5 shrink-0 text-amber-900" />
            <div>
              <strong>Resgate de Rascunho Sincronizado (EM_PREENCHIMENTO):</strong> O perito autor (
              <strong>{autorOriginalNome || 'Técnico SECMA'}</strong>) preencheu até a{' '}
              <strong>Etapa {etapaResgatadaServidor} de 10</strong> antes de se ausentar. O Wizard
              foi posicionado automaticamente na <strong>Etapa {etapa}</strong> para você concluir
              as etapas restantes (8, 9 e 10) e publicar com privilégio de supervisão do ADMIN.
            </div>
          </div>
        )}

        {/* Barra de Progresso das 10 Etapas (clicável para navegação livre em edição/revisão) */}
        <div className="mt-3 grid grid-cols-5 gap-1 md:grid-cols-10">
          {etapas.map((nomeEtapa, indice) => {
            const numeroEtapa = indice + 1;
            const alcancada = modoEdicao || numeroEtapa <= etapa;
            return (
              <button
                key={nomeEtapa}
                type="button"
                title={`${numeroEtapa}. ${nomeEtapa}`}
                aria-label={`Etapa ${numeroEtapa}: ${nomeEtapa}`}
                onClick={() => alcancada && setEtapa(numeroEtapa)}
                className={`h-2.5 rounded transition ${
                  numeroEtapa === etapa
                    ? 'bg-amber-500 ring-2 ring-amber-300'
                    : numeroEtapa < etapa
                      ? 'bg-emerald-700'
                      : modoEdicao
                        ? 'bg-emerald-200 hover:bg-emerald-400'
                        : 'bg-slate-200'
                }`}
              />
            );
          })}
        </div>

        {/* Lista rápida de abas das 10 etapas */}
        <div className="mt-2 flex flex-wrap gap-1">
          {etapas.map((nomeEtapa, indice) => {
            const numeroEtapa = indice + 1;
            const ativa = numeroEtapa === etapa;
            const alcancada = modoEdicao || numeroEtapa <= etapa;
            return (
              <button
                key={nomeEtapa}
                type="button"
                disabled={!alcancada}
                onClick={() => alcancada && setEtapa(numeroEtapa)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${
                  ativa
                    ? 'bg-[#0F2C3D] text-white font-bold'
                    : alcancada
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-slate-50 text-slate-400 cursor-not-allowed'
                }`}
              >
                {numeroEtapa}. {nomeEtapa}
              </button>
            );
          })}
        </div>
      </div>

      {(error || erroOperacao) && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>Atenção:</strong> {erroOperacao || error}
        </div>
      )}

      {carregandoBem ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Carregando dados das 10 etapas do bem cultural...
        </div>
      ) : sucesso ? (
        <div className="rounded border border-green-200 bg-green-50 p-6 text-center space-y-3">
          <h2 className="text-lg font-bold text-green-800">
            {modoEdicao
              ? 'Cadastro atualizado com sucesso'
              : 'Bem cultural cadastrado com sucesso'}
          </h2>
          <p className="text-sm text-green-700">
            {mensagemSucesso || `O registro ${codigo} foi salvo como rascunho.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/admin/bens"
              className="rounded bg-[#0F2C3D] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Voltar para o Acervo Cultural
            </Link>
            {!modoEdicao && (
              <button
                type="button"
                onClick={reiniciar}
                className="rounded bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
              >
                Cadastrar novo bem
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={enviar} className="space-y-6">
          {etapa === 1 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Código identificador">
                <input
                  required
                  className="w-full rounded border px-3 py-2"
                  placeholder="Ex: DEV-MAT-004"
                  value={codigo}
                  onChange={(event) => setCodigo(event.target.value)}
                />
              </Campo>
              <Campo label="Natureza patrimonial">
                <select
                  className="w-full rounded border bg-white px-3 py-2"
                  value={natureza}
                  onChange={(event) => {
                    setNatureza(event.target.value as NaturezaBem);
                    if (!modoEdicao) {
                      setDados({});
                    }
                  }}
                >
                  <option value={NaturezaBem.MATERIAL_EDIFICADO}>Material edificado</option>
                  <option value={NaturezaBem.IMATERIAL}>Imaterial</option>
                  <option value={NaturezaBem.ARQUEOLOGICO}>Arqueológico</option>
                </select>
              </Campo>
              <Campo label="Nome do bem">
                <input
                  required
                  className="w-full rounded border px-3 py-2"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                />
              </Campo>
              <Campo label="Organização responsável (UUID ou automático SECMA)">
                <input
                  className="w-full rounded border px-3 py-2"
                  placeholder="Opcional (preenchido automaticamente pela SECMA se vazio)"
                  value={organizacaoResponsavelId}
                  onChange={(event) => setOrganizacaoResponsavelId(event.target.value)}
                />
              </Campo>
            </div>
          )}

          {etapa === 2 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Município">{texto('municipioId', 'São Luís / Alcântara ou UUID')}</Campo>
              <Campo label="Endereço">{texto('endereco', 'Rua, número e bairro')}</Campo>
              <Campo label="Latitude">{texto('latitude', 'Ex: -2.53073')}</Campo>
              <Campo label="Longitude">{texto('longitude', 'Ex: -44.30680')}</Campo>
            </div>
          )}
          {etapa === 3 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Tipo / tipologia">{texto('tipologiaArquitetonica')}</Campo>
              <Campo label="Uso atual">{texto('usoAtual')}</Campo>
              <Campo label="Período ou datação">{texto('periodo')}</Campo>
              <Campo label="Descrição construtiva">{texto('descricaoConstrutiva')}</Campo>
            </div>
          )}
          {etapa === 4 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Instrumento de proteção">{texto('instrumentoProtecao')}</Campo>
              <Campo label="Número do processo de tombamento">{texto('processoTombamento')}</Campo>
              <Campo label="Data de proteção">{texto('dataProtecao')}</Campo>
              <Campo label="Âmbito">{texto('ambitoProtecao')}</Campo>
            </div>
          )}
          {etapa === 5 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Situação fundiária">{texto('situacaoFundiaria')}</Campo>
              <Campo label="Proprietário / detentor">{texto('proprietarioDetentor')}</Campo>
              <Campo label="Processo judicial relacionado">{texto('processoJudicialId')}</Campo>
              <Campo label="Observação jurídica">{texto('observacaoJuridica')}</Campo>
            </div>
          )}
          {etapa === 6 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Estado de conservação">{texto('situacaoConservacao')}</Campo>
              <Campo label="Nível de risco">
                <select
                  className="w-full rounded border bg-white px-3 py-2"
                  value={String(valor('nivelRisco'))}
                  onChange={(event) => alterar('nivelRisco', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option>BAIXO</option>
                  <option>MEDIO</option>
                  <option>ALTO</option>
                  <option>CRITICO</option>
                </select>
              </Campo>
              <Campo label="Ameaças identificadas">{texto('ameacas')}</Campo>
              <Campo label="Medidas emergenciais">{texto('medidasEmergenciais')}</Campo>
            </div>
          )}
          {etapa === 7 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Última vistoria">{texto('ultimaVistoria')}</Campo>
              <Campo label="Próxima vistoria">{texto('proximaVistoria')}</Campo>
              <Campo label="Responsável técnico">{texto('responsavelVistoria')}</Campo>
              <Campo label="Resumo da vistoria">{texto('resumoVistoria')}</Campo>
            </div>
          )}
          {etapa === 8 && (
            <div className="grid gap-4">
              <Campo label="Imagens (URLs ou chaves de armazenamento)">{texto('imagens')}</Campo>
              <Campo label="Documentos relacionados">{texto('documentos')}</Campo>
            </div>
          )}
          {etapa === 9 && (
            <div className="space-y-4">
              <Campo label="Resumo público">
                <textarea
                  rows={3}
                  className="w-full rounded border px-3 py-2"
                  value={resumoPublico}
                  onChange={(event) => setResumoPublico(event.target.value)}
                />
              </Campo>
              <Campo label="Descrição técnica">
                <textarea
                  rows={4}
                  className="w-full rounded border px-3 py-2"
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                />
              </Campo>
              <Campo label="Observações e histórico">{texto('observacoesHistorico')}</Campo>
            </div>
          )}
          {etapa === 10 && (
            <div className="space-y-4">
              <Campo label="Classificação de segurança">
                <select
                  className="w-full rounded border bg-white px-3 py-2"
                  value={classificacao}
                  onChange={(event) =>
                    setClassificacao(event.target.value as ClassificacaoSeguranca)
                  }
                >
                  <option value={ClassificacaoSeguranca.PUBLICA}>Pública</option>
                  <option value={ClassificacaoSeguranca.INTERNA}>Interna</option>
                  <option value={ClassificacaoSeguranca.RESTRITA}>Restrita</option>
                  <option value={ClassificacaoSeguranca.SIGILOSA}>Sigilosa</option>
                </select>
              </Campo>

              <div className="rounded bg-slate-50 p-4 text-sm text-slate-700 border border-slate-200">
                <p>
                  <strong>{codigo}</strong> — {nome}
                </p>
                <p>
                  Natureza: {natureza} · Status:{' '}
                  <strong>{publicarDiretoAdmin && isAdmin ? 'PUBLICADO' : statusAtual}</strong>
                </p>
                <p className="mt-2 break-words text-xs text-slate-600">
                  Dados complementares (JSONB): {JSON.stringify(dados)}
                </p>
              </div>

              {/* Painel de Supervisão Completa do ADMIN (Assumir Rascunho e Contornar Segregação de Funções) */}
              {isAdmin && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <input
                      id="chk-admin-publicar-direto"
                      type="checkbox"
                      checked={publicarDiretoAdmin}
                      onChange={(e) => setPublicarDiretoAdmin(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-amber-400 text-emerald-800 focus:ring-emerald-700"
                    />
                    <label
                      htmlFor="chk-admin-publicar-direto"
                      className="text-xs font-semibold text-amber-950 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-900">
                        <IconEscudoOuvidoria size={15} />
                        <span>
                          Privilégio de Supervisão do ADMIN: Assumir Rascunho e Publicar Bem
                          Cultural
                        </span>
                      </span>
                      <span className="mt-0.5 block">
                        Se o Técnico (Perito) autor entrou em licença médica ou afastamento, marque
                        esta opção para assumir o rascunho, contornar o bloqueio de segregação de
                        funções (continuidade do serviço público) e publicar imediatamente o bem
                        cultural.
                      </span>
                    </label>
                  </div>

                  {publicarDiretoAdmin && (
                    <div>
                      <label className="block text-xs font-bold text-amber-900 mb-1">
                        Justificativa Administrativa para a Trilha de Auditoria:
                      </label>
                      <input
                        type="text"
                        required
                        value={justificativaContinuidade}
                        onChange={(e) => setJustificativaContinuidade(e.target.value)}
                        className="w-full rounded border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between border-t pt-4">
            <button
              type="button"
              onClick={voltar}
              disabled={etapa === 1}
              className="inline-flex items-center gap-1.5 rounded border px-4 py-2 text-sm disabled:opacity-40"
            >
              <IconSetaEsquerda size={15} />
              <span>Voltar</span>
            </button>
            {etapa < etapas.length ? (
              <button
                type="button"
                onClick={avancar}
                className="inline-flex items-center gap-1.5 rounded bg-emerald-700 px-5 py-2 text-sm font-semibold text-white"
              >
                <span>Avançar</span>
                <IconSetaDireita size={15} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="rounded bg-emerald-800 px-6 py-2 text-sm font-bold text-white disabled:opacity-50"
              >
                {loading
                  ? 'Salvando...'
                  : publicarDiretoAdmin && isAdmin
                    ? 'Assumir, Finalizar e Publicar (ADMIN)'
                    : modoEdicao
                      ? 'Salvar alterações no Wizard'
                      : 'Finalizar e salvar'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};

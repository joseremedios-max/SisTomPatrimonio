import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ClassificacaoSeguranca,
  NaturezaBem,
  StatusBemCultural,
  type BemCulturalDTO,
} from '../../types/dtos';
import { useBemCultural } from '../../hooks/useBemCultural';
import { useAuth } from '../../hooks/useAuth';
import { bemCulturalService } from '../../services/bemCulturalService';
import {
  DEFAULT_WIZARD_DRAFT_ID,
  carregarRascunhoWizard,
  limparRascunhoWizard,
  salvarRascunhoWizard,
} from '../../utils/offlineDb';
import { IconSetaDireita, IconSetaEsquerda } from '../../components/icons/SipmaIcons';
import { WizardHeader } from './wizard/WizardHeader';
import { WizardStepsContent } from './wizard/WizardStepsContent';
import {
  ETAPAS_WIZARD,
  normalizarDadosEspecificos,
  type CampoValor,
  type DadosCadastro,
} from './wizard/wizardHelpers';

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

  const [publicarDiretoAdmin, setPublicarDiretoAdmin] = useState(false);
  const [justificativaContinuidade, setJustificativaContinuidade] = useState(
    'Assunção administrativa do rascunho pelo ADMIN para continuidade do serviço público (afastamento/licença médica do perito).',
  );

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
            if (isAdmin) setPublicarDiretoAdmin(true);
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

  const avancar = () => {
    const proximaEtapa = Math.min(etapa + 1, ETAPAS_WIZARD.length);
    setEtapa(proximaEtapa);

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
        dadosEspecificos: { ...dados, etapaAtualWizard: etapa },
      };

      void bemCulturalService
        .sincronizarEtapa(payloadSync, etapa, idSincronizadoServidor || bemIdEdicao)
        .then((salvo) => {
          if (salvo?.id) setIdSincronizadoServidor(salvo.id);
          setStatusAtual(StatusBemCultural.EM_PREENCHIMENTO);
          setUltimoSyncServidor(`Etapa ${etapa}/10 sincronizada (EM_PREENCHIMENTO)`);
        })
        .catch(() => undefined);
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
      const registroSalvo =
        modoEdicao && bemIdEdicao ? await atualizar(bemIdEdicao, payload) : await salvar(payload);
      const idAlvo = registroSalvo.id || bemIdEdicao;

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

  return (
    <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-md">
      <WizardHeader
        modoEdicao={modoEdicao}
        isAdmin={isAdmin}
        codigo={codigo}
        statusAtual={statusAtual}
        etapa={etapa}
        autorOriginalNome={autorOriginalNome}
        ultimoSyncServidor={ultimoSyncServidor}
        ultimoSaveLocal={ultimoSaveLocal}
        etapaResgatadaServidor={etapaResgatadaServidor}
        onSelectEtapa={setEtapa}
        onReiniciar={reiniciar}
        onExcluir={() => void handleExcluirNoWizard()}
      />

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
        <div className="space-y-3 rounded border border-green-200 bg-green-50 p-6 text-center">
          <h2 className="text-lg font-bold text-green-800">
            {modoEdicao ? 'Cadastro atualizado com sucesso' : 'Bem cultural cadastrado com sucesso'}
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
          <WizardStepsContent
            etapa={etapa}
            modoEdicao={modoEdicao}
            isAdmin={isAdmin}
            codigo={codigo}
            nome={nome}
            natureza={natureza}
            classificacao={classificacao}
            statusAtual={statusAtual}
            organizacaoResponsavelId={organizacaoResponsavelId}
            resumoPublico={resumoPublico}
            descricao={descricao}
            dados={dados}
            publicarDiretoAdmin={publicarDiretoAdmin}
            justificativaContinuidade={justificativaContinuidade}
            onChangeCodigo={setCodigo}
            onChangeNome={setNome}
            onChangeNatureza={setNatureza}
            onChangeClassificacao={setClassificacao}
            onChangeOrganizacao={setOrganizacaoResponsavelId}
            onChangeResumoPublico={setResumoPublico}
            onChangeDescricao={setDescricao}
            onAlterarDado={alterar}
            onLimparDados={() => setDados({})}
            onChangePublicarDiretoAdmin={setPublicarDiretoAdmin}
            onChangeJustificativaContinuidade={setJustificativaContinuidade}
          />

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
            {etapa < ETAPAS_WIZARD.length ? (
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

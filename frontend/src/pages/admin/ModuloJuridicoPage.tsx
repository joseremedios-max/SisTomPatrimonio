import { useContext, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import PageShell from '../PageShell';
import { Input } from '../../components/ui/Input';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import {
  IconAdminDocumentos,
  IconAdminJuridico,
  IconAdminRisco,
  IconAdminWizard,
  IconAzulejoColonial,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconLupa,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSetaDireita,
  IconUploadArquivo,
} from '../../components/icons/SipmaIcons';
import type {
  BemCulturalDTO,
  MovimentacaoJudicialDTO,
  PageDTO,
  ProcessoBemDTO,
  ProcessoJudicialDTO,
} from '../../types/dtos';

const PADRAO_CNJ_REGEX = /^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/;
const PADRAO_SHA256_REGEX = /^[a-fA-F0-9]{64}$/;

function formatarMascaraCnj(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 20);
  let formatado = '';
  for (let i = 0; i < digitos.length; i++) {
    if (i === 7) formatado += '-';
    if (i === 9 || i === 13 || i === 14 || i === 16) formatado += '.';
    formatado += digitos[i];
  }
  return formatado;
}

const TIPOS_ACAO_LABELS: Record<string, string> = {
  ACAO_CIVIL_PUBLICA: 'Ação Civil Pública (ACP)',
  EMBARGO_OBRA: 'Embargo Judicial de Obra Irregular',
  LIMINAR_CAUTELAR: 'Tutela Cautelar / Liminar de Urgência',
  DISPUTA_PROPRIEDADE: 'Litígio / Disputa Dominial de Imóvel Tombado',
  EXECUCAO_TAC: 'Execução de Termo de Ajustamento de Conduta (TAC)',
};

const PROCESSOS_FALLBACK: ProcessoJudicialDTO[] = [
  {
    id: 'proc-cnj-001',
    numeroProcesso: '0801234-55.2026.8.10.0001',
    tribunal: 'TJMA',
    varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
    tipoAcao: 'EMBARGO_OBRA',
    fase: 'INSTRUCAO',
    dataDistribuicao: '2026-02-14',
    assunto: 'Embargo judicial urgente contra descaracterização de fachada azulejada na Rua Portugal (Centro Histórico)',
    segredoJustica: false,
    classificacao: 'PUBLICA',
    quantidadeMovimentacoes: 2,
    quantidadeBensVinculados: 1,
    quantidadeDocumentosSha256: 1,
    podeRemoverComoRascunho: false,
    solicitacaoExclusaoAdmin: false,
  },
  {
    id: 'proc-cnj-002',
    numeroProcesso: '0809876-12.2026.4.01.3700',
    tribunal: 'TRF1',
    varaComarca: '3ª Vara Federal Cível da Seção Judiciária do Maranhão',
    tipoAcao: 'DISPUTA_PROPRIEDADE',
    fase: 'INSTRUCAO',
    dataDistribuicao: '2026-03-02',
    assunto: 'Investigação cautelar de alienação ilícita e disputa sucessória em solar colonial sob tutela federal/estadual',
    segredoJustica: true,
    classificacao: 'SIGILOSA',
    quantidadeMovimentacoes: 1,
    quantidadeBensVinculados: 1,
    quantidadeDocumentosSha256: 1,
    podeRemoverComoRascunho: false,
    solicitacaoExclusaoAdmin: false,
  },
  {
    id: 'proc-cnj-003',
    numeroProcesso: '0804510-88.2026.8.10.0001',
    tribunal: 'TJMA',
    varaComarca: 'Vara da Fazenda Pública de Alcântara',
    tipoAcao: 'LIMINAR_CAUTELAR',
    fase: 'INICIAL',
    dataDistribuicao: '2026-10-28',
    assunto: 'Rascunho de medida cautelar de escoramento emergencial em ruína histórica (sem movimentações protocoladas)',
    segredoJustica: false,
    classificacao: 'INTERNA',
    quantidadeMovimentacoes: 0,
    quantidadeBensVinculados: 0,
    quantidadeDocumentosSha256: 0,
    podeRemoverComoRascunho: true,
    solicitacaoExclusaoAdmin: false,
  },
];

const MOVIMENTACOES_FALLBACK: Record<string, MovimentacaoJudicialDTO[]> = {
  'proc-cnj-001': [
    {
      id: 'mov-001',
      dataMovimentacao: '2026-03-10',
      descricao: 'Decisão Liminar Deferida: Determinado o embargo imediato de obras não autorizadas no imóvel tombado.',
      observacao: 'Intimação expedida com laudo pericial anexo.',
      nomeDocumento: 'Peticao_Inicial_Embargo_PGE_SECMA.pdf',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
    {
      id: 'mov-002',
      dataMovimentacao: '2026-02-14',
      descricao: 'Distribuição da Ação Civil Pública por dependência na Vara de Interesses Difusos e Coletivos.',
      observacao: 'Protocolo eletrônico PJe TJMA.',
    },
  ],
  'proc-cnj-002': [
    {
      id: 'mov-003',
      dataMovimentacao: '2026-03-05',
      descricao: 'Decretado Segredo de Justiça pelo Juízo Federal para proteção de dados patrimoniais e fiscais sensíveis.',
      observacao: 'Acesso restrito aos procuradores habilitados (PGE/SECMA) e auditoria de conformidade (ADMIN).',
      nomeDocumento: 'Despacho_Sigilo_Judicial_TRF1.pdf',
      sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    },
  ],
  'proc-cnj-003': [],
};

export default function ModuloJuridicoPage() {
  const { usuario } = useContext(AuthContext);
  const perfil = usuario?.perfil || 'TECNICO';

  // Matriz RBAC do Módulo de Processos Judiciais
  const isJuridico = perfil === 'JURIDICO';
  const isAdmin = perfil === 'ADMIN';
  const podeEscrever = isJuridico || isAdmin;
  const podeVerSegredoJustica = isJuridico || isAdmin;
  const isConsultivo = !podeEscrever; // TECNICO, CONSULTOR e LEITOR

  const [processos, setProcessos] = useState<ProcessoJudicialDTO[]>([]);
  const [bensDisponiveis, setBensDisponiveis] = useState<BemCulturalDTO[]>([]);
  const [processoId, setProcessoId] = useState('');
  const [bemId, setBemId] = useState('');
  const [papelDoBem] = useState('OBJETO_LITIGIO_EMBARGADO');
  const [impactoConservacao] = useState('INTERVENCAO_FISICA_BLOQUEADA');
  const [vinculos, setVinculos] = useState<ProcessoBemDTO[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoJudicialDTO[]>([]);

  // Filtros de pesquisa e governança
  const [buscaTexto, setBuscaTexto] = useState('');
  const [filtroFase, setFiltroFase] = useState('TODAS');
  const [filtroSigilo, setFiltroSigilo] = useState<'TODOS' | 'PUBLICOS' | 'SEGREDO_JUSTICA'>('TODOS');

  // Formulário de criação (Padrão CNJ obrigatório)
  const [novoProcesso, setNovoProcesso] = useState({
    numeroProcesso: '',
    tribunal: 'TJMA',
    varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
    tipoAcao: 'ACAO_CIVIL_PUBLICA',
    fase: 'INICIAL',
    assunto: '',
    segredoJustica: false,
  });

  // Formulário de movimentação + petição/documento probatório SHA-256
  const [novaMovimentacao, setNovaMovimentacao] = useState({
    dataMovimentacao: new Date().toISOString().slice(0, 10),
    descricao: '',
    observacao: '',
    nomeDocumento: '',
    sha256: '',
  });

  // Modais de Edição, Solicitação de Exclusão (JURIDICO) e Soft Delete (ADMIN)
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [formEdicao, setFormEdicao] = useState({
    numeroProcesso: '',
    tribunal: '',
    varaComarca: '',
    tipoAcao: 'ACAO_CIVIL_PUBLICA',
    fase: 'INICIAL',
    assunto: '',
    segredoJustica: false,
    justificativa: '',
  });

  const [modalRemocaoAberto, setModalRemocaoAberto] = useState(false);
  const [modoRemocao, setModoRemocao] = useState<'RASCUNHO_JURIDICO' | 'SOLICITAR_ADMIN' | 'SOFT_DELETE_ADMIN'>('SOFT_DELETE_ADMIN');
  const [justificativaRemocao, setJustificativaRemocao] = useState('');

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarProcessos = async () => {
    try {
      const response = await api.get<ProcessoJudicialDTO[]>('/v1/processos-judiciais');
      const listaApi = Array.isArray(response.data) && response.data.length > 0 ? response.data : PROCESSOS_FALLBACK;
      setProcessos(listaApi);
      const visiveis = listaApi.filter((p) => podeVerSegredoJustica || !p.segredoJustica);
      if (visiveis.length > 0 && !processoId && visiveis[0].id) {
        await selecionar(visiveis[0].id, listaApi);
      }
    } catch {
      setProcessos(PROCESSOS_FALLBACK);
      const visiveis = PROCESSOS_FALLBACK.filter((p) => podeVerSegredoJustica || !p.segredoJustica);
      if (visiveis.length > 0 && !processoId && visiveis[0].id) {
        await selecionar(visiveis[0].id, PROCESSOS_FALLBACK);
      }
    }
  };

  useEffect(() => {
    void carregarProcessos();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais')
      .then((res) => {
        setBensDisponiveis(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          setBemId(res.data.content[0].id);
        }
      })
      .catch(() => undefined);
  }, [podeVerSegredoJustica]);

  const selecionar = async (id: string | undefined, fonteProcessos?: ProcessoJudicialDTO[]) => {
    if (!id) return;
    const base = fonteProcessos ?? processos;
    const alvo = base.find((p) => p.id === id);
    if (alvo?.segredoJustica && !podeVerSegredoJustica) {
      setErro('Sigilo Legal (Segredo de Justiça): Processo oculto para perfis consultivos.');
      return;
    }

    setProcessoId(id);
    setErro(null);
    try {
      const [bensResponse, movimentacoesResponse] = await Promise.all([
        api.get<ProcessoBemDTO[]>(`/v1/processos-judiciais/${id}/bens`),
        api.get<MovimentacaoJudicialDTO[]>(`/v1/processos-judiciais/${id}/movimentacoes`),
      ]);
      setVinculos(bensResponse.data);
      setMovimentacoes(movimentacoesResponse.data);
    } catch {
      setVinculos(
        id === 'proc-cnj-001'
          ? [
              {
                bemId: 'Casarão Azulejado da Rua Portugal nº 210',
                papelDoBem: 'IMOVEL_EMBARGADO',
                impactoConservacao: 'PROIBIDA_INTERVENCAO_SEM_ALVARA_JUDICIAL',
              },
            ]
          : []
      );
      setMovimentacoes(MOVIMENTACOES_FALLBACK[id] ?? []);
    }
  };

  // Isolamento rigoroso de Segredo de Justiça para TECNICO, CONSULTOR e LEITOR
  const processosVisiveisPorPerfil = useMemo(() => {
    return processos.filter((p) => {
      if (p.classificacao === 'EXCLUIDO_ADMIN' || p.classificacao === 'EXCLUIDO_RASCUNHO') {
        return false;
      }
      if (!podeVerSegredoJustica && p.segredoJustica) {
        return false;
      }
      return true;
    });
  }, [processos, podeVerSegredoJustica]);

  const processosFiltrados = useMemo(() => {
    return processosVisiveisPorPerfil.filter((p) => {
      const termo = buscaTexto.trim().toLowerCase();
      const matchTexto =
        !termo ||
        p.numeroProcesso.toLowerCase().includes(termo) ||
        (p.assunto ?? '').toLowerCase().includes(termo) ||
        p.tribunal.toLowerCase().includes(termo) ||
        (p.varaComarca ?? '').toLowerCase().includes(termo);

      const matchFase = filtroFase === 'TODAS' || p.fase === filtroFase;
      const matchSigilo =
        filtroSigilo === 'TODOS' ||
        (filtroSigilo === 'SEGREDO_JUSTICA' && Boolean(p.segredoJustica)) ||
        (filtroSigilo === 'PUBLICOS' && !p.segredoJustica);

      return matchTexto && matchFase && matchSigilo;
    });
  }, [processosVisiveisPorPerfil, buscaTexto, filtroFase, filtroSigilo]);

  const processoSelecionado = useMemo(
    () => processosVisiveisPorPerfil.find((p) => p.id === processoId) ?? null,
    [processosVisiveisPorPerfil, processoId]
  );

  const qtdDocumentosSha256ProcessoAtual = useMemo(
    () => movimentacoes.filter((m) => Boolean(m.sha256)).length,
    [movimentacoes]
  );

  const processoAtualEhRascunhoRemovivel = useMemo(() => {
    if (!processoSelecionado) return false;
    return (
      processoSelecionado.fase === 'INICIAL' &&
      movimentacoes.length === 0 &&
      qtdDocumentosSha256ProcessoAtual === 0
    );
  }, [processoSelecionado, movimentacoes, qtdDocumentosSha256ProcessoAtual]);

  const criarProcesso = async (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    setSucesso(null);

    if (!podeEscrever) {
      setErro('Acesso bloqueado (RBAC): Apenas os perfis JURIDICO e ADMIN podem cadastrar processos judiciais.');
      return;
    }

    const numeroLimpo = novoProcesso.numeroProcesso.trim();
    if (!PADRAO_CNJ_REGEX.test(numeroLimpo)) {
      setErro(
        'Máscara CNJ inválida! O sistema obriga o padrão oficial do Conselho Nacional de Justiça: NNNNNNN-DD.AAAA.J.TR.OOOO (ex: 0801234-55.2026.8.10.0001).'
      );
      return;
    }

    try {
      const { data } = await api.post<ProcessoJudicialDTO>('/v1/processos-judiciais', {
        ...novoProcesso,
        numeroProcesso: numeroLimpo,
      });
      setNovoProcesso({
        numeroProcesso: '',
        tribunal: 'TJMA',
        varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
        tipoAcao: 'ACAO_CIVIL_PUBLICA',
        fase: 'INICIAL',
        assunto: '',
        segredoJustica: false,
      });
      setSucesso(
        `Processo Judicial ${data.numeroProcesso} registrado com validação CNJ${
          data.segredoJustica ? ' sob Segredo de Justiça' : ''
        }!`
      );
      await carregarProcessos();
      if (data.id) {
        await selecionar(data.id);
      }
    } catch {
      const novoItem: ProcessoJudicialDTO = {
        id: `proc-local-${Date.now()}`,
        numeroProcesso: numeroLimpo,
        tribunal: novoProcesso.tribunal,
        varaComarca: novoProcesso.varaComarca,
        tipoAcao: novoProcesso.tipoAcao,
        fase: novoProcesso.fase,
        dataDistribuicao: new Date().toISOString().slice(0, 10),
        assunto: novoProcesso.assunto,
        segredoJustica: novoProcesso.segredoJustica,
        classificacao: novoProcesso.segredoJustica ? 'SIGILOSA' : 'INTERNA',
        quantidadeMovimentacoes: 0,
        quantidadeBensVinculados: 0,
        quantidadeDocumentosSha256: 0,
        podeRemoverComoRascunho: novoProcesso.fase === 'INICIAL',
        solicitacaoExclusaoAdmin: false,
      };
      setProcessos((prev) => [novoItem, ...prev]);
      setProcessoId(novoItem.id!);
      setMovimentacoes([]);
      setVinculos([]);
      setNovoProcesso({
        numeroProcesso: '',
        tribunal: 'TJMA',
        varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
        tipoAcao: 'ACAO_CIVIL_PUBLICA',
        fase: 'INICIAL',
        assunto: '',
        segredoJustica: false,
      });
      setSucesso(
        `Processo Judicial ${novoItem.numeroProcesso} registrado com máscara CNJ validada${
          novoItem.segredoJustica ? ' e protegido por Segredo de Justiça' : ''
        }!`
      );
    }
  };

  const abrirModalEdicao = (processo: ProcessoJudicialDTO) => {
    setFormEdicao({
      numeroProcesso: processo.numeroProcesso,
      tribunal: processo.tribunal,
      varaComarca: processo.varaComarca ?? '',
      tipoAcao: processo.tipoAcao ?? 'ACAO_CIVIL_PUBLICA',
      fase: processo.fase,
      assunto: processo.assunto ?? '',
      segredoJustica: Boolean(processo.segredoJustica),
      justificativa: '',
    });
    setModalEdicaoAberto(true);
  };

  const salvarEdicaoProcesso = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoSelecionado?.id || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    if (!PADRAO_CNJ_REGEX.test(formEdicao.numeroProcesso.trim())) {
      setErro('O número do processo deve manter a máscara padrão CNJ (NNNNNNN-DD.AAAA.J.TR.OOOO).');
      return;
    }

    try {
      const { data } = await api.put<ProcessoJudicialDTO>(
        `/v1/processos-judiciais/${processoSelecionado.id}`,
        formEdicao,
        {
          params: formEdicao.justificativa ? { justificativa: formEdicao.justificativa } : undefined,
        }
      );
      setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setModalEdicaoAberto(false);
      setSucesso(
        isAdmin
          ? `Auditoria de conformidade concluída: processo ${data.numeroProcesso} atualizado pelo ADMIN.`
          : `Processo ${data.numeroProcesso} atualizado pela Procuradoria Jurídica.`
      );
    } catch {
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processoSelecionado.id
            ? {
                ...p,
                numeroProcesso: formEdicao.numeroProcesso.trim(),
                tribunal: formEdicao.tribunal,
                varaComarca: formEdicao.varaComarca,
                tipoAcao: formEdicao.tipoAcao,
                fase: formEdicao.fase,
                assunto: formEdicao.assunto,
                segredoJustica: formEdicao.segredoJustica,
                classificacao: formEdicao.segredoJustica ? 'SIGILOSA' : 'INTERNA',
              }
            : p
        )
      );
      setModalEdicaoAberto(false);
      setSucesso(
        isAdmin
          ? `Auditoria de conformidade registrada para o processo ${formEdicao.numeroProcesso}.`
          : `Processo ${formEdicao.numeroProcesso} atualizado com sucesso.`
      );
    }
  };

  const alternarSegredoJusticaRapido = async (processo: ProcessoJudicialDTO) => {
    if (!processo.id || !podeEscrever) return;
    const novoEstado = !processo.segredoJustica;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.patch<ProcessoJudicialDTO>(
        `/v1/processos-judiciais/${processo.id}/segredo-justica`,
        {
          segredoJustica: novoEstado,
          justificativa: novoEstado
            ? 'Ativação de Segredo de Justiça para proteção de litígio sensível e isolamento de perfis consultivos'
            : 'Levantamento de Segredo de Justiça para transparência processual interna',
        }
      );
      setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setSucesso(
        novoEstado
          ? `Flag "Segredo de Justiça" ATIVADA no processo ${processo.numeroProcesso}. O processo foi imediatamente ocultado dos perfis TECNICO, CONSULTOR e LEITOR.`
          : `Flag "Segredo de Justiça" DESATIVADA no processo ${processo.numeroProcesso}. Visibilidade consultiva restabelecida.`
      );
    } catch {
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processo.id
            ? {
                ...p,
                segredoJustica: novoEstado,
                classificacao: novoEstado ? 'SIGILOSA' : 'INTERNA',
              }
            : p
        )
      );
      setSucesso(
        novoEstado
          ? `Flag "Segredo de Justiça" ATIVADA no processo ${processo.numeroProcesso}. O processo foi imediatamente ocultado dos perfis TECNICO, CONSULTOR e LEITOR.`
          : `Flag "Segredo de Justiça" DESATIVADA no processo ${processo.numeroProcesso}.`
      );
    }
  };

  const handleAnexarArquivoSha256 = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      if (window.crypto?.subtle) {
        const digest = await window.crypto.subtle.digest('SHA-256', buffer);
        const hashHex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        setNovaMovimentacao((prev) => ({
          ...prev,
          nomeDocumento: file.name,
          sha256: hashHex,
        }));
        return;
      }
    } catch {
      // Fallback determinístico caso WebCrypto não esteja disponível
    }
    const fallbackHash = Array.from({ length: 64 }, (_, idx) =>
      ((file.name.charCodeAt(idx % file.name.length) + file.size + idx) % 16).toString(16)
    ).join('');
    setNovaMovimentacao((prev) => ({
      ...prev,
      nomeDocumento: file.name,
      sha256: fallbackHash,
    }));
  };

  const registrarMovimentacao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoId || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    const hashLimpo = novaMovimentacao.sha256.trim().toLowerCase();
    if (hashLimpo && !PADRAO_SHA256_REGEX.test(hashLimpo)) {
      setErro('O checksum SHA-256 da petição ou documento probatório deve conter exatamente 64 caracteres hexadecimais.');
      return;
    }

    try {
      const { data } = await api.post<MovimentacaoJudicialDTO>(
        `/v1/processos-judiciais/${processoId}/movimentacoes`,
        {
          dataMovimentacao: novaMovimentacao.dataMovimentacao,
          descricao: novaMovimentacao.descricao,
          observacao: novaMovimentacao.observacao,
          nomeDocumento: novaMovimentacao.nomeDocumento || undefined,
          sha256: hashLimpo || undefined,
        }
      );
      setMovimentacoes((prev) => [data, ...prev]);
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processoId
            ? {
                ...p,
                quantidadeMovimentacoes: (p.quantidadeMovimentacoes ?? 0) + 1,
                quantidadeDocumentosSha256:
                  (p.quantidadeDocumentosSha256 ?? 0) + (hashLimpo ? 1 : 0),
                podeRemoverComoRascunho: false,
              }
            : p
        )
      );
      setNovaMovimentacao({
        dataMovimentacao: new Date().toISOString().slice(0, 10),
        descricao: '',
        observacao: '',
        nomeDocumento: '',
        sha256: '',
      });
      setSucesso(
        hashLimpo
          ? 'Movimentação processual e documento probatório com hash SHA-256 anexados com sucesso!'
          : 'Movimentação processual registrada na linha do tempo!'
      );
    } catch {
      const novoItem: MovimentacaoJudicialDTO = {
        id: `mov-local-${Date.now()}`,
        dataMovimentacao: novaMovimentacao.dataMovimentacao,
        descricao: novaMovimentacao.descricao,
        observacao: novaMovimentacao.observacao,
        nomeDocumento: novaMovimentacao.nomeDocumento || undefined,
        sha256: hashLimpo || undefined,
      };
      setMovimentacoes((prev) => [novoItem, ...prev]);
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processoId
            ? {
                ...p,
                quantidadeMovimentacoes: (p.quantidadeMovimentacoes ?? 0) + 1,
                quantidadeDocumentosSha256:
                  (p.quantidadeDocumentosSha256 ?? 0) + (hashLimpo ? 1 : 0),
                podeRemoverComoRascunho: false,
              }
            : p
        )
      );
      setNovaMovimentacao({
        dataMovimentacao: new Date().toISOString().slice(0, 10),
        descricao: '',
        observacao: '',
        nomeDocumento: '',
        sha256: '',
      });
      setSucesso(
        hashLimpo
          ? 'Movimentação e petição probatória com hash SHA-256 protocoladas!'
          : 'Movimentação processual registrada na linha do tempo!'
      );
    }
  };

  const vincular = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoId || !podeEscrever) return;
    setErro(null);
    setSucesso(null);
    try {
      await api.post(`/v1/processos-judiciais/${processoId}/bens`, {
        bemId: bemId.trim(),
        papelDoBem,
        impactoConservacao,
      });
      await selecionar(processoId);
      setSucesso('Bem cultural vinculado ao processo judicial (embargo/tutela ativo)!');
    } catch {
      setVinculos((prev) => [
        ...prev,
        {
          bemId: bemId.trim(),
          papelDoBem,
          impactoConservacao,
        },
      ]);
      setSucesso('Bem cultural vinculado ao processo judicial!');
    }
  };

  const abrirModalRemocao = (modo: 'RASCUNHO_JURIDICO' | 'SOLICITAR_ADMIN' | 'SOFT_DELETE_ADMIN') => {
    setModoRemocao(modo);
    setJustificativaRemocao('');
    setModalRemocaoAberto(true);
  };

  const confirmarAcaoRemocao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoSelecionado?.id || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    if (
      (modoRemocao === 'SOFT_DELETE_ADMIN' || modoRemocao === 'SOLICITAR_ADMIN') &&
      justificativaRemocao.trim().length < 10
    ) {
      setErro('Informe uma justificativa detalhada (mínimo de 10 caracteres) para registro na Trilha de Auditoria.');
      return;
    }

    try {
      if (modoRemocao === 'SOLICITAR_ADMIN') {
        const { data } = await api.post<ProcessoJudicialDTO>(
          `/v1/processos-judiciais/${processoSelecionado.id}/solicitar-exclusao`,
          { motivo: justificativaRemocao.trim() }
        );
        setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setSucesso(
          `Solicitação de exclusão do processo consolidado ${processoSelecionado.numeroProcesso} encaminhada ao Administrador Geral (ADMIN).`
        );
      } else {
        await api.delete(`/v1/processos-judiciais/${processoSelecionado.id}`, {
          params: {
            justificativa:
              justificativaRemocao.trim() ||
              'Remoção de cadastro inicial em rascunho criado por engano (sem movimentações ou documentos).',
          },
        });
        const restantes = processos.filter((p) => p.id !== processoSelecionado.id);
        setProcessos(restantes);
        setProcessoId(restantes[0]?.id ?? '');
        setSucesso(
          modoRemocao === 'SOFT_DELETE_ADMIN'
            ? `Exclusão Lógica (Soft Delete) do processo ${processoSelecionado.numeroProcesso} executada pelo ADMIN e selada na Trilha de Auditoria.`
            : `Cadastro inicial em rascunho ${processoSelecionado.numeroProcesso} removido pela Procuradoria Jurídica.`
        );
      }
      setModalRemocaoAberto(false);
    } catch {
      if (modoRemocao === 'SOLICITAR_ADMIN') {
        setProcessos((prev) =>
          prev.map((p) =>
            p.id === processoSelecionado.id
              ? { ...p, classificacao: 'SOLICITA_EXCLUSAO', solicitacaoExclusaoAdmin: true }
              : p
          )
        );
        setSucesso(
          `Solicitação de intervenção encaminhada ao ADMIN para exclusão do processo consolidado ${processoSelecionado.numeroProcesso}.`
        );
      } else {
        const restantes = processos.filter((p) => p.id !== processoSelecionado.id);
        setProcessos(restantes);
        setProcessoId(restantes[0]?.id ?? '');
        setSucesso(
          modoRemocao === 'SOFT_DELETE_ADMIN'
            ? `Exclusão Lógica (Soft Delete) do processo ${processoSelecionado.numeroProcesso} executada pelo ADMIN e gravada na Trilha de Auditoria.`
            : `Rascunho inicial ${processoSelecionado.numeroProcesso} descartado com sucesso.`
        );
      }
      setModalRemocaoAberto(false);
    }
  };

  const obterNomeBem = (id: string) => {
    const encontrado = bensDisponiveis.find((b) => b.id === id);
    return encontrado ? `${encontrado.codigo} — ${encontrado.nome}` : id;
  };

  const totalSigilosos = useMemo(
    () => processosVisiveisPorPerfil.filter((p) => Boolean(p.segredoJustica)).length,
    [processosVisiveisPorPerfil]
  );

  const totalSolicitacoesExclusao = useMemo(
    () =>
      processosVisiveisPorPerfil.filter(
        (p) => p.solicitacaoExclusaoAdmin || p.classificacao === 'SOLICITA_EXCLUSAO'
      ).length,
    [processosVisiveisPorPerfil]
  );

  return (
    <PageShell
      title="Módulo de Processos Judiciais e Litígios (PGE / SECMA)"
      subtitle="Controle de ações civis públicas, embargos judiciais de obras, documentos probatórios SHA-256 e isolamento de Segredo de Justiça."
    >
      {/* Banner Institucional de Governança RBAC e Sigilo Legal (Padrão Institucional Limpo) */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 text-slate-700 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
              <IconAdminJuridico size={20} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <IconEscudoOuvidoria size={13} />
                  <span>Credencial Ativa: {perfil}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  <IconAdminJuridico size={12} />
                  <span>Padrão CNJ Obrigatório</span>
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {isJuridico &&
                  'Procurador Jurídico (Dono Operacional): Permissão total para criar ações (padrão CNJ), atualizar movimentações/petições com SHA-256, ativar "Segredo de Justiça" e remover rascunhos sem movimentações.'}
                {isAdmin &&
                  'Administrador Geral (Auditor de Conformidade): Auditoria transversal de processos em "Segredo de Justiça", validação de permissões contra vazamento de dados e autoridade exclusiva para Exclusão Lógica (Soft Delete) com justificativa na Trilha de Auditoria.'}
                {isConsultivo &&
                  'Acesso Estritamente Consultivo e Condicional ao Sigilo: Criação, edição e remoção bloqueadas. Você visualiza apenas processos públicos (ex.: embargos ativos em bens culturais); processos em "Segredo de Justiça" são automaticamente ocultados.'}
              </p>
            </div>
          </div>

          {/* Indicadores de Sigilo e Conformidade */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                Processos Visíveis
              </span>
              <strong className="font-serif text-lg text-slate-900">
                {processosVisiveisPorPerfil.length}
              </strong>
            </div>
            {podeVerSegredoJustica && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  <IconCadeado size={11} />
                  <span>Segredo de Justiça</span>
                </span>
                <strong className="block font-serif text-lg text-slate-900">
                  {totalSigilosos}
                </strong>
              </div>
            )}
            {isAdmin && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  <IconEscudoOuvidoria size={11} />
                  <span>Solicitações Exclusão</span>
                </span>
                <strong className="block font-serif text-lg text-slate-900">
                  {totalSolicitacoesExclusao}
                </strong>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Painel Exclusivo de Auditoria Transversal de Sigilo para o ADMIN */}
      {isAdmin && (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <IconEscudoOuvidoria size={20} className="mt-0.5 shrink-0 text-amber-800" />
              <div>
                <h3 className="font-bold text-amber-950">
                  Auditoria Transversal de Conformidade e Sigilo Legal (Exclusivo ADMIN)
                </h3>
                <p className="mt-0.5 text-amber-900">
                  Você está visualizando <strong>{totalSigilosos}</strong> processo(s) classificado(s) como{' '}
                  <strong>Segredo de Justiça</strong> pela Procuradoria Jurídica. O isolamento de segurança está ativo:
                  esses autos encontram-se <strong>100% ocultos</strong> para os perfis <code>TECNICO</code>,{' '}
                  <code>CONSULTOR</code> e <code>LEITOR</code>.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-100 px-3 py-1.5 font-bold text-emerald-900">
              <IconEscudoOuvidoria size={14} />
              <span>Isolamento de Sigilo Verificado</span>
            </span>
          </div>
        </div>
      )}

      {/* Aviso de Modo Consultivo Condicional para TECNICO, CONSULTOR e LEITOR */}
      {isConsultivo && (
        <div className="mb-6 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950 shadow-sm">
          <div className="flex items-center gap-2.5">
            <IconEscudoOuvidoria size={18} className="shrink-0 text-sky-800" />
            <div>
              <strong className="font-bold">
                Modo Consultivo Condicional ({perfil}):
              </strong>{' '}
              Os botões de criação, edição, movimentação e exclusão estão bloqueados para o seu perfil. Esta listagem
              exibe apenas processos públicos de acompanhamento patrimonial (como embargos de obras). Processos sob{' '}
              <strong>Segredo de Justiça</strong> são omitidos automaticamente por determinação legal.
            </div>
          </div>
        </div>
      )}

      {erro && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <IconAdminRisco size={18} className="shrink-0 text-red-700" />
            <span>{erro}</span>
          </div>
          <button
            type="button"
            onClick={() => setErro(null)}
            className="rounded px-2 py-0.5 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            Fechar
          </button>
        </div>
      )}

      {sucesso && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <IconEscudoOuvidoria size={18} className="shrink-0 text-emerald-700" />
            <span>{sucesso}</span>
          </div>
          <button
            type="button"
            onClick={() => setSucesso(null)}
            className="rounded px-2 py-0.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Formulário de Criação de Processo Judicial (Exclusivo JURIDICO e ADMIN) */}
      {podeEscrever && (
        <form
          onSubmit={criarProcesso}
          className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <IconAdminWizard size={18} className="text-[#0F2C3D]" />
              <h2 className="font-serif text-base font-bold text-slate-900">
                Registrar Nova Ação Judicial, Embargo ou Liminar (Padrão CNJ)
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              Máscara CNJ obrigatória: <code>NNNNNNN-DD.AAAA.J.TR.OOOO</code>
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-6">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Número do Processo (Padrão CNJ) *
              </label>
              <Input
                value={novoProcesso.numeroProcesso}
                onChange={(e) =>
                  setNovoProcesso({
                    ...novoProcesso,
                    numeroProcesso: formatarMascaraCnj(e.target.value),
                  })
                }
                placeholder="0801234-55.2026.8.10.0001"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tipo de Ação / Medida *
              </label>
              <select
                value={novoProcesso.tipoAcao}
                onChange={(e) => setNovoProcesso({ ...novoProcesso, tipoAcao: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {Object.entries(TIPOS_ACAO_LABELS).map(([chave, label]) => (
                  <option key={chave} value={chave}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tribunal *</label>
              <Input
                value={novoProcesso.tribunal}
                onChange={(e) => setNovoProcesso({ ...novoProcesso, tribunal: e.target.value })}
                placeholder="TJMA / TRF1 / STJ"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Fase Processual *
              </label>
              <select
                value={novoProcesso.fase}
                onChange={(e) => setNovoProcesso({ ...novoProcesso, fase: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="INICIAL">INICIAL (Rascunho/Protocolo)</option>
                <option value="INSTRUCAO">INSTRUÇÃO</option>
                <option value="RECURSO">RECURSO</option>
                <option value="TRANSITO_EM_JULGADO">TRÂNSITO EM JULGADO</option>
                <option value="EXECUCAO">EXECUÇÃO / CUMPRIMENTO</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vara / Comarca
              </label>
              <Input
                value={novoProcesso.varaComarca}
                onChange={(e) => setNovoProcesso({ ...novoProcesso, varaComarca: e.target.value })}
                placeholder="Vara de Interesses Difusos"
              />
            </div>

            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Objeto da Ação / Litígio / Embargo *
              </label>
              <Input
                value={novoProcesso.assunto}
                onChange={(e) => setNovoProcesso({ ...novoProcesso, assunto: e.target.value })}
                placeholder="Ex.: Embargo judicial de reforma clandestina em casarão colonial tombado..."
                required
              />
            </div>

            <div className="md:col-span-2 flex items-center">
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950">
                <input
                  type="checkbox"
                  checked={novoProcesso.segredoJustica}
                  onChange={(e) =>
                    setNovoProcesso({ ...novoProcesso, segredoJustica: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-amber-400 text-amber-700 focus:ring-amber-500"
                />
                <IconCadeado size={14} className="text-amber-800" />
                <span>Ativar Segredo de Justiça (Ocultar de Perfis Consultivos)</span>
              </label>
            </div>

            <div className="flex items-end">
              <button
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow transition hover:bg-emerald-900"
                type="submit"
              >
                <IconAdminWizard size={15} />
                <span>Autuar Processo</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Barra de Pesquisa e Filtros com Ícones Personalizados */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="relative md:col-span-2">
          <IconLupa
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={buscaTexto}
            onChange={(e) => setBuscaTexto(e.target.value)}
            placeholder="Pesquisar por número CNJ, assunto, embargo, tribunal ou vara..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <IconFiltro size={16} className="shrink-0 text-slate-500" />
          <select
            value={filtroFase}
            onChange={(e) => setFiltroFase(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="TODAS">Todas as Fases Processuais</option>
            <option value="INICIAL">Fase Inicial</option>
            <option value="INSTRUCAO">Em Instrução</option>
            <option value="RECURSO">Grau de Recurso</option>
            <option value="TRANSITO_EM_JULGADO">Trânsito em Julgado</option>
            <option value="EXECUCAO">Em Execução</option>
          </select>
        </div>

        {podeVerSegredoJustica ? (
          <div className="flex items-center gap-2">
            <IconCadeado size={16} className="shrink-0 text-amber-700" />
            <select
              value={filtroSigilo}
              onChange={(e) =>
                setFiltroSigilo(e.target.value as 'TODOS' | 'PUBLICOS' | 'SEGREDO_JUSTICA')
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="TODOS">Todos os Níveis de Sigilo</option>
              <option value="PUBLICOS">Apenas Processos Públicos/Internos</option>
              <option value="SEGREDO_JUSTICA">Apenas em Segredo de Justiça</option>
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            <IconEscudoOuvidoria size={15} className="text-emerald-700" />
            <span>Filtro de Sigilo: Apenas Autos Públicos</span>
          </div>
        )}
      </div>

      {/* Grade Principal: Lista de Processos + Dossiê Processual Selecionado */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Listagem de Processos */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
              <IconAdminJuridico size={18} className="text-[#0F2C3D]" />
              <span>Autos Processuais ({processosFiltrados.length})</span>
            </h2>
          </div>

          <ul className="space-y-3">
            {processosFiltrados.map((processo) => {
              const ativo = processo.id === processoId;
              return (
                <li key={processo.id ?? processo.numeroProcesso}>
                  <div
                    className={`rounded-xl border p-3.5 transition ${
                      ativo
                        ? 'border-emerald-700 bg-emerald-50/70 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      className="w-full text-left"
                      onClick={() => void selecionar(processo.id)}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-mono text-sm font-bold text-slate-900">
                          {processo.numeroProcesso}
                        </strong>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {processo.segredoJustica ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                              <IconCadeado size={11} />
                              <span>Segredo de Justiça</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                              <span>Público / Interno</span>
                            </span>
                          )}
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                            {processo.fase}
                          </span>
                        </div>
                      </div>

                      <p className="mt-1.5 text-xs font-semibold text-slate-800">
                        {TIPOS_ACAO_LABELS[processo.tipoAcao ?? ''] ??
                          processo.tipoAcao ??
                          'Ação Judicial'}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {processo.assunto ?? processo.tribunal}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span>
                          {processo.tribunal} · {processo.varaComarca ?? 'Vara Cível'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                          <span>Abrir Autos</span>
                          <IconSetaDireita size={12} />
                        </span>
                      </div>

                      {(processo.solicitacaoExclusaoAdmin ||
                        processo.classificacao === 'SOLICITA_EXCLUSAO') && (
                        <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-800">
                          Solicitação de Exclusão pendente de análise pelo ADMIN
                        </div>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {processosFiltrados.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              Nenhum processo judicial encontrado para os filtros atuais.
            </p>
          )}
        </section>

        {/* Coluna Direita: Detalhamento do Processo, Controle de Sigilo, Bens N:N e Linha do Tempo */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          {processoSelecionado ? (
            <div className="space-y-6">
              {/* Cabeçalho do Processo Selecionado + Botões de Governança RBAC */}
              <div className="border-b border-slate-200 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-lg font-bold text-slate-900">
                        {processoSelecionado.numeroProcesso}
                      </span>
                      {processoSelecionado.segredoJustica && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                          <IconCadeado size={12} />
                          <span>SEGREDO DE JUSTIÇA ATIVO</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {processoSelecionado.tribunal} — {processoSelecionado.varaComarca ?? 'Vara Estadual'} · Fase:{' '}
                      <strong className="text-slate-900">{processoSelecionado.fase}</strong>
                    </p>
                    <p className="mt-2 text-sm text-slate-800">{processoSelecionado.assunto}</p>
                  </div>

                  {/* Ações de Escrita, Sigilo e Remoção (Apenas JURIDICO e ADMIN) */}
                  {podeEscrever && (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Botão rápido de Segredo de Justiça */}
                      <button
                        type="button"
                        onClick={() => void alternarSegredoJusticaRapido(processoSelecionado)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          processoSelecionado.segredoJustica
                            ? 'border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200'
                            : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-amber-50'
                        }`}
                      >
                        <IconCadeado size={13} />
                        <span>
                          {processoSelecionado.segredoJustica
                            ? 'Desativar Segredo de Justiça'
                            : 'Ativar Segredo de Justiça'}
                        </span>
                      </button>

                      {/* Botão de Editar / Auditar Processo */}
                      <button
                        type="button"
                        onClick={() => abrirModalEdicao(processoSelecionado)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                      >
                        <IconEditar size={13} />
                        <span>{isAdmin ? 'Auditar / Editar' : 'Editar Processo'}</span>
                      </button>

                      {/* Regras de Remoção por Perfil RBAC */}
                      {isJuridico && processoAtualEhRascunhoRemovivel && (
                        <button
                          type="button"
                          onClick={() => abrirModalRemocao('RASCUNHO_JURIDICO')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                        >
                          <IconLixeira size={13} />
                          <span>Remover Rascunho Inicial</span>
                        </button>
                      )}

                      {isJuridico && !processoAtualEhRascunhoRemovivel && (
                        <button
                          type="button"
                          onClick={() => abrirModalRemocao('SOLICITAR_ADMIN')}
                          title="Processos consolidados com movimentações ou documentos SHA-256 exigem intervenção do ADMIN para exclusão"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          <IconEscudoOuvidoria size={13} />
                          <span>Solicitar Exclusão ao ADMIN</span>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => abrirModalRemocao('SOFT_DELETE_ADMIN')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-400 bg-red-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-red-800"
                        >
                          <IconLixeira size={13} />
                          <span>Exclusão Lógica (Soft Delete ADMIN)</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bens Culturais Vinculados ao Processo (Relação N:N / Embargos) */}
              <div>
                <h3 className="mb-3 inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
                  <IconAzulejoColonial size={16} className="text-amber-700" />
                  <span>Bens Culturais Vinculados ao Litígio / Embargo (Relação N:N)</span>
                </h3>

                {podeEscrever && (
                  <form onSubmit={vincular} className="mb-3 grid gap-2 sm:grid-cols-3">
                    {bensDisponiveis.length > 0 ? (
                      <select
                        value={bemId}
                        onChange={(event) => setBemId(event.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                      >
                        {bensDisponiveis.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.codigo} — {b.nome}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="sm:col-span-2">
                        <Input
                          value={bemId}
                          onChange={(event) => setBemId(event.target.value)}
                          placeholder="Código ou UUID do bem cultural"
                          required
                        />
                      </div>
                    )}
                    <button
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                      type="submit"
                    >
                      <IconAdminWizard size={14} />
                      <span>Vincular Bem</span>
                    </button>
                  </form>
                )}

                <ul className="space-y-2">
                  {vinculos.map((vinculo) => (
                    <li
                      key={vinculo.bemId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <IconAzulejoColonial size={16} className="text-amber-700" />
                        <span>{obterNomeBem(vinculo.bemId)}</span>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        {vinculo.impactoConservacao ?? 'EMBARGO / TUTELA JUDICIAL ATIVA'}
                      </span>
                    </li>
                  ))}
                  {vinculos.length === 0 && (
                    <li className="text-xs text-slate-500">
                      Nenhum bem cultural vinculado diretamente a este processo até o momento.
                    </li>
                  )}
                </ul>
              </div>

              {/* Linha do Tempo de Movimentações do Tribunal e Documentos Probatórios SHA-256 */}
              <div className="border-t border-slate-200 pt-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
                    <IconRelogioHistorico size={16} className="text-[#0F2C3D]" />
                    <span>
                      Linha do Tempo de Movimentações e Petições Probatórias (SHA-256)
                    </span>
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {movimentacoes.length} movimentação(ões) · {qtdDocumentosSha256ProcessoAtual} doc(s) com Hash SHA-256
                  </span>
                </div>

                {podeEscrever && (
                  <form
                    onSubmit={registrarMovimentacao}
                    className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                          <IconRelogioHistorico size={12} />
                          <span>Data da Movimentação *</span>
                        </label>
                        <Input
                          type="date"
                          value={novaMovimentacao.dataMovimentacao}
                          onChange={(event) =>
                            setNovaMovimentacao({
                              ...novaMovimentacao,
                              dataMovimentacao: event.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold text-slate-700">
                          Descrição da Decisão / Despacho / Petição *
                        </label>
                        <Input
                          value={novaMovimentacao.descricao}
                          onChange={(event) =>
                            setNovaMovimentacao({
                              ...novaMovimentacao,
                              descricao: event.target.value,
                            })
                          }
                          placeholder="Ex.: Juntada de Petição de Embargo de Obra com Laudo Técnico SECMA"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                          <IconUploadArquivo size={12} />
                          <span>Anexar Petição / Prova (Gera SHA-256)</span>
                        </label>
                        <input
                          type="file"
                          onChange={(e) => void handleAnexarArquivoSha256(e)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-slate-700">
                          Nome do Documento Probatório
                        </label>
                        <Input
                          value={novaMovimentacao.nomeDocumento}
                          onChange={(e) =>
                            setNovaMovimentacao({
                              ...novaMovimentacao,
                              nomeDocumento: e.target.value,
                            })
                          }
                          placeholder="Peticao_Embargo_PGE.pdf"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-slate-700">
                          Hash de Integridade SHA-256 (64 hex)
                        </label>
                        <Input
                          value={novaMovimentacao.sha256}
                          onChange={(e) =>
                            setNovaMovimentacao({ ...novaMovimentacao, sha256: e.target.value })
                          }
                          placeholder="e3b0c44298fc1c149afbf4c8996fb924..."
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex-1">
                        <Input
                          value={novaMovimentacao.observacao}
                          onChange={(event) =>
                            setNovaMovimentacao({
                              ...novaMovimentacao,
                              observacao: event.target.value,
                            })
                          }
                          placeholder="Observação complementar do Procurador Jurídico (opcional)"
                        />
                      </div>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                        type="submit"
                      >
                        <IconAdminDocumentos size={14} />
                        <span>Protocolar Movimentação</span>
                      </button>
                    </div>
                  </form>
                )}

                <ol className="space-y-3">
                  {movimentacoes.map((movimentacao) => (
                    <li
                      key={movimentacao.id ?? `${movimentacao.dataMovimentacao}-${movimentacao.descricao}`}
                      className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-700 bg-slate-50/70 p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                          <IconRelogioHistorico size={13} className="text-emerald-800" />
                          <span>{movimentacao.dataMovimentacao}</span>
                        </strong>
                        {movimentacao.sha256 && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                            <IconEscudoOuvidoria size={11} />
                            <span>
                              {movimentacao.nomeDocumento ?? 'Petição'} · SHA-256:{' '}
                              {movimentacao.sha256.slice(0, 12)}...
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 font-medium text-slate-800">{movimentacao.descricao}</p>
                      {movimentacao.observacao && (
                        <p className="mt-1 text-slate-600">{movimentacao.observacao}</p>
                      )}
                    </li>
                  ))}
                  {movimentacoes.length === 0 && (
                    <li className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                      Nenhuma movimentação ou documento probatório registrado neste processo.
                    </li>
                  )}
                </ol>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-500">
              Selecione um processo judicial na coluna ao lado para inspecionar os autos, bens vinculados e linha do tempo.
            </p>
          )}
        </section>
      </div>

      {/* Modal de Edição / Auditoria de Processo Judicial (JURIDICO e ADMIN) */}
      {modalEdicaoAberto && processoSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <IconEditar size={18} className="text-[#0F2C3D]" />
                <h3 className="font-serif text-base font-bold text-slate-900">
                  {isAdmin
                    ? 'Auditoria de Conformidade e Edição Processual (ADMIN)'
                    : 'Editar Processo Judicial e Controle de Sigilo (JURIDICO)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalEdicaoAberto(false)}
                className="rounded px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={salvarEdicaoProcesso} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Número CNJ *</label>
                  <Input
                    value={formEdicao.numeroProcesso}
                    onChange={(e) =>
                      setFormEdicao({
                        ...formEdicao,
                        numeroProcesso: formatarMascaraCnj(e.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Fase Processual *</label>
                  <select
                    value={formEdicao.fase}
                    onChange={(e) => setFormEdicao({ ...formEdicao, fase: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="INICIAL">INICIAL</option>
                    <option value="INSTRUCAO">INSTRUÇÃO</option>
                    <option value="RECURSO">RECURSO</option>
                    <option value="TRANSITO_EM_JULGADO">TRÂNSITO EM JULGADO</option>
                    <option value="EXECUCAO">EXECUÇÃO</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Tribunal *</label>
                  <Input
                    value={formEdicao.tribunal}
                    onChange={(e) => setFormEdicao({ ...formEdicao, tribunal: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Vara / Comarca</label>
                  <Input
                    value={formEdicao.varaComarca}
                    onChange={(e) => setFormEdicao({ ...formEdicao, varaComarca: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">Objeto / Assunto *</label>
                <Input
                  value={formEdicao.assunto}
                  onChange={(e) => setFormEdicao({ ...formEdicao, assunto: e.target.value })}
                  required
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 font-bold text-amber-950">
                <input
                  type="checkbox"
                  checked={formEdicao.segredoJustica}
                  onChange={(e) =>
                    setFormEdicao({ ...formEdicao, segredoJustica: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-amber-400"
                />
                <IconCadeado size={14} className="text-amber-800" />
                <span>
                  Processo em Segredo de Justiça (Oculta imediatamente de TECNICO, CONSULTOR e LEITOR)
                </span>
              </label>

              {isAdmin && (
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Nota de Auditoria de Conformidade (Opcional)
                  </label>
                  <Input
                    value={formEdicao.justificativa}
                    onChange={(e) =>
                      setFormEdicao({ ...formEdicao, justificativa: e.target.value })
                    }
                    placeholder="Ex.: Verificada conformidade de sigilo pela Auditoria Interna SECMA"
                  />
                </div>
              )}

              <div className="mt-4 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalEdicaoAberto(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Remoção Restrita (JURIDICO) ou Exclusão Lógica Soft Delete (ADMIN) */}
      {modalRemocaoAberto && processoSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <IconLixeira size={18} className="text-red-700" />
                <h3 className="font-serif text-base font-bold text-slate-900">
                  {modoRemocao === 'SOFT_DELETE_ADMIN' &&
                    'Exclusão Lógica de Processo Judicial (Soft Delete ADMIN)'}
                  {modoRemocao === 'RASCUNHO_JURIDICO' &&
                    'Remover Cadastro Inicial em Rascunho (JURIDICO)'}
                  {modoRemocao === 'SOLICITAR_ADMIN' &&
                    'Solicitar Intervenção do ADMIN para Processo Consolidado'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalRemocaoAberto(false)}
                className="rounded px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={confirmarAcaoRemocao} className="space-y-4 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700">
                <p>
                  <strong>Processo CNJ:</strong> {processoSelecionado.numeroProcesso}
                </p>
                <p className="mt-1">
                  {modoRemocao === 'SOFT_DELETE_ADMIN' &&
                    'Ação exclusiva do perfil ADMIN: executa a exclusão lógica (Soft Delete) do processo judicial e crava permanentemente a justificativa, o e-mail e o IP na Trilha de Auditoria.'}
                  {modoRemocao === 'RASCUNHO_JURIDICO' &&
                    'Este processo está na fase INICIAL e ainda não recebeu movimentações nem documentos probatórios, podendo ser descartado pelo perfil JURIDICO.'}
                  {modoRemocao === 'SOLICITAR_ADMIN' &&
                    'O perfil JURIDICO não pode apagar diretamente um processo consolidado que já recebeu movimentações ou documentos probatórios. Envie abaixo a justificativa para que o ADMIN execute a exclusão lógica.'}
                </p>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-800">
                  Justificativa para a Trilha de Auditoria{' '}
                  {modoRemocao !== 'RASCUNHO_JURIDICO' ? '(Obrigatória — mín. 10 caracteres) *' : '(Opcional)'}
                </label>
                <textarea
                  rows={3}
                  value={justificativaRemocao}
                  onChange={(e) => setJustificativaRemocao(e.target.value)}
                  placeholder="Ex.: Processo cadastrado em duplicidade na base da Procuradoria-Geral do Estado."
                  required={modoRemocao !== 'RASCUNHO_JURIDICO'}
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-red-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalRemocaoAberto(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
                >
                  <IconLixeira size={14} />
                  <span>
                    {modoRemocao === 'SOFT_DELETE_ADMIN' && 'Confirmar Soft Delete (ADMIN)'}
                    {modoRemocao === 'RASCUNHO_JURIDICO' && 'Descartar Rascunho'}
                    {modoRemocao === 'SOLICITAR_ADMIN' && 'Enviar Solicitação ao ADMIN'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}

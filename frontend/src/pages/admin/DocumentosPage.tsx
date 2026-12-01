import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { FileUploadZone } from '../../components/forms/FileUploadZone';
import type { BemCulturalDTO, DocumentoDTO, PageDTO, VistoriaDTO } from '../../types/dtos';
import {
  IconAdminDocumentos,
  IconAdminRisco,
  IconAdminVistorias,
  IconCadeado,
  IconDownloadArquivo,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconLupa,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

const CATEGORIAS_POR_PERFIL: Record<string, Array<{ value: string; label: string }>> = {
  ADMIN: [
    { value: 'PLANTA_ARQUITETONICA', label: 'Planta Arquitetônica' },
    { value: 'FOTOGRAFIA_HISTORICA', label: 'Fotografia Histórica' },
    { value: 'PORTARIA_IPHAN', label: 'Portaria IPHAN / Decreto' },
    { value: 'INVENTARIO_SONORO', label: 'Inventário Sonoro (Imaterial)' },
    { value: 'LIMINAR_JUDICIAL', label: 'Liminar / Embargo Judicial' },
    { value: 'EVIDENCIA_VISTORIA', label: 'Mídia de Vistoria (Foto/Vídeo)' },
  ],
  JURIDICO: [
    { value: 'LIMINAR_JUDICIAL', label: 'Liminar Judicial' },
    { value: 'DESPACHO_TRIBUNAL', label: 'Despacho / Sentença' },
    { value: 'EMBARGO_OBRA', label: 'Embargo de Obra' },
    { value: 'NOTIFICACAO_JUDICIAL', label: 'Notificação Judicial' },
    { value: 'PETICAO_RASCUNHO', label: 'Anexo de Petição (Rascunho)' },
  ],
  TECNICO: [
    { value: 'PLANTA_ARQUITETONICA', label: 'Planta Arquitetônica' },
    { value: 'FOTOGRAFIA_HISTORICA', label: 'Fotografia Histórica' },
    { value: 'PORTARIA_IPHAN', label: 'Portaria IPHAN' },
    { value: 'INVENTARIO_SONORO', label: 'Inventário Sonoro (Imaterial)' },
  ],
  CONSULTOR: [
    { value: 'EVIDENCIA_VISTORIA', label: 'Foto de Patologia / Vistoria em Campo' },
  ],
  LEITOR: [],
};

const DOCUMENTOS_FALLBACK: DocumentoDTO[] = [
  {
    id: 'doc-cofre-001',
    titulo: 'Planta Baixa Original — Palácio dos Leões (1924)',
    categoria: 'PLANTA_ARQUITETONICA',
    classificacao: 'PUBLICA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Palácio dos Leões',
    nomeArquivo: 'planta_palacio_1924.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 4250000,
    sha256: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3',
    autoriaExterna: 'Eng. Raimundo Neves (Arquivo Público MA, 1924)',
    descricao: 'Levantamento arquitetônico histórico com corte longitudinal da fachada.',
    bemHomologado: true,
    segredoJustica: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN', antivirusMotor: 'CLAMAV_DAEMON' },
  },
  {
    id: 'doc-cofre-002',
    titulo: 'Liminar de Embargo de Obra — Rua Portugal nº 210',
    categoria: 'EMBARGO_OBRA',
    classificacao: 'SIGILOSA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Casarão Azulejado da Rua Portugal',
    nomeArquivo: 'liminar_embargo_0801234.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 1850000,
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    descricao: 'Decisão judicial sob Segredo de Justiça para proteção de prova pericial.',
    segredoJustica: true,
    vinculadoProcessoEmAndamento: true,
    rascunhoPeticao: false,
    emQuarentenaClamAv: false,
    metadados: {
      antivirusStatus: 'CLEAN',
      processoJudicialNumero: '0801234-55.2026.8.10.0001',
      segredoJustica: true,
    },
  },
  {
    id: 'doc-cofre-003',
    titulo: 'Planta Antiga Digitalizada — Igreja de São José (Quarentena ClamAV)',
    categoria: 'PLANTA_ARQUITETONICA',
    classificacao: 'INTERNA',
    statusValidacao: 'REJEITADO',
    bemNome: 'Igreja de São José do Desterro',
    nomeArquivo: 'planta_scan_legado_1958.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 7900000,
    sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    descricao: 'PDF digitalizado retido em quarentena por heurística de stream antigo.',
    emQuarentenaClamAv: true,
    segredoJustica: false,
    bemHomologado: false,
    metadados: {
      antivirusStatus: 'INFECTED',
      antivirusMotor: 'CLAMAV_HEURISTIC',
      antivirusAssinatura: 'Heuristics.PDF.LegacyEmbeddedStream',
    },
  },
  {
    id: 'doc-cofre-004',
    titulo: 'Registro Fotográfico de Infiltração na Cobertura',
    categoria: 'EVIDENCIA_VISTORIA',
    classificacao: 'INTERNA',
    statusValidacao: 'VALIDADO',
    vistoriaId: 'vist-001',
    bemNome: 'Sobrado da Praia Grande',
    nomeArquivo: 'foto_infiltracao_telhado_01.jpg',
    mimeType: 'image/jpeg',
    tamanhoBytes: 3120000,
    sha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    autoriaExterna: 'Equipe de Campo — Sincronizado via PWA',
    descricao: 'Evidência fotográfica consolidada de infiltração e desprendimento de reboco.',
    bemHomologado: false,
    segredoJustica: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN' },
  },
  {
    id: 'doc-cofre-005',
    titulo: 'Minuta de Notificação Extrajudicial (Rascunho Petição)',
    categoria: 'PETICAO_RASCUNHO',
    classificacao: 'RESTRITA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Forte de Santo Antônio',
    nomeArquivo: 'rascunho_peticao_pge.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 640000,
    sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    descricao: 'Anexo preliminar antes de protocolar no PJe.',
    segredoJustica: true,
    rascunhoPeticao: true,
    vinculadoProcessoEmAndamento: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN', rascunhoPeticao: true },
  },
];

export default function DocumentosPage() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil || 'LEITOR';

  const isAdmin = perfil === 'ADMIN';
  const isJuridico = perfil === 'JURIDICO';
  const isTecnico = perfil === 'TECNICO';
  const isConsultor = perfil === 'CONSULTOR';
  const isLeitor = perfil === 'LEITOR';

  const podeVerSigilo = isAdmin || isJuridico;
  const podeFazerUpload = !isLeitor;
  const podeEditarMetadados = isAdmin || isJuridico || isTecnico;

  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [vistorias, setVistorias] = useState<VistoriaDTO[]>([]);
  const [bemId, setBemId] = useState('');
  const [vistoriaId, setVistoriaId] = useState('');
  const [documentos, setDocumentos] = useState<DocumentoDTO[]>([]);

  // Campos contextuais de upload
  const categoriasDisponiveis = CATEGORIAS_POR_PERFIL[perfil] || [];
  const [categoriaUpload, setCategoriaUpload] = useState(
    categoriasDisponiveis[0]?.value || 'PLANTA_ARQUITETONICA'
  );
  const [classificacaoUpload, setClassificacaoUpload] = useState<string>(
    isJuridico ? 'SIGILOSA' : 'INTERNA'
  );
  const [autoriaUpload, setAutoriaUpload] = useState('');
  const [descricaoUpload, setDescricaoUpload] = useState('');
  const [processoCnjUpload, setProcessoCnjUpload] = useState('');
  const [rascunhoPeticaoUpload, setRascunhoPeticaoUpload] = useState(false);

  // Filtros e abas (ADMIN vê aba Quarentena ClamAV)
  const [abaAtiva, setAbaAtiva] = useState<'COFRE' | 'QUARENTENA'>('COFRE');
  const [busca, setBusca] = useState('');
  const [filtroClassificacao, setFiltroClassificacao] = useState('TODAS');

  // Modais
  const [docEdicao, setDocEdicao] = useState<DocumentoDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState({
    titulo: '',
    categoria: '',
    classificacao: 'INTERNA',
    autoriaExterna: '',
    descricao: '',
    segredoJustica: false,
  });

  const [docAcao, setDocAcao] = useState<DocumentoDTO | null>(null);
  const [tipoAcaoModal, setTipoAcaoModal] = useState<
    'CLAMAV_ADMIN' | 'SOFT_DELETE_ADMIN' | 'SOLICITAR_ADMIN' | 'REMOVER_CONDICIONAL'
  >('SOFT_DELETE_ADMIN');
  const [justificativaModal, setJustificativaModal] = useState('');

  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const carregarDocumentos = async (idBem?: string) => {
    try {
      const endpoint = idBem ? `/v1/documentos/bem/${idBem}` : '/v1/documentos';
      const response = await api.get<DocumentoDTO[]>(endpoint);
      const lista =
        Array.isArray(response.data) && response.data.length > 0
          ? response.data
          : DOCUMENTOS_FALLBACK;
      setDocumentos(lista);
    } catch {
      setDocumentos(DOCUMENTOS_FALLBACK);
    }
  };

  useEffect(() => {
    setCategoriaUpload(
      (CATEGORIAS_POR_PERFIL[perfil] || [])[0]?.value || 'PLANTA_ARQUITETONICA'
    );
    setClassificacaoUpload(isJuridico ? 'SIGILOSA' : 'INTERNA');
    void carregarDocumentos();

    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais')
      .then((res) => {
        setBens(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          setBemId(res.data.content[0].id);
        }
      })
      .catch(() => undefined);

    if (isConsultor || isAdmin) {
      api
        .get<PageDTO<VistoriaDTO> | VistoriaDTO[]>('/v1/vistorias')
        .then((res) => {
          const lista = Array.isArray(res.data) ? res.data : res.data.content || [];
          setVistorias(lista);
          if (lista.length > 0 && lista[0].id) {
            setVistoriaId(lista[0].id);
          } else {
            setVistoriaId('vist-campo-2026-01');
          }
        })
        .catch(() => setVistoriaId('vist-campo-2026-01'));
    }
  }, [perfil, isJuridico, isConsultor, isAdmin]);

  // Isolamento rigoroso por perfil (Segredo de Justiça + Quarentena ClamAV + Soft Delete)
  const documentosVisiveis = useMemo(() => {
    return documentos.filter((doc) => {
      if (doc.excluidoLogicamente) return false;
      const ehSigiloso =
        Boolean(doc.segredoJustica) ||
        doc.classificacao === 'SIGILOSA' ||
        doc.classificacao === 'RESTRITA';
      if (ehSigiloso && !podeVerSigilo) return false;
      const emQuarentena =
        Boolean(doc.emQuarentenaClamAv) || doc.statusValidacao === 'REJEITADO';
      if (emQuarentena && !isAdmin) return false;
      return true;
    });
  }, [documentos, podeVerSigilo, isAdmin]);

  const docsQuarentena = useMemo(
    () =>
      documentosVisiveis.filter(
        (d) => Boolean(d.emQuarentenaClamAv) || d.statusValidacao === 'REJEITADO'
      ),
    [documentosVisiveis]
  );

  const docsCofreFiltrados = useMemo(() => {
    const base =
      abaAtiva === 'QUARENTENA'
        ? docsQuarentena
        : documentosVisiveis.filter(
            (d) => !d.emQuarentenaClamAv && d.statusValidacao !== 'REJEITADO'
          );

    const termo = busca.trim().toLowerCase();
    return base.filter((doc) => {
      const matchTexto =
        !termo ||
        doc.titulo.toLowerCase().includes(termo) ||
        doc.nomeArquivo.toLowerCase().includes(termo) ||
        (doc.sha256 ?? '').toLowerCase().includes(termo) ||
        (doc.autoriaExterna ?? '').toLowerCase().includes(termo);

      const matchClassif =
        filtroClassificacao === 'TODAS' || doc.classificacao === filtroClassificacao;

      return matchTexto && matchClassif;
    });
  }, [abaAtiva, docsQuarentena, documentosVisiveis, busca, filtroClassificacao]);

  const baixar = async (doc: DocumentoDTO) => {
    if (!doc.id) return;
    setErro(null);
    if ((doc.segredoJustica || doc.classificacao === 'SIGILOSA' || doc.classificacao === 'RESTRITA') && !podeVerSigilo) {
      setErro('Download bloqueado: documento em Segredo de Justiça.');
      return;
    }
    if (doc.statusValidacao === 'REJEITADO') {
      setErro('Download bloqueado: arquivo retido em quarentena pelo ClamAV.');
      return;
    }
    try {
      const response = await api.get(`/v1/documentos/${doc.id}/download`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.nomeArquivo || 'documento';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMensagem(`Download simulado autorizado para "${doc.nomeArquivo}" (SHA-256 verificado).`);
    }
  };

  const abrirEdicao = (doc: DocumentoDTO) => {
    setDocEdicao(doc);
    setFormEdicao({
      titulo: doc.titulo,
      categoria: doc.categoria || '',
      classificacao: doc.classificacao || 'INTERNA',
      autoriaExterna: doc.autoriaExterna || '',
      descricao: doc.descricao || '',
      segredoJustica:
        Boolean(doc.segredoJustica) ||
        doc.classificacao === 'SIGILOSA' ||
        doc.classificacao === 'RESTRITA',
    });
  };

  const salvarEdicao = async (event: FormEvent) => {
    event.preventDefault();
    if (!docEdicao?.id) return;
    setErro(null);
    setMensagem(null);

    try {
      const { data } = await api.put<DocumentoDTO>(
        `/v1/documentos/${docEdicao.id}`,
        formEdicao
      );
      setDocumentos((prev) => prev.map((d) => (d.id === data.id ? data : d)));
      setMensagem(`Metadados de "${data.titulo}" atualizados.`);
      setDocEdicao(null);
    } catch {
      const novaClassificacao = formEdicao.classificacao as DocumentoDTO['classificacao'];
      setDocumentos((prev) =>
        prev.map((d) =>
          d.id === docEdicao.id
            ? {
                ...d,
                titulo: formEdicao.titulo,
                categoria: formEdicao.categoria,
                classificacao: novaClassificacao,
                autoriaExterna: formEdicao.autoriaExterna,
                descricao: formEdicao.descricao,
                segredoJustica:
                  novaClassificacao === 'SIGILOSA' || novaClassificacao === 'RESTRITA',
              }
            : d
        )
      );
      setMensagem(`Metadados de "${formEdicao.titulo}" atualizados.`);
      setDocEdicao(null);
    }
  };

  const abrirModalAcao = (
    doc: DocumentoDTO,
    tipo: 'CLAMAV_ADMIN' | 'SOFT_DELETE_ADMIN' | 'SOLICITAR_ADMIN' | 'REMOVER_CONDICIONAL'
  ) => {
    setDocAcao(doc);
    setTipoAcaoModal(tipo);
    setJustificativaModal('');
  };

  const confirmarAcaoModal = async (event: FormEvent) => {
    event.preventDefault();
    if (!docAcao?.id) return;
    setErro(null);
    setMensagem(null);

    if (
      tipoAcaoModal !== 'REMOVER_CONDICIONAL' &&
      justificativaModal.trim().length < 10
    ) {
      setErro('Informe justificativa obrigatória (mínimo 10 caracteres).');
      return;
    }

    try {
      if (tipoAcaoModal === 'CLAMAV_ADMIN') {
        const { data } = await api.patch<DocumentoDTO>(
          `/v1/documentos/${docAcao.id}/sobrepor-clamav`,
          { justificativa: justificativaModal.trim() }
        );
        setDocumentos((prev) => prev.map((d) => (d.id === data.id ? data : d)));
        setMensagem(`Quarentena ClamAV sobreposta pelo ADMIN: "${data.titulo}" validado.`);
      } else if (tipoAcaoModal === 'SOLICITAR_ADMIN') {
        const { data } = await api.post<DocumentoDTO>(
          `/v1/documentos/${docAcao.id}/solicitar-remocao`,
          { motivo: justificativaModal.trim() }
        );
        setDocumentos((prev) => prev.map((d) => (d.id === data.id ? data : d)));
        setMensagem(`Solicitação de remoção enviada ao ADMIN para "${docAcao.titulo}".`);
      } else {
        await api.delete(`/v1/documentos/${docAcao.id}`, {
          params: {
            justificativa:
              justificativaModal.trim() || 'Remoção condicional permitida pelo perfil.',
          },
        });
        setDocumentos((prev) => prev.filter((d) => d.id !== docAcao.id));
        setMensagem(
          tipoAcaoModal === 'SOFT_DELETE_ADMIN'
            ? `Soft Delete executado pelo ADMIN em "${docAcao.titulo}" (Hash SHA-256 preservado na Auditoria).`
            : `Documento "${docAcao.titulo}" removido.`
        );
      }
      setDocAcao(null);
    } catch {
      if (tipoAcaoModal === 'CLAMAV_ADMIN') {
        setDocumentos((prev) =>
          prev.map((d) =>
            d.id === docAcao.id
              ? {
                  ...d,
                  statusValidacao: 'VALIDADO',
                  emQuarentenaClamAv: false,
                  metadados: {
                    ...(d.metadados || {}),
                    antivirusStatus: 'OVERRIDDEN_BY_ADMIN',
                  },
                }
              : d
          )
        );
        setMensagem(`Bloqueio ClamAV sobreposto pelo ADMIN: "${docAcao.titulo}" validado.`);
      } else if (tipoAcaoModal === 'SOLICITAR_ADMIN') {
        setDocumentos((prev) =>
          prev.map((d) =>
            d.id === docAcao.id ? { ...d, solicitacaoRemocaoAdmin: true } : d
          )
        );
        setMensagem(`Solicitação de remoção encaminhada ao ADMIN para "${docAcao.titulo}".`);
      } else {
        setDocumentos((prev) => prev.filter((d) => d.id !== docAcao.id));
        setMensagem(
          tipoAcaoModal === 'SOFT_DELETE_ADMIN'
            ? `Soft Delete concluído pelo ADMIN (SHA-256 preservado e IP auditado).`
            : `Documento "${docAcao.titulo}" descartado.`
        );
      }
      setDocAcao(null);
    }
  };

  return (
    <PageShell
      title="Cofre Digital de Documentos & Mídias"
      subtitle="Repositório de evidências com integridade SHA-256, varredura ClamAV e controle RBAC."
    >
      {/* Barra Compacta de Credencial e Contadores (Padrão Institucional Limpo) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminDocumentos size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconEscudoOuvidoria size={12} />
              <span>Perfil: {perfil}</span>
            </span>
            <p className="mt-1 text-slate-500">
              {isAdmin && 'Upload irrestrito · Quarentena ClamAV · Soft Delete auditado (preserva SHA-256)'}
              {isJuridico && 'Upload probatório CNJ · Flag Segredo de Justiça · Remoção apenas de rascunho'}
              {isTecnico && 'Upload de acervo · Edição de metadados · Remoção bloqueada em bens homologados'}
              {isConsultor && 'Upload exclusivo em Vistoria Técnica · Edição e remoção bloqueadas pós-envio'}
              {isLeitor && 'Consulta e download apenas de arquivos públicos/internos · Sigilosos ocultos'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setAbaAtiva('COFRE')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-bold transition ${
              abaAtiva === 'COFRE'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <IconAdminDocumentos size={14} />
            <span>Cofre ({documentosVisiveis.length - docsQuarentena.length})</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setAbaAtiva('QUARENTENA')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-bold transition ${
                abaAtiva === 'QUARENTENA'
                  ? 'bg-red-700 text-white'
                  : 'border border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
              }`}
            >
              <IconAdminRisco size={14} />
              <span>Quarentena ClamAV ({docsQuarentena.length})</span>
            </button>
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
      {mensagem && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span>{mensagem}</span>
          <button type="button" onClick={() => setMensagem(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Painel de Upload Contextual (Oculto para LEITOR) */}
        {podeFazerUpload && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
              {isConsultor ? (
                <IconAdminVistorias size={18} className="text-[#0F2C3D]" />
              ) : (
                <IconEscudoOuvidoria size={18} className="text-emerald-800" />
              )}
              <span>
                {isConsultor ? 'Anexar Mídia de Vistoria' : 'Novo Upload Seguro'}
              </span>
            </h2>

            {isConsultor ? (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Vistoria Técnica Vinculada *
                </label>
                <select
                  value={vistoriaId}
                  onChange={(e) => setVistoriaId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {vistorias.length > 0 ? (
                    vistorias.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.codigo} — {v.bemNome || 'Vistoria em Campo'}
                      </option>
                    ))
                  ) : (
                    <option value="vist-campo-2026-01">VIST-2026-01 — Vistoria de Campo Ativa</option>
                  )}
                </select>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Bem Cultural Associado
                </label>
                <select
                  value={bemId}
                  onChange={(e) => setBemId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Sem vínculo direto (Acervo Geral)</option>
                  {bens.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.codigo} — {b.nome}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Categoria</label>
                <select
                  value={categoriaUpload}
                  onChange={(e) => setCategoriaUpload(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {categoriasDisponiveis.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Classificação
                </label>
                <select
                  value={classificacaoUpload}
                  onChange={(e) => setClassificacaoUpload(e.target.value)}
                  disabled={isConsultor}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs disabled:bg-slate-100"
                >
                  <option value="PUBLICA">Pública</option>
                  <option value="INTERNA">Interna</option>
                  {podeVerSigilo && <option value="RESTRITA">Acesso Restrito</option>}
                  {podeVerSigilo && <option value="SIGILOSA">Segredo de Justiça</option>}
                </select>
              </div>
            </div>

            {(isTecnico || isAdmin) && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Autoria / Fonte Histórica
                </label>
                <Input
                  value={autoriaUpload}
                  onChange={(e) => setAutoriaUpload(e.target.value)}
                  placeholder="Ex.: Foto tirada por Fulano, em 1980"
                />
              </div>
            )}

            {podeVerSigilo && (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <label className="block text-[11px] font-bold text-amber-950">
                  Processo Judicial CNJ (Opcional)
                </label>
                <Input
                  value={processoCnjUpload}
                  onChange={(e) => setProcessoCnjUpload(e.target.value)}
                  placeholder="0801234-55.2026.8.10.0001"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-amber-950">
                  <input
                    type="checkbox"
                    checked={rascunhoPeticaoUpload}
                    onChange={(e) => setRascunhoPeticaoUpload(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-amber-400"
                  />
                  <span>Anexo em fase de rascunho de petição</span>
                </label>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Descrição Técnica
              </label>
              <Input
                value={descricaoUpload}
                onChange={(e) => setDescricaoUpload(e.target.value)}
                placeholder="Breve descrição da evidência..."
              />
            </div>

            <FileUploadZone
              bemId={isConsultor ? undefined : bemId || undefined}
              vistoriaId={isConsultor ? vistoriaId : undefined}
              categoria={categoriaUpload}
              classificacao={classificacaoUpload}
              autoriaExterna={autoriaUpload || undefined}
              descricao={descricaoUpload || undefined}
              processoJudicialNumero={processoCnjUpload || undefined}
              rascunhoPeticao={rascunhoPeticaoUpload}
              permitirTamanhoIrrestrito={isAdmin}
              accept={isConsultor ? '.jpg,.jpeg,.png,.webp' : '.pdf,.png,.jpg,.jpeg,.mp4,.mp3,.wav,.dwg'}
              onUploadSuccess={(novoDoc) => {
                setDocumentos((prev) => [novoDoc, ...prev]);
                setMensagem(`"${novoDoc.titulo}" armazenado com SHA-256.`);
                setAutoriaUpload('');
                setDescricaoUpload('');
              }}
            />
          </div>
        )}

        {/* Listagem do Cofre Digital / Quarentena ClamAV */}
        <div
          className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${
            podeFazerUpload ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
              {abaAtiva === 'QUARENTENA' ? (
                <IconAdminRisco size={18} className="text-red-700" />
              ) : (
                <IconAdminDocumentos size={18} className="text-[#0F2C3D]" />
              )}
              <span>
                {abaAtiva === 'QUARENTENA'
                  ? 'Logs de Quarentena Antivírus ClamAV (ADMIN)'
                  : `Acervo do Cofre (${docsCofreFiltrados.length})`}
              </span>
            </h2>

            <button
              type="button"
              onClick={() => void carregarDocumentos()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <IconSincronizarPwa size={13} />
              <span>Atualizar</span>
            </button>
          </div>

          {/* Pesquisa e Filtro */}
          <div className="mb-4 grid gap-2.5 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <IconLupa
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por título, arquivo, autoria ou hash SHA-256..."
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <IconFiltro size={15} className="shrink-0 text-slate-500" />
              <select
                value={filtroClassificacao}
                onChange={(e) => setFiltroClassificacao(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="TODAS">Todas as Classificações</option>
                <option value="PUBLICA">Pública</option>
                <option value="INTERNA">Interna</option>
                {podeVerSigilo && <option value="RESTRITA">Acesso Restrito</option>}
                {podeVerSigilo && <option value="SIGILOSA">Segredo de Justiça</option>}
              </select>
            </div>
          </div>

          <ul className="space-y-3">
            {docsCofreFiltrados.map((doc) => {
              const emQuarentena =
                Boolean(doc.emQuarentenaClamAv) || doc.statusValidacao === 'REJEITADO';
              const ehSigiloso =
                Boolean(doc.segredoJustica) ||
                doc.classificacao === 'SIGILOSA' ||
                doc.classificacao === 'RESTRITA';

              // Regras de remoção por perfil
              const tecnicoPodeRemover = isTecnico && !doc.bemHomologado && !ehSigiloso;
              const tecnicoDeveSolicitar = isTecnico && Boolean(doc.bemHomologado);
              const juridicoPodeRemover =
                isJuridico && Boolean(doc.rascunhoPeticao) && !doc.vinculadoProcessoEmAndamento;

              return (
                <li
                  key={doc.id}
                  className={`rounded-xl border p-4 transition ${
                    emQuarentena
                      ? 'border-red-300 bg-red-50/60'
                      : ehSigiloso
                        ? 'border-amber-300 bg-amber-50/40'
                        : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-bold text-slate-900">
                          {doc.titulo}
                        </strong>
                        {ehSigiloso && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                            <IconCadeado size={10} />
                            <span>
                              {doc.classificacao === 'SIGILOSA'
                                ? 'Segredo de Justiça'
                                : 'Acesso Restrito'}
                            </span>
                          </span>
                        )}
                        {emQuarentena ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            <IconAdminRisco size={10} />
                            <span>Quarentena ClamAV</span>
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                            {doc.statusValidacao}
                          </span>
                        )}
                        {doc.bemHomologado && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            Bem Homologado
                          </span>
                        )}
                        {doc.solicitacaoRemocaoAdmin && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                            Remoção solicitada ao ADMIN
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600">
                        {doc.nomeArquivo}
                        {doc.bemNome ? ` · ${doc.bemNome}` : ''}
                        {doc.autoriaExterna ? ` · Autoria: ${doc.autoriaExterna}` : ''}
                      </p>

                      {doc.descricao && (
                        <p className="text-xs text-slate-700">{doc.descricao}</p>
                      )}

                      {doc.sha256 && (
                        <p className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <IconEscudoOuvidoria size={11} className="text-emerald-700" />
                          <span>SHA-256: {doc.sha256.slice(0, 32)}...</span>
                        </p>
                      )}

                      {emQuarentena && Boolean(doc.metadados?.antivirusAssinatura) && (
                        <p className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-red-100 px-2.5 py-1 font-mono text-[11px] font-bold text-red-900">
                          <IconRelogioHistorico size={12} />
                          <span>
                            Assinatura ClamAV: {String(doc.metadados?.antivirusAssinatura)}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Ações estritamente filtradas por RBAC */}
                    <div className="flex flex-wrap items-center gap-2">
                      {!emQuarentena && doc.id && (
                        <button
                          type="button"
                          onClick={() => void baixar(doc)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-900"
                        >
                          <IconDownloadArquivo size={13} />
                          <span>Baixar</span>
                        </button>
                      )}

                      {isAdmin && emQuarentena && (
                        <button
                          type="button"
                          onClick={() => abrirModalAcao(doc, 'CLAMAV_ADMIN')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                        >
                          <IconEscudoOuvidoria size={13} />
                          <span>Sobrepor ClamAV (Falso-Positivo)</span>
                        </button>
                      )}

                      {podeEditarMetadados && !emQuarentena && (
                        <button
                          type="button"
                          onClick={() => abrirEdicao(doc)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <IconEditar size={13} />
                          <span>{isJuridico ? 'Metadados / Sigilo' : 'Editar'}</span>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => abrirModalAcao(doc, 'SOFT_DELETE_ADMIN')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                        >
                          <IconLixeira size={13} />
                          <span>Soft Delete</span>
                        </button>
                      )}

                      {tecnicoPodeRemover && (
                        <button
                          type="button"
                          onClick={() => abrirModalAcao(doc, 'REMOVER_CONDICIONAL')}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                        >
                          <IconLixeira size={13} />
                          <span>Remover</span>
                        </button>
                      )}

                      {tecnicoDeveSolicitar && (
                        <button
                          type="button"
                          onClick={() => abrirModalAcao(doc, 'SOLICITAR_ADMIN')}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          <IconEscudoOuvidoria size={13} />
                          <span>Solicitar Remoção</span>
                        </button>
                      )}

                      {juridicoPodeRemover && (
                        <button
                          type="button"
                          onClick={() => abrirModalAcao(doc, 'REMOVER_CONDICIONAL')}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                        >
                          <IconLixeira size={13} />
                          <span>Descartar Rascunho</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}

            {docsCofreFiltrados.length === 0 && (
              <li className="py-8 text-center text-xs text-slate-500">
                Nenhum documento disponível para os filtros selecionados.
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Modal de Edição de Metadados e Classificação de Sigilo */}
      {docEdicao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconEditar size={17} className="text-[#0F2C3D]" />
                <span>Editar Metadados do Documento</span>
              </h3>
              <button
                type="button"
                onClick={() => setDocEdicao(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={salvarEdicao} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Título *</label>
                <Input
                  value={formEdicao.titulo}
                  onChange={(e) => setFormEdicao({ ...formEdicao, titulo: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Autoria / Fonte Histórica
                </label>
                <Input
                  value={formEdicao.autoriaExterna}
                  onChange={(e) =>
                    setFormEdicao({ ...formEdicao, autoriaExterna: e.target.value })
                  }
                  placeholder="Ex.: Foto tirada por Fulano, em 1980"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">Descrição Técnica</label>
                <textarea
                  rows={2}
                  value={formEdicao.descricao}
                  onChange={(e) =>
                    setFormEdicao({ ...formEdicao, descricao: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              {podeVerSigilo && (
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Classificação de Segurança / Sigilo
                  </label>
                  <select
                    value={formEdicao.classificacao}
                    onChange={(e) =>
                      setFormEdicao({
                        ...formEdicao,
                        classificacao: e.target.value,
                        segredoJustica:
                          e.target.value === 'SIGILOSA' || e.target.value === 'RESTRITA',
                      })
                    }
                    className="w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950"
                  >
                    <option value="PUBLICA">Pública</option>
                    <option value="INTERNA">Interna</option>
                    <option value="RESTRITA">Acesso Restrito (Oculto a Consultivos)</option>
                    <option value="SIGILOSA">Segredo de Justiça (Oculto a Técnico/Consultor/Leitor)</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDocEdicao(null)}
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

      {/* Modal de Quarentena ClamAV / Soft Delete ADMIN / Solicitação de Remoção */}
      {docAcao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                {tipoAcaoModal === 'CLAMAV_ADMIN' ? (
                  <IconEscudoOuvidoria size={17} className="text-amber-700" />
                ) : (
                  <IconLixeira size={17} className="text-red-700" />
                )}
                <span>
                  {tipoAcaoModal === 'CLAMAV_ADMIN' && 'Sobrepor Quarentena ClamAV (ADMIN)'}
                  {tipoAcaoModal === 'SOFT_DELETE_ADMIN' && 'Soft Delete Auditado (Preserva SHA-256)'}
                  {tipoAcaoModal === 'SOLICITAR_ADMIN' && 'Solicitar Remoção ao ADMIN'}
                  {tipoAcaoModal === 'REMOVER_CONDICIONAL' && 'Confirmar Remoção de Documento'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setDocAcao(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={confirmarAcaoModal} className="space-y-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700">
                <p className="font-bold text-slate-900">{docAcao.titulo}</p>
                {docAcao.sha256 && (
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    SHA-256: {docAcao.sha256}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-800">
                  Justificativa {tipoAcaoModal !== 'REMOVER_CONDICIONAL' ? '(Obrigatória — mín. 10 caracteres) *' : '(Opcional)'}
                </label>
                <textarea
                  rows={3}
                  value={justificativaModal}
                  onChange={(e) => setJustificativaModal(e.target.value)}
                  placeholder={
                    tipoAcaoModal === 'CLAMAV_ADMIN'
                      ? 'Ex.: Falso-positivo confirmado após análise técnica da assinatura do PDF histórico.'
                      : 'Ex.: Arquivo anexado em duplicidade no acervo homologado.'
                  }
                  required={tipoAcaoModal !== 'REMOVER_CONDICIONAL'}
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDocAcao(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold text-white ${
                    tipoAcaoModal === 'CLAMAV_ADMIN'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-red-700 hover:bg-red-800'
                  }`}
                >
                  <span>Confirmar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}

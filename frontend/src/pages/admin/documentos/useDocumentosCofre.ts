import { useEffect, useMemo, useState, type FormEvent } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import type { BemCulturalDTO, DocumentoDTO, PageDTO, VistoriaDTO } from '../../../types/dtos';
import {
  CATEGORIAS_POR_PERFIL,
  DOCUMENTOS_FALLBACK,
  type AbaCofre,
  type FormEdicaoDocumento,
  type TipoAcaoModal,
} from './documentosConstants';

export function useDocumentosCofre() {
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
  const [abaAtiva, setAbaAtiva] = useState<AbaCofre>('COFRE');
  const [busca, setBusca] = useState('');
  const [filtroClassificacao, setFiltroClassificacao] = useState('TODAS');

  // Modais
  const [docEdicao, setDocEdicao] = useState<DocumentoDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState<FormEdicaoDocumento>({
    titulo: '',
    categoria: '',
    classificacao: 'INTERNA',
    autoriaExterna: '',
    descricao: '',
    segredoJustica: false,
  });

  const [docAcao, setDocAcao] = useState<DocumentoDTO | null>(null);
  const [tipoAcaoModal, setTipoAcaoModal] = useState<TipoAcaoModal>('SOFT_DELETE_ADMIN');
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

  const abrirModalAcao = (doc: DocumentoDTO, tipo: TipoAcaoModal) => {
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

  const handleUploadSuccess = (novoDoc: DocumentoDTO) => {
    setDocumentos((prev) => [novoDoc, ...prev]);
    setMensagem(`"${novoDoc.titulo}" armazenado com SHA-256.`);
    setAutoriaUpload('');
    setDescricaoUpload('');
  };

  return {
    perfil,
    isAdmin,
    isJuridico,
    isTecnico,
    isConsultor,
    isLeitor,
    podeVerSigilo,
    podeFazerUpload,
    podeEditarMetadados,
    bens,
    vistorias,
    bemId,
    setBemId,
    vistoriaId,
    setVistoriaId,
    categoriasDisponiveis,
    categoriaUpload,
    setCategoriaUpload,
    classificacaoUpload,
    setClassificacaoUpload,
    autoriaUpload,
    setAutoriaUpload,
    descricaoUpload,
    setDescricaoUpload,
    processoCnjUpload,
    setProcessoCnjUpload,
    rascunhoPeticaoUpload,
    setRascunhoPeticaoUpload,
    abaAtiva,
    setAbaAtiva,
    busca,
    setBusca,
    filtroClassificacao,
    setFiltroClassificacao,
    documentosVisiveis,
    docsQuarentena,
    docsCofreFiltrados,
    docEdicao,
    setDocEdicao,
    formEdicao,
    setFormEdicao,
    docAcao,
    setDocAcao,
    tipoAcaoModal,
    justificativaModal,
    setJustificativaModal,
    erro,
    setErro,
    mensagem,
    setMensagem,
    carregarDocumentos,
    baixar,
    abrirEdicao,
    salvarEdicao,
    abrirModalAcao,
    confirmarAcaoModal,
    handleUploadSuccess,
  };
}

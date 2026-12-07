import PageShell from '../PageShell';
import { useDocumentosCofre } from './documentos/useDocumentosCofre';
import { DocumentosHeaderBar } from './documentos/DocumentosHeaderBar';
import { DocumentosUploadPanel } from './documentos/DocumentosUploadPanel';
import { DocumentosCofreList } from './documentos/DocumentosCofreList';
import { DocumentoEdicaoModal } from './documentos/DocumentoEdicaoModal';
import { DocumentoAcaoModal } from './documentos/DocumentoAcaoModal';

export default function DocumentosPage() {
  const cofre = useDocumentosCofre();

  return (
    <PageShell
      title="Documentos e mídias"
      subtitle="Repositório de evidências com verificação de integridade (SHA-256), varredura antivírus e acesso por perfil."
    >
      {/* Barra Compacta de Credencial e Contadores (Padrão Institucional Limpo) */}
      <DocumentosHeaderBar
        perfil={cofre.perfil}
        isAdmin={cofre.isAdmin}
        isJuridico={cofre.isJuridico}
        isTecnico={cofre.isTecnico}
        isConsultor={cofre.isConsultor}
        isLeitor={cofre.isLeitor}
        abaAtiva={cofre.abaAtiva}
        onChangeAba={cofre.setAbaAtiva}
        totalCofre={cofre.documentosVisiveis.length - cofre.docsQuarentena.length}
        totalQuarentena={cofre.docsQuarentena.length}
      />

      {cofre.erro && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <span>{cofre.erro}</span>
          <button type="button" onClick={() => cofre.setErro(null)} className="underline">
            Fechar
          </button>
        </div>
      )}
      {cofre.mensagem && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span>{cofre.mensagem}</span>
          <button type="button" onClick={() => cofre.setMensagem(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Painel de Upload Contextual (Oculto para LEITOR) */}
        {cofre.podeFazerUpload && (
          <DocumentosUploadPanel
            isAdmin={cofre.isAdmin}
            isTecnico={cofre.isTecnico}
            isConsultor={cofre.isConsultor}
            podeVerSigilo={cofre.podeVerSigilo}
            bens={cofre.bens}
            vistorias={cofre.vistorias}
            bemId={cofre.bemId}
            setBemId={cofre.setBemId}
            vistoriaId={cofre.vistoriaId}
            setVistoriaId={cofre.setVistoriaId}
            categoriasDisponiveis={cofre.categoriasDisponiveis}
            categoriaUpload={cofre.categoriaUpload}
            setCategoriaUpload={cofre.setCategoriaUpload}
            classificacaoUpload={cofre.classificacaoUpload}
            setClassificacaoUpload={cofre.setClassificacaoUpload}
            autoriaUpload={cofre.autoriaUpload}
            setAutoriaUpload={cofre.setAutoriaUpload}
            descricaoUpload={cofre.descricaoUpload}
            setDescricaoUpload={cofre.setDescricaoUpload}
            processoCnjUpload={cofre.processoCnjUpload}
            setProcessoCnjUpload={cofre.setProcessoCnjUpload}
            rascunhoPeticaoUpload={cofre.rascunhoPeticaoUpload}
            setRascunhoPeticaoUpload={cofre.setRascunhoPeticaoUpload}
            onUploadSuccess={cofre.handleUploadSuccess}
          />
        )}

        {/* Listagem do Cofre Digital / Quarentena ClamAV */}
        <DocumentosCofreList
          abaAtiva={cofre.abaAtiva}
          docsCofreFiltrados={cofre.docsCofreFiltrados}
          podeFazerUpload={cofre.podeFazerUpload}
          podeVerSigilo={cofre.podeVerSigilo}
          podeEditarMetadados={cofre.podeEditarMetadados}
          isAdmin={cofre.isAdmin}
          isJuridico={cofre.isJuridico}
          isTecnico={cofre.isTecnico}
          busca={cofre.busca}
          setBusca={cofre.setBusca}
          filtroClassificacao={cofre.filtroClassificacao}
          setFiltroClassificacao={cofre.setFiltroClassificacao}
          onRecarregar={() => void cofre.carregarDocumentos()}
          onBaixar={(doc) => void cofre.baixar(doc)}
          onAbrirEdicao={cofre.abrirEdicao}
          onAbrirModalAcao={cofre.abrirModalAcao}
        />
      </div>

      {/* Modal de Edição de Metadados e Classificação de Sigilo */}
      <DocumentoEdicaoModal
        docEdicao={cofre.docEdicao}
        formEdicao={cofre.formEdicao}
        setFormEdicao={cofre.setFormEdicao}
        podeVerSigilo={cofre.podeVerSigilo}
        onClose={() => cofre.setDocEdicao(null)}
        onSubmit={cofre.salvarEdicao}
      />

      {/* Modal de Quarentena ClamAV / Soft Delete ADMIN / Solicitação de Remoção */}
      <DocumentoAcaoModal
        docAcao={cofre.docAcao}
        tipoAcaoModal={cofre.tipoAcaoModal}
        justificativaModal={cofre.justificativaModal}
        setJustificativaModal={cofre.setJustificativaModal}
        onClose={() => cofre.setDocAcao(null)}
        onSubmit={cofre.confirmarAcaoModal}
      />
    </PageShell>
  );
}

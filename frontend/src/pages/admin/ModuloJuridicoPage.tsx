import PageShell from '../PageShell';
import { EditarProcessoModal } from './juridico/EditarProcessoModal';
import { JuridicoGovernanceBanner } from './juridico/JuridicoGovernanceBanner';
import { NovoProcessoForm } from './juridico/NovoProcessoForm';
import { ProcessoDetalhePanel } from './juridico/ProcessoDetalhePanel';
import { ProcessosFiltrosBar } from './juridico/ProcessosFiltrosBar';
import { ProcessosListaPanel } from './juridico/ProcessosListaPanel';
import { RemoverProcessoModal } from './juridico/RemoverProcessoModal';
import { useModuloJuridico } from './juridico/useModuloJuridico';

export default function ModuloJuridicoPage() {
  const {
    perfil,
    isJuridico,
    isAdmin,
    podeEscrever,
    podeVerSegredoJustica,
    isConsultivo,
    bensDisponiveis,
    processoId,
    buscaTexto,
    setBuscaTexto,
    filtroFase,
    setFiltroFase,
    filtroSigilo,
    setFiltroSigilo,
    novoProcesso,
    setNovoProcesso,
    modalEdicaoAberto,
    setModalEdicaoAberto,
    formEdicao,
    setFormEdicao,
    modalRemocaoAberto,
    setModalRemocaoAberto,
    modoRemocao,
    justificativaRemocao,
    setJustificativaRemocao,
    erro,
    setErro,
    sucesso,
    setSucesso,
    processosVisiveisPorPerfil,
    processosFiltrados,
    processoSelecionado,
    processoAtualEhRascunhoRemovivel,
    totalSigilosos,
    totalSolicitacoesExclusao,
    selecionar,
    criarProcesso,
    abrirModalEdicao,
    salvarEdicaoProcesso,
    alternarSegredoJusticaRapido,
    abrirModalRemocao,
    confirmarAcaoRemocao,
    bemId,
    setBemId,
    vinculos,
    movimentacoes,
    novaMovimentacao,
    setNovaMovimentacao,
    qtdDocumentosSha256ProcessoAtual,
    handleAnexarArquivoSha256,
    registrarMovimentacao,
    vincular,
    obterNomeBem,
  } = useModuloJuridico();

  return (
    <PageShell
      title="Módulo de Processos Judiciais e Litígios (PGE / SECMA)"
      subtitle="Controle de ações civis públicas, embargos judiciais de obras, documentos probatórios SHA-256 e isolamento de Segredo de Justiça."
    >
      <JuridicoGovernanceBanner
        perfil={perfil}
        isJuridico={isJuridico}
        isAdmin={isAdmin}
        isConsultivo={isConsultivo}
        podeVerSegredoJustica={podeVerSegredoJustica}
        totalProcessosVisiveis={processosVisiveisPorPerfil.length}
        totalSigilosos={totalSigilosos}
        totalSolicitacoesExclusao={totalSolicitacoesExclusao}
        erro={erro}
        sucesso={sucesso}
        onLimparErro={() => setErro(null)}
        onLimparSucesso={() => setSucesso(null)}
      />

      {podeEscrever && (
        <NovoProcessoForm
          novoProcesso={novoProcesso}
          setNovoProcesso={setNovoProcesso}
          onSubmit={criarProcesso}
        />
      )}

      <ProcessosFiltrosBar
        buscaTexto={buscaTexto}
        onBuscaTextoChange={setBuscaTexto}
        filtroFase={filtroFase}
        onFiltroFaseChange={setFiltroFase}
        filtroSigilo={filtroSigilo}
        onFiltroSigiloChange={setFiltroSigilo}
        podeVerSegredoJustica={podeVerSegredoJustica}
      />

      {/* Grade Principal: Lista de Processos + Dossiê Processual Selecionado */}
      <div className="grid gap-6 lg:grid-cols-12">
        <ProcessosListaPanel
          processosFiltrados={processosFiltrados}
          processoId={processoId}
          onSelecionar={(id) => void selecionar(id)}
        />

        <ProcessoDetalhePanel
          processoSelecionado={processoSelecionado}
          podeEscrever={podeEscrever}
          isJuridico={isJuridico}
          isAdmin={isAdmin}
          processoAtualEhRascunhoRemovivel={processoAtualEhRascunhoRemovivel}
          bensDisponiveis={bensDisponiveis}
          bemId={bemId}
          setBemId={setBemId}
          vinculos={vinculos}
          obterNomeBem={obterNomeBem}
          movimentacoes={movimentacoes}
          qtdDocumentosSha256ProcessoAtual={qtdDocumentosSha256ProcessoAtual}
          novaMovimentacao={novaMovimentacao}
          setNovaMovimentacao={setNovaMovimentacao}
          onAlternarSegredoJustica={alternarSegredoJusticaRapido}
          onAbrirModalEdicao={abrirModalEdicao}
          onAbrirModalRemocao={abrirModalRemocao}
          onVincularBem={vincular}
          onAnexarArquivoSha256={handleAnexarArquivoSha256}
          onRegistrarMovimentacao={registrarMovimentacao}
        />
      </div>

      <EditarProcessoModal
        aberto={modalEdicaoAberto}
        processoSelecionado={processoSelecionado}
        isAdmin={isAdmin}
        formEdicao={formEdicao}
        setFormEdicao={setFormEdicao}
        onFechar={() => setModalEdicaoAberto(false)}
        onSalvar={salvarEdicaoProcesso}
      />

      <RemoverProcessoModal
        aberto={modalRemocaoAberto}
        processoSelecionado={processoSelecionado}
        modoRemocao={modoRemocao}
        justificativaRemocao={justificativaRemocao}
        onJustificativaChange={setJustificativaRemocao}
        onFechar={() => setModalRemocaoAberto(false)}
        onConfirmar={confirmarAcaoRemocao}
      />
    </PageShell>
  );
}

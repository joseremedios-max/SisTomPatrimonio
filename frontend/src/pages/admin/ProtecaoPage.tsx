import PageShell from '../PageShell';
import { BemSelectorBar } from './protecao/BemSelectorBar';
import { ProtecaoCreateForm } from './protecao/ProtecaoCreateForm';
import { ProtecaoEdicaoModal } from './protecao/ProtecaoEdicaoModal';
import { ProtecaoProcessList } from './protecao/ProtecaoProcessList';
import { ProtecaoRemocaoModal } from './protecao/ProtecaoRemocaoModal';
import { RbacBannerSection } from './protecao/RbacBannerSection';
import { useProtecaoManager } from './protecao/useProtecaoManager';

export default function ProtecaoPage() {
  const manager = useProtecaoManager();

  return (
    <PageShell
      title="Tombamento e proteção"
      subtitle="Governança de processos administrativos de tombamento, livros de registro, homologação final e destombamento auditado."
    >
      {/* Banner Institucional da Matriz RBAC de Criticidade Legal */}
      <RbacBannerSection
        perfilAtivo={manager.perfilAtivo}
        isAdmin={manager.isAdmin}
        isTecnico={manager.isTecnico}
        podeAlterar={manager.podeAlterar}
      />

      {manager.erro && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
        >
          {manager.erro}
        </div>
      )}
      {manager.sucesso && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
        >
          {manager.sucesso}
        </div>
      )}

      {/* Seletor do Bem Cultural e Status Legal Atual */}
      <BemSelectorBar
        bens={manager.bens}
        bemId={manager.bemId}
        bemSelecionado={manager.bemSelecionado}
        onChangeBemId={manager.setBemId}
        onRefresh={() => void manager.carregarProtecoes(manager.bemId)}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Criação de Processo (Visível para ADMIN e TECNICO; Bloqueio Consultivo para demais) */}
        <ProtecaoCreateForm
          podeAlterar={manager.podeAlterar}
          isAdmin={manager.isAdmin}
          isTecnico={manager.isTecnico}
          perfilAtivo={manager.perfilAtivo}
          salvando={manager.salvando}
          numeroProcesso={manager.numeroProcesso}
          onChangeNumeroProcesso={manager.setNumeroProcesso}
          esfera={manager.esfera}
          onChangeEsfera={manager.setEsfera}
          tipoProtecao={manager.tipoProtecao}
          onChangeTipoProtecao={manager.setTipoProtecao}
          fase={manager.fase}
          onChangeFase={manager.setFase}
          dataAbertura={manager.dataAbertura}
          onChangeDataAbertura={manager.setDataAbertura}
          atoNormativo={manager.atoNormativo}
          onChangeAtoNormativo={manager.setAtoNormativo}
          livroTombo={manager.livroTombo}
          onChangeLivroTombo={manager.setLivroTombo}
          numeroInscricao={manager.numeroInscricao}
          onChangeNumeroInscricao={manager.setNumeroInscricao}
          folha={manager.folha}
          onChangeFolha={manager.setFolha}
          observacao={manager.observacao}
          onChangeObservacao={manager.setObservacao}
          onSubmit={manager.cadastrarProtecao}
        />

        {/* Coluna Direita: Lista de Processos, Avanço de Fase, Homologação ADMIN e Remoção/Destombamento */}
        <ProtecaoProcessList
          totalProcessos={manager.protecao.length}
          protecoesFiltradas={manager.protecoesFiltradas}
          filtroFase={manager.filtroFase}
          onChangeFiltroFase={manager.setFiltroFase}
          isAdmin={manager.isAdmin}
          isTecnico={manager.isTecnico}
          podeAlterar={manager.podeAlterar}
          onAvancarFase={(item, proximaFase) => void manager.avancarFaseRapida(item, proximaFase)}
          onAbrirEdicao={manager.abrirModalEdicao}
          onAbrirRemocao={manager.abrirModalRemocao}
        />
      </div>

      {/* MODAL 1: Edição de Processo / Parecer Técnico (TECNICO & ADMIN) e Homologação Final (ADMIN) */}
      {manager.processoEmEdicao && (
        <ProtecaoEdicaoModal
          processoEmEdicao={manager.processoEmEdicao}
          perfilAtivo={manager.perfilAtivo}
          isAdmin={manager.isAdmin}
          editEsfera={manager.editEsfera}
          onChangeEditEsfera={manager.setEditEsfera}
          editTipoProtecao={manager.editTipoProtecao}
          onChangeEditTipoProtecao={manager.setEditTipoProtecao}
          editFase={manager.editFase}
          onChangeEditFase={manager.setEditFase}
          editLivroTombo={manager.editLivroTombo}
          onChangeEditLivroTombo={manager.setEditLivroTombo}
          editAtoNormativo={manager.editAtoNormativo}
          onChangeEditAtoNormativo={manager.setEditAtoNormativo}
          editNumeroInscricao={manager.editNumeroInscricao}
          onChangeEditNumeroInscricao={manager.setEditNumeroInscricao}
          editFolha={manager.editFolha}
          onChangeEditFolha={manager.setEditFolha}
          editObservacao={manager.editObservacao}
          onChangeEditObservacao={manager.setEditObservacao}
          salvandoEdicao={manager.salvandoEdicao}
          onClose={() => manager.setProcessoEmEdicao(null)}
          onSubmit={manager.salvarEdicaoOuHomologacao}
        />
      )}

      {/* MODAL 2: Remoção Restrita (TECNICO) vs. Destombamento Auditado Soft Delete (ADMIN) */}
      {manager.processoParaRemover && (
        <ProtecaoRemocaoModal
          processoParaRemover={manager.processoParaRemover}
          perfilAtivo={manager.perfilAtivo}
          isAdmin={manager.isAdmin}
          isTecnico={manager.isTecnico}
          usuarioEmail={manager.usuario?.email}
          motivoRemocao={manager.motivoRemocao}
          onChangeMotivoRemocao={manager.setMotivoRemocao}
          justificativaRemocao={manager.justificativaRemocao}
          onChangeJustificativaRemocao={manager.setJsutificativaRemocao}
          removendo={manager.removendo}
          onClose={() => manager.setProcessoParaRemover(null)}
          onSubmit={manager.confirmarRemocaoAuditada}
        />
      )}
    </PageShell>
  );
}

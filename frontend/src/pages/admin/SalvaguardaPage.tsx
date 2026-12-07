import PageShell from '../PageShell';
import { SalvaguardaBemSelector } from './salvaguarda/SalvaguardaBemSelector';
import { SalvaguardaCreateForm } from './salvaguarda/SalvaguardaCreateForm';
import { SalvaguardaEditModal } from './salvaguarda/SalvaguardaEditModal';
import { SalvaguardaPlanList } from './salvaguarda/SalvaguardaPlanList';
import { SalvaguardaRbacBanner } from './salvaguarda/SalvaguardaRbacBanner';
import { SalvaguardaSoftDeleteModal } from './salvaguarda/SalvaguardaSoftDeleteModal';
import { SalvaguardaSolicitarRemocaoModal } from './salvaguarda/SalvaguardaSolicitarRemocaoModal';
import { useSalvaguardaManager } from './salvaguarda/useSalvaguardaManager';

export const SalvaguardaPage = () => {
  const manager = useSalvaguardaManager();

  return (
    <PageShell
      title="Salvaguarda imaterial"
      subtitle="Planos de salvaguarda: fomento, transmissão de saberes, oficinas comunitárias e inventários participativos do patrimônio imaterial."
    >
      {/* Banner da Matriz RBAC e Regra RN02 */}
      <SalvaguardaRbacBanner
        perfilAtivo={manager.perfilAtivo}
        isAdmin={manager.isAdmin}
        isTecnico={manager.isTecnico}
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
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          {manager.sucesso}
        </div>
      )}

      {/* Seletor de Bem Cultural com Verificação RN02 */}
      <SalvaguardaBemSelector
        bemId={manager.bemId}
        onChangeBemId={manager.setBemId}
        bensExibidosNoSeletor={manager.bensExibidosNoSeletor}
        bemSelecionado={manager.bemSelecionado}
        isBemImaterial={manager.isBemImaterial}
        apenasImateriaisNoSeletor={manager.apenasImateriaisNoSeletor}
        onToggleApenasImateriais={() => manager.setApenasImateriaisNoSeletor((prev) => !prev)}
        onConsultar={manager.consultar}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Cadastro de Novo Plano de Salvaguarda */}
        <SalvaguardaCreateForm
          isAdmin={manager.isAdmin}
          isTecnico={manager.isTecnico}
          salvando={manager.salvando}
          planoAcao={manager.planoAcao}
          onChangePlanoAcao={manager.setPlanoAcao}
          objetivoMetas={manager.objetivoMetas}
          onChangeObjetivoMetas={manager.setObjetivoMetas}
          statusCriacao={manager.statusCriacao}
          onChangeStatusCriacao={manager.setStatusCriacao}
          dataInicio={manager.dataInicio}
          onChangeDataInicio={manager.setDataInicio}
          dataPrevisaoFim={manager.dataPrevisaoFim}
          onChangeDataPrevisaoFim={manager.setDataPrevisaoFim}
          onSubmit={manager.criarPlano}
        />

        {/* Coluna Direita: Listagem de Planos, Gestão de Ciclo de Vida e Remoção/Soft Delete */}
        <SalvaguardaPlanList
          planos={manager.planos}
          planosFiltrados={manager.planosFiltrados}
          filtroStatus={manager.filtroStatus}
          onChangeFiltroStatus={manager.setFiltroStatus}
          carregando={manager.carregando}
          isAdmin={manager.isAdmin}
          onAlterarStatusRapido={(plano, novoStatus) =>
            void manager.alterarStatusRapido(plano, novoStatus)
          }
          onAbrirEdicao={manager.abrirModalEdicao}
          onAbrirSoftDelete={manager.abrirModalSoftDelete}
          onAbrirSolicitacaoRemocao={manager.abrirModalSolicitacaoRemocao}
        />
      </div>

      {/* MODAL 1: Edição de Metas, Prazos de Vigência e Ciclo de Vida (TECNICO & ADMIN) */}
      <SalvaguardaEditModal
        planoEmEdicao={manager.planoEmEdicao}
        isAdmin={manager.isAdmin}
        editPlanoAcao={manager.editPlanoAcao}
        onChangeEditPlanoAcao={manager.setEditPlanoAcao}
        editObjetivoMetas={manager.editObjetivoMetas}
        onChangeEditObjetivoMetas={manager.setEditObjetivoMetas}
        editStatus={manager.editStatus}
        onChangeEditStatus={manager.setEditStatus}
        editDataInicio={manager.editDataInicio}
        onChangeEditDataInicio={manager.setEditDataInicio}
        editDataPrevisaoFim={manager.editDataPrevisaoFim}
        onChangeEditDataPrevisaoFim={manager.setEditDataPrevisaoFim}
        salvandoEdicao={manager.salvandoEdicao}
        onClose={() => manager.setPlanoEmEdicao(null)}
        onSubmit={manager.salvarEdicaoPlano}
      />

      {/* MODAL 2: Solicitação de Remoção Lógica ao ADMIN (Exclusivo TECNICO) */}
      <SalvaguardaSolicitarRemocaoModal
        planoSolicitarRemocao={manager.planoSolicitarRemocao}
        motivoSolicitacaoTecnico={manager.motivoSolicitacaoTecnico}
        onChangeMotivoSolicitacaoTecnico={manager.setMotivoSolicitacaoTecnico}
        enviandoSolicitacao={manager.enviandoSolicitacao}
        onClose={() => manager.setPlanoSolicitarRemocao(null)}
        onSubmit={manager.enviarSolicitacaoRemocaoTecnico}
      />

      {/* MODAL 3: Exclusão Administrativa Soft Delete (Exclusivo ADMIN) */}
      <SalvaguardaSoftDeleteModal
        planoParaSoftDelete={manager.planoParaSoftDelete}
        usuarioEmail={manager.usuario?.email}
        motivoExclusaoAdmin={manager.motivoExclusaoAdmin}
        onChangeMotivoExclusaoAdmin={manager.setMotivoExclusaoAdmin}
        justificativaExclusaoAdmin={manager.justificativaExclusaoAdmin}
        onChangeJustificativaExclusaoAdmin={manager.setJustificativaExclusaoAdmin}
        executandoSoftDelete={manager.executandoSoftDelete}
        onClose={() => manager.setPlanoParaSoftDelete(null)}
        onSubmit={manager.confirmarSoftDeleteAdmin}
      />
    </PageShell>
  );
};

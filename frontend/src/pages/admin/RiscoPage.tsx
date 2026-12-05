import PageShell from '../PageShell';
import { RiscoFiltersBar } from './risco/RiscoFiltersBar';
import { RiscoHeaderBar } from './risco/RiscoHeaderBar';
import { RiscoModals } from './risco/RiscoModals';
import { RiscoOcorrenciasList } from './risco/RiscoOcorrenciasList';
import { useRiscoSalaSituacao } from './risco/useRiscoSalaSituacao';

export default function RiscoPage() {
  const state = useRiscoSalaSituacao();

  return (
    <PageShell
      title="Sala de Situação — Risco e Conservação"
      subtitle="Agregador contínuo de patologias de vistorias em campo, protocolos da Ouvidoria Cidadã e alertas executivos."
    >
      <RiscoHeaderBar
        perfil={state.perfil}
        isAdmin={state.isAdmin}
        isTecnico={state.isTecnico}
        isJuridico={state.isJuridico}
        isConsultor={state.isConsultor}
        isLeitor={state.isLeitor}
        contadores={state.contadores}
        onAbrirModalAlerta={() => state.setModalAlertaAberto(true)}
      />

      {state.erro && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <span>{state.erro}</span>
          <button type="button" onClick={() => state.setErro(null)} className="underline">
            Fechar
          </button>
        </div>
      )}
      {state.sucesso && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span>{state.sucesso}</span>
          <button type="button" onClick={() => state.setSucesso(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      <RiscoFiltersBar
        busca={state.busca}
        onChangeBusca={state.setBusca}
        filtroNivel={state.filtroNivel}
        onChangeFiltroNivel={state.setFiltroNivel}
        filtroOrigem={state.filtroOrigem}
        onChangeFiltroOrigem={state.setFiltroOrigem}
        filtroStatus={state.filtroStatus}
        onChangeFiltroStatus={state.setFiltroStatus}
        apenasMorososTce={state.apenasMorososTce}
        onChangeApenasMorososTce={state.setApenasMorososTce}
        mostrarAuditoriaMorosos={state.isLeitor || state.isAdmin}
        morososCount={state.contadores.morosos}
        onSincronizar={() => void state.carregarPainel()}
      />

      <RiscoOcorrenciasList
        ocorrencias={state.ocorrenciasFiltradas}
        isAdmin={state.isAdmin}
        isTecnico={state.isTecnico}
        isJuridico={state.isJuridico}
        podeEditarRisco={state.podeEditarRisco}
        onTriagemRapida={(item) => void state.triagemRapidaEmAnalise(item)}
        onAbrirModalEdicao={state.abrirModalEdicao}
        onAbrirModalArquivar={state.abrirModalArquivar}
      />

      <RiscoModals
        isAdmin={state.isAdmin}
        isTecnico={state.isTecnico}
        podeEditarRisco={state.podeEditarRisco}
        bens={state.bens}
        modalAlertaAberto={state.modalAlertaAberto}
        onFecharModalAlerta={() => state.setModalAlertaAberto(false)}
        formAlerta={state.formAlerta}
        onChangeFormAlerta={state.setFormAlerta}
        onSubmitAlerta={state.criarAlertaManual}
        alvoEdicao={state.alvoEdicao}
        onFecharModalEdicao={() => state.setAlvoEdicao(null)}
        formEdicao={state.formEdicao}
        onChangeFormEdicao={state.setFormEdicao}
        onSubmitEdicao={state.salvarEdicaoRisco}
        alvoArquivar={state.alvoArquivar}
        onFecharModalArquivar={() => state.setAlvoArquivar(null)}
        justificativaArquivar={state.justificativaArquivar}
        onChangeJustificativaArquivar={state.setJustificativaArquivar}
        onSubmitArquivar={state.confirmarArquivamentoFalsoAlerta}
      />
    </PageShell>
  );
}

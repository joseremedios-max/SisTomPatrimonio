import React from 'react';
import {
  IconAdminRisco,
  IconCadeado,
  IconEscudoOuvidoria,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';
import { CriarOrdemServicoForm } from './vistorias/CriarOrdemServicoForm';
import { LaudoFormularioPanel } from './vistorias/LaudoFormularioPanel';
import { LaudoVisualizacaoPanel } from './vistorias/LaudoVisualizacaoPanel';
import { ModalExclusaoAuditada } from './vistorias/ModalExclusaoAuditada';
import { PainelFilaLocalDispositivo } from './vistorias/PainelFilaLocalDispositivo';
import { PainelMonitoramentoPwaAdmin } from './vistorias/PainelMonitoramentoPwaAdmin';
import { PainelVazioVistoria } from './vistorias/PainelVazioVistoria';
import { useVistoriasPage } from './vistorias/useVistoriasPage';
import { VistoriasLista } from './vistorias/VistoriasLista';

export const VistoriasPage: React.FC = () => {
  const {
    usuario,
    isAdmin,
    isTecnico,
    isConsultor,
    podeRevisarOuHomologar,
    podeRemoverNoServidor,
    vistorias,
    responsaveis,
    loading,
    error,
    agendarVistoria,
    bens,
    selectedVistoriaId,
    setSelectedVistoriaId,
    modoPainel,
    setModoPainel,
    filtroNivelRisco,
    setFiltroNivelRisco,
    filtroStatus,
    setFiltroStatus,
    documentosVistoriaSelecionada,
    setDocumentosVistoriaSelecionada,
    vistoriaParaExcluir,
    setVistoriaParaExcluir,
    motivoExclusao,
    setMotivoExclusao,
    justificativaExclusao,
    setJustificativaExclusao,
    mensagemOperacao,
    setMensagemOperacao,
    erroValidacaoLaudo,
    setErroValidacaoLaudo,
    vistoriaSelecionada,
    laudosPwaEmRevisao,
    codigosComPossivelDuplicidade,
    vistoriasFiltradas,
    obterNomeBem,
    patologiasVisualizacao,
    abrirVisualizacaoLaudo,
    handleHomologarLaudo,
    handleConfirmarExclusaoAuditada,
    online,
    setOnline,
    laudosOffline,
    sincronizarLaudosPendentes,
    descartarRascunhoLocalDispositivo,
    resumo,
    setResumo,
    recomendacao,
    setRecomendacao,
    situacaoConservacaoLaudo,
    setSituacaoConservacaoLaudo,
    nivelRiscoLaudo,
    setNivelRiscoLaudo,
    consolidarNoHistorico,
    setConsolidarNoHistorico,
    patologias,
    novaPatologia,
    setNovaPatologia,
    documentosAnexados,
    setDocumentosAnexados,
    abrirPreenchimentoOuRevisaoQa,
    abrirEdicaoRascunhoLocalDispositivo,
    handleEditarItemPatologia,
    handleAddPatologia,
    handleRemoverPatologia,
    handleSalvarLaudoOuRevisaoQa,
  } = useVistoriasPage();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Módulo de Vistorias Técnicas e Fiscalização
          </h1>
          <p className="text-sm text-gray-600">
            Coordenação de Ordens de Serviço, delegação para Técnicos/Consultores, revisão QA da
            Matriz de Patologias e monitoramento de sincronização Offline PWA
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnline((prev) => !prev)}
            title="Simular alternância entre Modo Online e Modo Campo Offline (PWA IndexedDB)"
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
              online
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
            }`}
          >
            <IconSincronizarPwa size={14} />
            <span>{online ? 'Online (Conectado)' : 'Modo Campo Offline (PWA IndexedDB)'}</span>
          </button>
          {laudosOffline.length > 0 && (
            <button
              type="button"
              onClick={() => void sincronizarLaudosPendentes()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded hover:bg-amber-700 shadow-sm"
            >
              <IconSincronizarPwa size={14} />
              <span>Sincronizar ({laudosOffline.length}) de offline_laudos</span>
            </button>
          )}
        </div>
      </div>

      {mensagemOperacao && (
        <div
          role="status"
          className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm flex justify-between items-center"
        >
          <span className="inline-flex items-center gap-2">
            <IconEscudoOuvidoria size={16} />
            <span>{mensagemOperacao}</span>
          </span>
          <button
            type="button"
            onClick={() => setMensagemOperacao(null)}
            className="text-xs font-semibold text-emerald-900 underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {erroValidacaoLaudo && (
        <div
          role="alert"
          data-testid="alerta-erro-laudo"
          className="p-4 bg-red-50 border border-red-300 text-red-800 rounded-lg text-sm font-medium flex justify-between items-center"
        >
          <span className="inline-flex items-center gap-2">
            <IconAdminRisco size={16} />
            <span>{erroValidacaoLaudo}</span>
          </span>
          <button
            type="button"
            onClick={() => setErroValidacaoLaudo(null)}
            className="text-xs font-semibold text-red-900 underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {/* MATRIZ DE GOVERNANÇA RBAC DO PERFIL ATIVO (CONSULTOR / TECNICO / ADMIN) */}
      <div
        data-testid="banner-rbac-vistorias"
        className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <IconCadeado size={15} className="text-[#0F2C3D]" />
          <span className="font-bold uppercase tracking-wider text-[#0F2C3D]">
            Controle de Acesso RBAC ({usuario?.perfil || 'OPERACIONAL'}):
          </span>{' '}
          {isConsultor ? (
            <span>
              <strong>Criar:</strong> Permitido (laudos de campo e Matriz de Patologias online/PWA) ·{' '}
              <strong>Editar:</strong> Restrito a rascunhos e fila local (IndexedDB) — bloqueado após
              consolidação no servidor (anti-fraude) · <strong>Remover:</strong> Bloqueado no
              servidor (permitido apenas descartar rascunhos locais no dispositivo).
            </span>
          ) : isTecnico ? (
            <span>
              <strong>Criar:</strong> Permitido (agendamentos e laudos próprios) ·{' '}
              <strong>Editar (Amplo):</strong> Edita próprios laudos e revisa/complementa laudos de
              Consultores · <strong>Remover (Restrito):</strong> Remove laudos por erro/duplicidade
              com responsabilização técnica na Trilha de Auditoria.
            </span>
          ) : (
            <span>
              <strong>Criar (Irrestrito):</strong> Ordens de Serviço, delegação e Laudos de
              Emergência · <strong>Editar (Irrestrito):</strong> Revisão QA de qualquer laudo e
              status PWA · <strong>Remover (Irrestrito):</strong> Exclusão Lógica (Soft Delete)
              selada na Trilha de Auditoria.
            </span>
          )}
        </div>
        <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
          JURIDICO e LEITOR: Bloqueados nesta rota (acesso consultivo via Dashboard/Acervo/Risco)
        </span>
      </div>

      {/* FILA DE RASCUNHOS LOCAIS NO DISPOSITIVO MÓVEL (IndexedDB — Editável e Descartável pelo CONSULTOR antes de sincronizar) */}
      <PainelFilaLocalDispositivo
        laudosOffline={laudosOffline}
        vistorias={vistorias}
        onSincronizarAgora={() => void sincronizarLaudosPendentes()}
        onEditarRascunho={abrirEdicaoRascunhoLocalDispositivo}
        onDescartarRascunho={(item) => void descartarRascunhoLocalDispositivo(item)}
      />

      {/* PAINEL DE MONITORAMENTO DE SINCRONIZAÇÃO OFFLINE (PWA) E CONTROLE DE DUPLICIDADES DO ADMIN */}
      {isAdmin && (laudosPwaEmRevisao.length > 0 || laudosOffline.length > 0) && (
        <PainelMonitoramentoPwaAdmin
          laudosPwaEmRevisao={laudosPwaEmRevisao}
          codigosComPossivelDuplicidade={codigosComPossivelDuplicidade}
          obterNomeBem={obterNomeBem}
          onFiltrarEmAnalise={() => setFiltroStatus('EM_ANALISE')}
          onRevisarMatriz={abrirPreenchimentoOuRevisaoQa}
          onSolicitarRemoverDuplicata={(vp) => {
            setVistoriaParaExcluir(vp);
            setMotivoExclusao('DUPLICIDADE_SINCRONIZACAO_PWA');
            setJustificativaExclusao(
              `Descarte de laudo duplicado (${vp.codigo}) enviado em reconexão de rede móvel 3G oscilante.`,
            );
          }}
        />
      )}

      {/* MODAL / PAINEL DE REMOÇÃO AUDITADA PELO ADMIN OU TÉCNICO (Soft Delete + Trilha de Auditoria Append-Only) */}
      {podeRemoverNoServidor && vistoriaParaExcluir && (
        <ModalExclusaoAuditada
          isAdmin={isAdmin}
          usuario={usuario}
          vistoriaParaExcluir={vistoriaParaExcluir}
          motivoExclusao={motivoExclusao}
          justificativaExclusao={justificativaExclusao}
          obterNomeBem={obterNomeBem}
          onChangeMotivo={setMotivoExclusao}
          onChangeJustificativa={setJustificativaExclusao}
          onCancelar={() => setVistoriaParaExcluir(null)}
          onConfirmar={(e) => void handleConfirmarExclusaoAuditada(e)}
        />
      )}

      {loading && <div className="text-center py-4 text-gray-500">Carregando vistorias...</div>}
      {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

      {/* 1. PAINEL DE CRIAÇÃO: AGENDAMENTO + DELEGAÇÃO (ORDEM DE SERVIÇO) OU LAUDO DE EMERGÊNCIA DO ADMIN */}
      <CriarOrdemServicoForm
        isAdmin={isAdmin}
        usuarioId={usuario?.id}
        bens={bens}
        responsaveis={responsaveis}
        filtroNivelRisco={filtroNivelRisco}
        onChangeFiltroNivelRisco={setFiltroNivelRisco}
        agendarVistoria={agendarVistoria}
        onEmergenciaCriada={(id) => {
          setSelectedVistoriaId(id);
          setModoPainel('visualizar');
        }}
        onMensagemOperacao={setMensagemOperacao}
        onErroValidacao={setErroValidacaoLaudo}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coluna Esquerda (5 cols): Lista de Vistorias com Filtros por Nível de Risco e Status */}
        <VistoriasLista
          totalVistorias={vistorias.length}
          vistoriasFiltradas={vistoriasFiltradas}
          selectedVistoriaId={selectedVistoriaId}
          filtroNivelRisco={filtroNivelRisco}
          filtroStatus={filtroStatus}
          codigosComPossivelDuplicidade={codigosComPossivelDuplicidade}
          isAdmin={isAdmin}
          isTecnico={isTecnico}
          isConsultor={isConsultor}
          obterNomeBem={obterNomeBem}
          onChangeFiltroNivelRisco={setFiltroNivelRisco}
          onChangeFiltroStatus={setFiltroStatus}
          onLimparFiltros={() => {
            setFiltroNivelRisco('TODOS');
            setFiltroStatus('TODOS');
          }}
          onVisualizarLaudo={abrirVisualizacaoLaudo}
          onAbrirPreenchimentoOuRevisao={abrirPreenchimentoOuRevisaoQa}
          onSolicitarExclusao={(v, suspeitaDuplicata) => {
            setVistoriaParaExcluir(v);
            setMotivoExclusao(
              suspeitaDuplicata ? 'DUPLICIDADE_SINCRONIZACAO_PWA' : 'LOCAL_INCORRETO_INVALIDO',
            );
            setJustificativaExclusao('');
          }}
        />

        {/* Coluna Direita (7 cols): Visualizador Oficial do Laudo Técnico OU Formulário de Preenchimento / Revisão QA */}
        <div className="lg:col-span-7">
          {vistoriaSelecionada && modoPainel === 'visualizar' ? (
            <LaudoVisualizacaoPanel
              vistoria={vistoriaSelecionada}
              patologiasVisualizacao={patologiasVisualizacao}
              documentosVistoriaSelecionada={documentosVistoriaSelecionada}
              isAdmin={isAdmin}
              isTecnico={isTecnico}
              isConsultor={isConsultor}
              podeRevisarOuHomologar={podeRevisarOuHomologar}
              obterNomeBem={obterNomeBem}
              onFechar={() => setSelectedVistoriaId(null)}
              onEditarMatriz={abrirPreenchimentoOuRevisaoQa}
              onHomologar={(id) => void handleHomologarLaudo(id)}
              onSolicitarExclusao={(v) => {
                setVistoriaParaExcluir(v);
                setJustificativaExclusao('');
              }}
            />
          ) : vistoriaSelecionada && modoPainel === 'preencher' ? (
            <LaudoFormularioPanel
              vistoria={vistoriaSelecionada}
              selectedVistoriaId={selectedVistoriaId ?? ''}
              isAdmin={isAdmin}
              online={online}
              erroValidacaoLaudo={erroValidacaoLaudo}
              situacaoConservacaoLaudo={situacaoConservacaoLaudo}
              nivelRiscoLaudo={nivelRiscoLaudo}
              resumo={resumo}
              recomendacao={recomendacao}
              consolidarNoHistorico={consolidarNoHistorico}
              patologias={patologias}
              novaPatologia={novaPatologia}
              documentosAnexados={documentosAnexados}
              obterNomeBem={obterNomeBem}
              onVisualizarLaudo={() => setModoPainel('visualizar')}
              onChangeSituacaoConservacao={setSituacaoConservacaoLaudo}
              onChangeNivelRisco={setNivelRiscoLaudo}
              onChangeResumo={(val) => {
                setResumo(val);
                if (erroValidacaoLaudo) setErroValidacaoLaudo(null);
              }}
              onChangeRecomendacao={(val) => {
                setRecomendacao(val);
                if (erroValidacaoLaudo) setErroValidacaoLaudo(null);
              }}
              onChangeConsolidarNoHistorico={setConsolidarNoHistorico}
              onChangeNovaPatologia={setNovaPatologia}
              onEditarItemPatologia={handleEditarItemPatologia}
              onAdicionarPatologia={handleAddPatologia}
              onRemoverPatologia={handleRemoverPatologia}
              onUploadSuccess={(doc) => {
                setDocumentosAnexados([...documentosAnexados, doc]);
                setDocumentosVistoriaSelecionada((prev) => [...prev, doc]);
              }}
              onCancelar={() => {
                setErroValidacaoLaudo(null);
                setSelectedVistoriaId(null);
              }}
              onSalvar={() => void handleSalvarLaudoOuRevisaoQa()}
            />
          ) : (
            <PainelVazioVistoria />
          )}
        </div>
      </div>
    </div>
  );
};

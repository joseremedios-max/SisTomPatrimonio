import React from 'react';
import { FileUploadZone } from '../../../components/forms/FileUploadZone';
import { IconAdminDocumentos } from '../../../components/icons/SipmaIcons';
import type { Patologia } from '../../../hooks/useVistoria';
import type { DocumentoDTO, VistoriaDTO } from '../../../types/dtos';
import { MatrizPatologiasEditor } from './MatrizPatologiasEditor';
import type { NivelRisco } from './vistoriasTypes';

interface LaudoFormularioPanelProps {
  vistoria: VistoriaDTO;
  selectedVistoriaId: string;
  isAdmin: boolean;
  online: boolean;
  erroValidacaoLaudo: string | null;
  situacaoConservacaoLaudo: string;
  nivelRiscoLaudo: NivelRisco;
  resumo: string;
  recomendacao: string;
  consolidarNoHistorico: boolean;
  patologias: Patologia[];
  novaPatologia: Patologia;
  documentosAnexados: DocumentoDTO[];
  obterNomeBem: (vistoria: VistoriaDTO) => string;
  onVisualizarLaudo: () => void;
  onChangeSituacaoConservacao: (valor: string) => void;
  onChangeNivelRisco: (valor: NivelRisco) => void;
  onChangeResumo: (valor: string) => void;
  onChangeRecomendacao: (valor: string) => void;
  onChangeConsolidarNoHistorico: (valor: boolean) => void;
  onChangeNovaPatologia: (patologia: Patologia) => void;
  onEditarItemPatologia: (indice: number, campo: keyof Patologia, novoValor: string) => void;
  onAdicionarPatologia: () => void;
  onRemoverPatologia: (indice: number) => void;
  onUploadSuccess: (doc: DocumentoDTO) => void;
  onCancelar: () => void;
  onSalvar: () => void;
}

export const LaudoFormularioPanel: React.FC<LaudoFormularioPanelProps> = ({
  vistoria,
  selectedVistoriaId,
  isAdmin,
  online,
  erroValidacaoLaudo,
  situacaoConservacaoLaudo,
  nivelRiscoLaudo,
  resumo,
  recomendacao,
  consolidarNoHistorico,
  patologias,
  novaPatologia,
  documentosAnexados,
  obterNomeBem,
  onVisualizarLaudo,
  onChangeSituacaoConservacao,
  onChangeNivelRisco,
  onChangeResumo,
  onChangeRecomendacao,
  onChangeConsolidarNoHistorico,
  onChangeNovaPatologia,
  onEditarItemPatologia,
  onAdicionarPatologia,
  onRemoverPatologia,
  onUploadSuccess,
  onCancelar,
  onSalvar,
}) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-100 pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Vistoria Selecionada: {vistoria.codigo}
          </span>
          <h2 className="text-lg font-semibold text-gray-800">
            {isAdmin && (vistoria.resumo || vistoria.status === 'EM_ANALISE')
              ? 'Revisão de QA do Laudo e Edição da Matriz de Patologias (ADMIN)'
              : 'Preenchimento de Laudo Técnico'}
          </h2>
          <p className="text-xs text-gray-500">
            Bem Cultural: <strong>{obterNomeBem(vistoria)}</strong>
          </p>
        </div>
        {(vistoria.status === 'REALIZADA' ||
          vistoria.status === 'EM_ANALISE' ||
          vistoria.resumo) && (
          <button
            type="button"
            onClick={onVisualizarLaudo}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs font-semibold hover:bg-emerald-100"
          >
            <IconAdminDocumentos size={13} />
            <span>Ver Laudo Formatado</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Situação de Conservação Constatada
          </label>
          <select
            value={situacaoConservacaoLaudo}
            onChange={(e) => onChangeSituacaoConservacao(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
          >
            <option value="BOM">BOM</option>
            <option value="REGULAR">REGULAR</option>
            <option value="RUIM">RUIM</option>
            <option value="PRECARIO">PRECÁRIO</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Nível de Risco Constatado no Laudo
          </label>
          <select
            value={nivelRiscoLaudo}
            onChange={(e) => onChangeNivelRisco(e.target.value as NivelRisco)}
            className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
          >
            <option value="BAIXO">BAIXO</option>
            <option value="MEDIO">MÉDIO</option>
            <option value="ALTO">ALTO</option>
            <option value="CRITICO">CRÍTICO</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700">
          Resumo da Inspeção <span className="text-red-600">* (Obrigatório)</span>
        </label>
        <textarea
          required
          value={resumo}
          onChange={(e) => onChangeResumo(e.target.value)}
          className={`w-full mt-1 p-2.5 border rounded text-sm focus:ring-blue-500 ${
            erroValidacaoLaudo && !resumo.trim()
              ? 'border-red-500 bg-red-50/30'
              : 'border-gray-300'
          }`}
          rows={3}
          placeholder="Descreva obrigatoriamente o estado geral da estrutura, alvenaria, cobertura e elementos artísticos inspecionados..."
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700">
          Recomendação Técnica <span className="text-red-600">* (Obrigatório)</span>
        </label>
        <textarea
          required
          value={recomendacao}
          onChange={(e) => onChangeRecomendacao(e.target.value)}
          className={`w-full mt-1 p-2.5 border rounded text-sm focus:ring-blue-500 ${
            erroValidacaoLaudo && !recomendacao.trim()
              ? 'border-red-500 bg-red-50/30'
              : 'border-gray-300'
          }`}
          rows={3}
          placeholder="Informe obrigatoriamente as medidas de escoramento, conservação preventiva ou restauro recomendadas..."
        />
      </div>

      {/* MATRIZ DE PATOLOGIAS (Com edição inline de classificações técnicas pelo ADMIN) */}
      <MatrizPatologiasEditor
        isAdmin={isAdmin}
        patologias={patologias}
        novaPatologia={novaPatologia}
        onChangeNovaPatologia={onChangeNovaPatologia}
        onEditarItem={onEditarItemPatologia}
        onAdicionar={onAdicionarPatologia}
        onRemover={onRemoverPatologia}
      />

      {/* Controle de Status de Sincronização Offline PWA (Exclusivo ADMIN) */}
      {isAdmin && (
        <div className="p-3.5 bg-amber-50/80 border border-amber-300 rounded-lg space-y-2">
          <div className="flex items-start gap-2.5">
            <input
              id="chk-consolidar-laudo-pwa"
              type="checkbox"
              checked={consolidarNoHistorico}
              onChange={(e) => onChangeConsolidarNoHistorico(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-amber-400 text-emerald-800"
            />
            <label
              htmlFor="chk-consolidar-laudo-pwa"
              className="text-xs text-amber-950 cursor-pointer"
            >
              <span className="font-bold block">
                ✓ Alterar status de “Em Revisão” para “Aprovado / Consolidado” (ADMIN QA)
              </span>
              Integra oficialmente este laudo (e as correções na Matriz de Patologias) ao
              histórico definitivo do Bem Cultural.
            </label>
          </div>
        </div>
      )}

      {/* Upload de Fotos e Relatórios (Zero Bytea) */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">
          Anexo de Fotos / Laudo Assinado
        </label>
        <FileUploadZone
          vistoriaId={selectedVistoriaId ?? undefined}
          categoria="RELATORIO_VISTORIA"
          onUploadSuccess={onUploadSuccess}
        />
        {documentosAnexados.length > 0 && (
          <div className="mt-2 text-xs text-green-700 font-medium">
            {documentosAnexados.length} documento(s) anexado(s) com sucesso.
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancelar}
          className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-800"
        >
          Cancelar
        </button>
        <button
          type="button"
          data-testid="btn-registrar-laudo"
          onClick={onSalvar}
          className="px-4 py-2 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-700 shadow-sm"
        >
          {!online
            ? 'Salvar Laudo Offline (IndexedDB)'
            : isAdmin && consolidarNoHistorico
              ? 'Salvar Matriz QA e Aprovar/Consolidar (ADMIN)'
              : 'Registrar Laudo Técnico'}
        </button>
      </div>
    </div>
  );
};

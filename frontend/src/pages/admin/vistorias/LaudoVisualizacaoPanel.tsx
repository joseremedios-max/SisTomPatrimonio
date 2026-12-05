import React from 'react';
import {
  IconEditar,
  IconEscudoOuvidoria,
  IconImprimir,
  IconLixeira,
  IconSetaEsquerda,
} from '../../../components/icons/SipmaIcons';
import type { Patologia } from '../../../hooks/useVistoria';
import type { DocumentoDTO, VistoriaDTO } from '../../../types/dtos';

interface LaudoVisualizacaoPanelProps {
  vistoria: VistoriaDTO;
  patologiasVisualizacao: Patologia[];
  documentosVistoriaSelecionada: DocumentoDTO[];
  isAdmin: boolean;
  isTecnico: boolean;
  isConsultor: boolean;
  podeRevisarOuHomologar: boolean;
  obterNomeBem: (vistoria: VistoriaDTO) => string;
  onFechar: () => void;
  onEditarMatriz: (vistoria: VistoriaDTO) => void;
  onHomologar: (vistoriaId?: string) => void;
  onSolicitarExclusao: (vistoria: VistoriaDTO) => void;
}

export const LaudoVisualizacaoPanel: React.FC<LaudoVisualizacaoPanelProps> = ({
  vistoria,
  patologiasVisualizacao,
  documentosVistoriaSelecionada,
  isAdmin,
  isTecnico,
  isConsultor,
  podeRevisarOuHomologar,
  obterNomeBem,
  onFechar,
  onEditarMatriz,
  onHomologar,
  onSolicitarExclusao,
}) => {
  return (
    <div
      data-testid="painel-visualizar-laudo"
      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-5"
    >
      <div className="flex flex-wrap justify-between items-start gap-3 border-b border-gray-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Documento Técnico Oficial · SIP-MA
          </span>
          <h2 className="text-xl font-bold text-gray-900 mt-0.5">
            Laudo Técnico de Vistoria — {vistoria.codigo}
          </h2>
          <p className="text-sm text-gray-600 font-medium">
            Bem Cultural: <strong>{obterNomeBem(vistoria)}</strong>
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Responsável designado:{' '}
            <strong>{vistoria.responsavelNome || 'Corpo Técnico SECMA'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {vistoria.homologada ? (
            <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold border border-purple-200">
              ✓ APROVADO / CONSOLIDADO NO HISTÓRICO
            </span>
          ) : vistoria.status === 'EM_ANALISE' ? (
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
              📡 SINCRONIZADO DO PWA (EM REVISÃO QA)
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-semibold border border-blue-200">
              Aguardando Homologação / Consolidação
            </span>
          )}
        </div>
      </div>

      {/* Metadados Técnicos da Inspeção */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs">
        <div>
          <span className="text-gray-500 block">Status da Vistoria</span>
          <strong className="text-gray-900 font-semibold">{vistoria.status}</strong>
        </div>
        <div>
          <span className="text-gray-500 block">Nível de Risco</span>
          <strong className="text-gray-900 font-semibold">
            {vistoria.nivelRisco ?? 'Não informado'}
          </strong>
        </div>
        <div>
          <span className="text-gray-500 block">Situação de Conservação</span>
          <strong className="text-gray-900 font-semibold">
            {vistoria.situacaoConservacao ?? 'REGULAR'}
          </strong>
        </div>
        <div>
          <span className="text-gray-500 block">Data de Realização</span>
          <strong className="text-gray-900 font-semibold">
            {vistoria.realizadaEm
              ? new Date(vistoria.realizadaEm).toLocaleString('pt-BR')
              : 'Pendente'}
          </strong>
        </div>
      </div>

      {/* Resumo da Inspeção */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
          1. Resumo da Inspeção Predial / Patrimonial
        </h3>
        <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-800 whitespace-pre-wrap">
          {vistoria.resumo ? (
            vistoria.resumo
          ) : (
            <span className="italic text-gray-400">
              Nenhum resumo registrado para esta vistoria.
            </span>
          )}
        </div>
      </div>

      {/* Recomendação Técnica */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
          2. Recomendação Técnica de Preservação / Intervenção
        </h3>
        <div className="p-3.5 bg-emerald-50/60 rounded-lg border border-emerald-200 text-sm text-gray-800 whitespace-pre-wrap">
          {vistoria.recomendacao ? (
            vistoria.recomendacao
          ) : (
            <span className="italic text-gray-400">
              Nenhuma recomendação técnica registrada.
            </span>
          )}
        </div>
      </div>

      {/* Matriz de Patologias Constatadas */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
          3. Matriz de Patologias Constatadas ({patologiasVisualizacao.length})
        </h3>
        {patologiasVisualizacao.length > 0 ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100 text-gray-700 uppercase">
                <tr>
                  <th className="py-2 px-3">Tipo de Patologia</th>
                  <th className="py-2 px-3">Severidade</th>
                  <th className="py-2 px-3">Descrição Técnica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {patologiasVisualizacao.map((pat, idx) => (
                  <tr key={idx} className="bg-white">
                    <td className="py-2 px-3 font-semibold text-gray-900">{pat.tipo}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                        {pat.severidade}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-gray-700">{pat.descricao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic p-3 bg-gray-50 rounded border border-gray-200">
            Nenhuma patologia estrutural específica anexada a este laudo.
          </p>
        )}
      </div>

      {/* Documentos e Fotografias Anexadas */}
      {documentosVistoriaSelecionada.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            4. Fotografias e Anexos do Laudo ({documentosVistoriaSelecionada.length})
          </h3>
          <ul className="divide-y divide-gray-200 border border-gray-200 rounded-lg text-xs">
            {documentosVistoriaSelecionada.map((doc) => (
              <li key={doc.id ?? doc.nomeArquivo} className="p-2.5 flex justify-between">
                <span className="font-medium text-gray-800">{doc.titulo}</span>
                <span className="text-gray-500">{doc.nomeArquivo}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rodapé de Ações do Visualizador de Laudo */}
      <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onFechar}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
        >
          <IconSetaEsquerda size={14} />
          <span>Fechar Visualização</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {!isConsultor && (!vistoria.homologada || isAdmin) && (
            <button
              type="button"
              onClick={() => onEditarMatriz(vistoria)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700"
            >
              <IconEditar size={14} />
              <span>
                {isAdmin
                  ? 'Editar Matriz de Patologias / QA (ADMIN)'
                  : 'Revisar / Complementar Laudo (TECNICO)'}
              </span>
            </button>
          )}

          {podeRevisarOuHomologar &&
            !vistoria.homologada &&
            (vistoria.status === 'REALIZADA' || vistoria.status === 'EM_ANALISE') && (
              <button
                type="button"
                onClick={() => onHomologar(vistoria.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-700 text-white text-xs font-semibold rounded hover:bg-purple-800"
              >
                <IconEscudoOuvidoria size={14} />
                <span>Aprovar / Consolidar no Histórico do Bem</span>
              </button>
            )}

          {(isAdmin || (isTecnico && !vistoria.homologada)) && (
            <button
              type="button"
              onClick={() => onSolicitarExclusao(vistoria)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded hover:bg-red-100"
            >
              <IconLixeira size={14} />
              <span>Remover Laudo (Auditoria)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 bg-white text-gray-700 text-xs font-semibold rounded hover:bg-gray-50"
          >
            <IconImprimir size={14} />
            <span>Imprimir</span>
          </button>
        </div>
      </div>
    </div>
  );
};

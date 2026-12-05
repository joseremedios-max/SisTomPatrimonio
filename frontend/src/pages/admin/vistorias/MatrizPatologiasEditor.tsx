import React from 'react';
import type { Patologia } from '../../../hooks/useVistoria';

interface MatrizPatologiasEditorProps {
  isAdmin: boolean;
  patologias: Patologia[];
  novaPatologia: Patologia;
  onChangeNovaPatologia: (patologia: Patologia) => void;
  onEditarItem: (indice: number, campo: keyof Patologia, novoValor: string) => void;
  onAdicionar: () => void;
  onRemover: (indice: number) => void;
}

export const MatrizPatologiasEditor: React.FC<MatrizPatologiasEditorProps> = ({
  isAdmin,
  patologias,
  novaPatologia,
  onChangeNovaPatologia,
  onEditarItem,
  onAdicionar,
  onRemover,
}) => {
  return (
    <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold text-gray-700 uppercase">
          Matriz de Anomalias / Patologias (JSON)
        </h3>
        {isAdmin && patologias.length > 0 && (
          <span className="text-[11px] font-semibold text-blue-800">
            💡 QA ADMIN: Você pode editar diretamente os apontamentos abaixo (ex: alterar
            severidade ou classificação).
          </span>
        )}
      </div>

      {/* Lista editável da Matriz de Patologias já registradas */}
      {patologias.length > 0 && (
        <div className="space-y-2">
          {patologias.map((p, idx) => (
            <div
              key={idx}
              className="p-2.5 bg-white rounded-lg border border-gray-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
            >
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase">
                  Classificação / Tipo
                </label>
                <input
                  type="text"
                  value={p.tipo}
                  onChange={(e) => onEditarItem(idx, 'tipo', e.target.value)}
                  className="w-full p-1.5 border border-gray-300 rounded text-xs font-semibold text-gray-900"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[10px] font-bold text-gray-500 uppercase">
                  Severidade
                </label>
                <select
                  value={p.severidade}
                  onChange={(e) => onEditarItem(idx, 'severidade', e.target.value)}
                  className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white font-semibold"
                >
                  <option value="BAIXA">BAIXA</option>
                  <option value="MEDIA">MÉDIA</option>
                  <option value="ALTA">ALTA</option>
                  <option value="CRITICA">CRÍTICA</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase">
                  Descrição Técnica
                </label>
                <input
                  type="text"
                  value={p.descricao}
                  onChange={(e) => onEditarItem(idx, 'descricao', e.target.value)}
                  className="w-full p-1.5 border border-gray-300 rounded text-xs text-gray-800"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end pt-3">
                <button
                  type="button"
                  onClick={() => onRemover(idx)}
                  className="text-red-600 hover:text-red-800 font-bold text-xs"
                  title="Remover apontamento da matriz"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inclusão de nova linha na Matriz de Patologias */}
      <div className="pt-2 border-t border-gray-200 space-y-2">
        <span className="block text-[11px] font-semibold text-gray-600">
          Adicionar novo apontamento à Matriz de Patologias:
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Tipo (ex: Fissura estrutural grave, Desprendimento de azulejos)"
            value={novaPatologia.tipo}
            onChange={(e) => onChangeNovaPatologia({ ...novaPatologia, tipo: e.target.value })}
            className="p-1.5 border border-gray-300 rounded text-xs bg-white"
          />
          <select
            value={novaPatologia.severidade}
            onChange={(e) =>
              onChangeNovaPatologia({
                ...novaPatologia,
                severidade: e.target.value as Patologia['severidade'],
              })
            }
            className="p-1.5 border border-gray-300 rounded text-xs bg-white"
          >
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica</option>
          </select>
        </div>
        <input
          type="text"
          placeholder="Descrição detalhada da patologia constatada"
          value={novaPatologia.descricao}
          onChange={(e) =>
            onChangeNovaPatologia({ ...novaPatologia, descricao: e.target.value })
          }
          className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white"
        />
        <button
          type="button"
          onClick={onAdicionar}
          className="w-full py-1.5 bg-gray-800 text-white text-xs font-semibold rounded hover:bg-gray-900"
        >
          + Adicionar Patologia à Matriz
        </button>
      </div>
    </div>
  );
};

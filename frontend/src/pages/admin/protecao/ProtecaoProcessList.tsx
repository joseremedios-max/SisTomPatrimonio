import type { Protecao } from './types';
import {
  IconAdminTombamento,
  IconCadeado,
  IconEditar,
  IconFiltro,
  IconLixeira,
  IconRelogioHistorico,
  IconSetaDireita,
} from '../../../components/icons/SipmaIcons';

type ProtecaoProcessListProps = {
  totalProcessos: number;
  protecoesFiltradas: Protecao[];
  filtroFase: string;
  onChangeFiltroFase: (fase: string) => void;
  isAdmin: boolean;
  isTecnico: boolean;
  podeAlterar: boolean;
  onAvancarFase: (item: Protecao, proximaFase: string) => void;
  onAbrirEdicao: (item: Protecao, forcarFaseHomologado?: boolean) => void;
  onAbrirRemocao: (item: Protecao) => void;
};

export function ProtecaoProcessList({
  totalProcessos,
  protecoesFiltradas,
  filtroFase,
  onChangeFiltroFase,
  isAdmin,
  isTecnico,
  podeAlterar,
  onAvancarFase,
  onAbrirEdicao,
  onAbrirRemocao,
}: ProtecaoProcessListProps) {
  return (
    <section className="space-y-4 lg:col-span-7">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-900">
            Processos Vinculados ao Bem ({protecoesFiltradas.length})
          </h2>
          <p className="text-xs text-slate-500">
            Histórico de instrução técnica, inscrições no Livro do Tombo e atos revogados
          </p>
        </div>

        <div className="flex items-center gap-2">
          <IconFiltro size={15} className="text-emerald-800" />
          <select
            aria-label="Filtrar processos por fase"
            value={filtroFase}
            onChange={(e) => onChangeFiltroFase(e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
          >
            <option value="TODAS">Todas as Fases ({totalProcessos})</option>
            <option value="EM_ESTUDO">EM_ESTUDO</option>
            <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
            <option value="PROVISORIO">PROVISORIO</option>
            <option value="HOMOLOGADO">HOMOLOGADO</option>
            <option value="INDEFERIDO">INDEFERIDO (Cancelado Técnico)</option>
            <option value="REVOGADO">REVOGADO (Destombado ADMIN)</option>
          </select>
        </div>
      </div>

      {protecoesFiltradas.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Nenhum processo de proteção encontrado para o filtro selecionado.
        </p>
      ) : (
        <div className="space-y-3.5">
          {protecoesFiltradas.map((item) => {
            const faseItem = item.fase ?? 'EM_ESTUDO';
            const isHomologado = faseItem === 'HOMOLOGADO';
            const isEncerrado =
              item.vigente === false || faseItem === 'REVOGADO' || faseItem === 'INDEFERIDO';

            const proximaFaseTecnica =
              faseItem === 'EM_ESTUDO'
                ? 'EM_INSTRUCAO'
                : faseItem === 'EM_INSTRUCAO'
                  ? 'PROVISORIO'
                  : null;

            const podeEditarEste =
              isAdmin || (isTecnico && !isHomologado && !isEncerrado);
            const podeRemoverEste =
              isAdmin || (isTecnico && !isHomologado && !isEncerrado);

            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition space-y-3 ${
                  isEncerrado
                    ? 'border-red-200 bg-red-50/20 opacity-85'
                    : isHomologado
                      ? 'border-emerald-300'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-sm font-bold text-[#0F2C3D]">
                      {item.numeroProcesso}
                    </span>
                    <p className="text-xs font-semibold text-slate-700">
                      {item.tipoProtecao ?? 'TOMBAMENTO'} · Esfera {item.esfera ?? 'ESTADUAL'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                        isHomologado
                          ? 'bg-emerald-100 text-emerald-900'
                          : isEncerrado
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {faseItem}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.vigente
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}
                    >
                      {item.vigente ? 'Vigente' : 'Não Vigente / Soft Delete'}
                    </span>
                  </div>
                </div>

                {/* Metadados de Homologação e Livro do Tombo */}
                {(item.livroTombo || item.numeroInscricao || item.atoNormativo) && (
                  <div className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">
                        Livro do Tombo
                      </span>
                      <strong className="text-slate-800">
                        {item.livroTombo || 'Aguardando Homologação'}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">
                        Nº Inscrição / Folha
                      </span>
                      <strong className="font-mono text-slate-800">
                        {item.numeroInscricao || '—'}
                        {item.folha ? ` (${item.folha})` : ''}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">
                        Ato Normativo
                      </span>
                      <strong className="text-slate-800">{item.atoNormativo || '—'}</strong>
                    </div>
                  </div>
                )}

                {item.observacao && (
                  <p className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Parecer / Histórico Auditado:</strong>{' '}
                    {item.observacao}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <IconRelogioHistorico size={13} />
                    <span>
                      Abertura: {item.dataAbertura || 'Não informada'}
                      {item.dataDecisao ? ` · Decisão: ${item.dataDecisao}` : ''}
                    </span>
                  </span>

                  {/* Barra de Ações RBAC para TECNICO e ADMIN */}
                  {podeAlterar && (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Avanço Rápido de Fase de Instrução (EM_ESTUDO -> EM_INSTRUCAO -> PROVISORIO) */}
                      {proximaFaseTecnica && !isEncerrado && (
                        <button
                          type="button"
                          onClick={() => onAvancarFase(item, proximaFaseTecnica)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                          <span>Avançar p/ {proximaFaseTecnica}</span>
                          <IconSetaDireita size={12} />
                        </button>
                      )}

                      {/* Botão de Edição de Instrução / Parecer */}
                      {podeEditarEste ? (
                        <button
                          type="button"
                          onClick={() => onAbrirEdicao(item, false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                        >
                          <IconEditar size={13} />
                          <span>Editar / Parecer</span>
                        </button>
                      ) : (
                        <span
                          title="Processos HOMOLOGADOS ou encerrados só podem ser editados pelo perfil ADMIN"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                        >
                          <IconCadeado size={12} />
                          <span>Edição Bloqueada (TECNICO)</span>
                        </span>
                      )}

                      {/* Botão Exclusivo ADMIN: Homologar no Livro do Tombo */}
                      {isAdmin && !isHomologado && !isEncerrado && (
                        <button
                          type="button"
                          onClick={() => onAbrirEdicao(item, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-300"
                        >
                          <IconAdminTombamento size={13} />
                          <span>Homologar (Livro do Tombo)</span>
                        </button>
                      )}

                      {/* Botão de Remoção Restrita (TECNICO) ou Destombamento Auditado (ADMIN) */}
                      {podeRemoverEste ? (
                        <button
                          type="button"
                          onClick={() => onAbrirRemocao(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                        >
                          <IconLixeira size={13} />
                          <span>
                            {isHomologado
                              ? 'Destombar (Soft Delete ADMIN)'
                              : isTecnico
                                ? 'Cancelar / Erro'
                                : 'Remover (Soft Delete)'}
                          </span>
                        </button>
                      ) : (
                        <span
                          title="O perfil TECNICO não pode remover ou destombar um processo que já esteja na fase HOMOLOGADO"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                        >
                          <IconCadeado size={12} />
                          <span>Protegido contra Remoção</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

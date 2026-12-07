import type { TemplateRelatorioDTO } from '../../../types/dtos';
import {
  IconAdminRelatorios,
  IconAdminWizard,
  IconEditar,
  IconLixeira,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';
import type { OpcaoConsulta } from './relatoriosFallback';

interface RelatorioTemplatesSidebarProps {
  templates: TemplateRelatorioDTO[];
  opcoesPermitidas: OpcaoConsulta[];
  isAdmin: boolean;
  isConsultor: boolean;
  onNovoTemplate: () => void;
  onExecutarTemplate: (tipoConsulta: string) => void;
  onEditarTemplate: (tpl: TemplateRelatorioDTO) => void;
  onRemoverTemplate: (id: string) => void;
}

export function RelatorioTemplatesSidebar({
  templates,
  opcoesPermitidas,
  isAdmin,
  isConsultor,
  onNovoTemplate,
  onExecutarTemplate,
  onEditarTemplate,
  onRemoverTemplate,
}: RelatorioTemplatesSidebarProps) {
  return (
    <aside className="space-y-4 lg:col-span-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h2 className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-slate-900">
            <IconAdminRelatorios size={16} className="text-[#154348]" />
            <span>{isConsultor ? 'Minha Visão' : 'Templates Oficiais'}</span>
          </h2>
          {isAdmin && (
            <button
              type="button"
              onClick={onNovoTemplate}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-900"
            >
              <IconAdminWizard size={12} />
              <span>Novo</span>
            </button>
          )}
        </div>

        <ul className="space-y-2.5">
          {templates.map((tpl) => {
            const perfilPodeRodar = opcoesPermitidas.some((op) => op.value === tpl.tipoConsulta);
            return (
              <li
                key={tpl.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
              >
                <p className="font-bold text-slate-900">{tpl.nome}</p>
                {tpl.descricao && (
                  <p className="mt-0.5 text-[11px] text-slate-600">{tpl.descricao}</p>
                )}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  {perfilPodeRodar ? (
                    <button
                      type="button"
                      onClick={() => onExecutarTemplate(tpl.tipoConsulta)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#154348] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1F5A60]"
                    >
                      <IconSincronizarPwa size={11} />
                      <span>Executar</span>
                    </button>
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-400">
                      Fora da alçada
                    </span>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditarTemplate(tpl)}
                        className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:text-slate-900"
                        title="Editar template"
                      >
                        <IconEditar size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoverTemplate(tpl.id)}
                        className="rounded border border-red-200 bg-red-50 p-1 text-red-700 hover:bg-red-100"
                        title="Remover template"
                      >
                        <IconLixeira size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}


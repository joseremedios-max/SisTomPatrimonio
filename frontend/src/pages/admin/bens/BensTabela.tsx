import { Link } from 'react-router-dom';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';
import type { BemCulturalDTO } from '../../../types/dtos';
import { formatarNatureza, formatarStatusBem } from '../../../utils/formatters';
import {
  IconAzulejoColonial,
  IconEditar,
  IconEscudoOuvidoria,
  IconLixeira,
  IconSetaNordeste,
  IconTamborCrioula,
  IconTour360,
  IconUrnaSambaqui,
} from '../../../components/icons/SipmaIcons';

function renderIconeNatureza(natureza?: string) {
  if (natureza === 'IMATERIAL') return <IconTamborCrioula size={15} className="text-red-700" />;
  if (natureza === 'ARQUEOLOGICO')
    return <IconUrnaSambaqui size={15} className="text-emerald-700" />;
  return <IconAzulejoColonial size={15} className="text-amber-700" />;
}

function renderBadgeStatus(status?: string) {
  switch (status) {
    case 'PUBLICADO':
      return 'bg-emerald-100 text-emerald-900 border border-emerald-200';
    case 'EM_PREENCHIMENTO':
      return 'bg-orange-100 text-orange-950 border border-orange-300';
    case 'RASCUNHO':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    case 'EM_REVISAO':
      return 'bg-blue-100 text-blue-900 border border-blue-200';
    case 'EXCLUIDO_ADMINISTRATIVAMENTE':
    case 'INATIVO':
      return 'bg-red-100 text-red-900 border border-red-300 line-through';
    case 'ARQUIVADO':
      return 'bg-slate-200 text-slate-700 border border-slate-300';
    default:
      return 'bg-emerald-100 text-emerald-900';
  }
}

interface BensTabelaProps {
  bensFiltrados: BemCulturalDTO[];
  isAdmin: boolean;
  podeCadastrarOuEditar: boolean;
  onSupervisionar: (bem: BemCulturalDTO) => void;
  onExcluir: (bem: BemCulturalDTO) => void;
}

export function BensTabela({
  bensFiltrados,
  isAdmin,
  podeCadastrarOuEditar,
  onSupervisionar,
  onExcluir,
}: BensTabelaProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-600">
              <th className="px-5 py-3.5">Código</th>
              <th className="px-5 py-3.5">Nome / Responsável</th>
              <th className="px-5 py-3.5">Natureza</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Ações de Gestão</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bensFiltrados.map((bem) => {
              const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
              const ehRascunhoOuRevisao =
                bem.status === 'RASCUNHO' ||
                bem.status === 'EM_PREENCHIMENTO' ||
                bem.status === 'EM_REVISAO';
              const avocadoAdmin = Boolean(
                bem.dadosEspecificos &&
                  'avocadoPorAdmin' in bem.dadosEspecificos &&
                  bem.dadosEspecificos.avocadoPorAdmin,
              );
              const etapaSalva =
                bem.dadosEspecificos &&
                'etapaAtualWizard' in bem.dadosEspecificos &&
                typeof bem.dadosEspecificos.etapaAtualWizard === 'number'
                  ? bem.dadosEspecificos.etapaAtualWizard
                  : null;

              return (
                <tr className="transition hover:bg-slate-50/90" key={bem.id ?? bem.codigo}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F2C3D]">
                    {bem.codigo}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={midia.imagemCapa}
                        alt={bem.nome}
                        loading="lazy"
                        className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover shadow-sm"
                      />
                      <div>
                        <div className="font-semibold text-slate-900">{bem.nome}</div>
                        {(bem.criadoPorNome || bem.observacoesInternas || etapaSalva) && (
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            {bem.criadoPorNome && <span>Autor: {bem.criadoPorNome}</span>}
                            {etapaSalva && bem.status !== 'PUBLICADO' && (
                              <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-950">
                                Etapa {etapaSalva} de 10
                              </span>
                            )}
                            {avocadoAdmin && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                Assumido pelo ADMIN
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
                      {renderIconeNatureza(bem.natureza)}
                      <span>{formatarNatureza(bem.natureza)}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${renderBadgeStatus(
                        bem.status,
                      )}`}
                    >
                      {formatarStatusBem(bem.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {podeCadastrarOuEditar && bem.id && (
                        <Link
                          to={`/admin/bens/${bem.id}/editar`}
                          data-testid={`btn-editar-wizard-${bem.codigo}`}
                          title="Editar todas as 10 etapas do cadastro (salvamento automático)"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 hover:bg-blue-100"
                        >
                          <IconEditar size={13} />
                          <span>
                            {bem.status === 'EM_PREENCHIMENTO'
                              ? 'Retomar Cadastro'
                              : 'Editar'}
                          </span>
                        </Link>
                      )}

                      {podeCadastrarOuEditar && ehRascunhoOuRevisao && (
                        <button
                          type="button"
                          data-testid={`btn-supervisao-${bem.codigo}`}
                          onClick={() => onSupervisionar(bem)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-200"
                        >
                          <IconEscudoOuvidoria size={13} />
                          <span>{isAdmin ? 'Assumir / Publicar' : 'Revisar / Publicar'}</span>
                        </button>
                      )}

                      {(isAdmin ||
                        (podeCadastrarOuEditar &&
                          (bem.status === 'RASCUNHO' || bem.status === 'EM_PREENCHIMENTO'))) &&
                        bem.id &&
                        bem.status !== 'EXCLUIDO_ADMINISTRATIVAMENTE' && (
                          <button
                            type="button"
                            data-testid={`btn-excluir-bem-${bem.codigo}`}
                            onClick={() => onExcluir(bem)}
                            title="Governança de Exclusão Lógica (Soft Delete)"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                          >
                            <IconLixeira size={13} />
                            <span>Excluir</span>
                          </button>
                        )}

                      <Link
                        to={`/ficha/${bem.codigo || bem.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Abrir ficha pública e Tour 360º em nova aba"
                        className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-[#0F2C3D] hover:text-emerald-800"
                      >
                        <IconTour360 size={14} />
                        <span>Ver 360º</span>
                        <IconSetaNordeste size={13} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}

            {bensFiltrados.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                  Nenhum bem cultural encontrado para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


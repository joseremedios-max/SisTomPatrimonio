import { Link } from 'react-router-dom';
import type { OcorrenciaRiscoDTO } from '../../../types/dtos';
import {
  IconAdminJuridico,
  IconAdminRisco,
  IconAdminVistorias,
  IconAzulejoColonial,
  IconEditar,
  IconLixeira,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSetaDireita,
  IconUrnaSambaqui,
} from '../../../components/icons/SipmaIcons';
import { BADGE_NIVEL, LABEL_ORIGEM } from './riscoConstants';

interface RiscoOcorrenciasListProps {
  ocorrencias: OcorrenciaRiscoDTO[];
  isAdmin: boolean;
  isTecnico: boolean;
  isJuridico: boolean;
  podeEditarRisco: boolean;
  onTriagemRapida: (item: OcorrenciaRiscoDTO) => void;
  onAbrirModalEdicao: (item: OcorrenciaRiscoDTO, statusPreset?: string) => void;
  onAbrirModalArquivar: (item: OcorrenciaRiscoDTO) => void;
}

export function RiscoOcorrenciasList({
  ocorrencias,
  isAdmin,
  isTecnico,
  isJuridico,
  podeEditarRisco,
  onTriagemRapida,
  onAbrirModalEdicao,
  onAbrirModalArquivar,
}: RiscoOcorrenciasListProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {ocorrencias.map((item) => {
        const morosidadeGrave = item.diasEmAberto >= 730 && item.statusTriagem !== 'RESOLVIDO';
        return (
          <article
            key={item.id}
            className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ${
              item.nivelRisco === 'CRITICO'
                ? 'border-red-300'
                : item.nivelRisco === 'ALTO'
                  ? 'border-orange-200'
                  : 'border-slate-200'
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      BADGE_NIVEL[item.nivelRisco] || 'bg-slate-600 text-white'
                    }`}
                  >
                    <IconAdminRisco size={11} />
                    <span>Risco {item.nivelRisco}</span>
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {LABEL_ORIGEM[item.origem] || item.origem}
                  </span>
                  <span className="rounded-full border border-slate-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                    {item.protocolo}
                  </span>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    item.statusTriagem === 'RESOLVIDO'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.statusTriagem === 'EM_ANALISE'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {item.statusTriagem}
                </span>
              </div>

              <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                {item.natureza === 'ARQUEOLOGICO' ? (
                  <IconUrnaSambaqui size={17} className="shrink-0 text-amber-700" />
                ) : (
                  <IconAzulejoColonial size={17} className="shrink-0 text-[#0F2C3D]" />
                )}
                <span>{item.bemNome}</span>
              </h2>

              <p className="text-xs font-semibold text-slate-700">{item.titulo}</p>
              <p className="text-xs text-slate-600">{item.descricao}</p>

              {item.patologias && item.patologias.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.patologias.map((pat) => (
                    <span
                      key={pat}
                      className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-800"
                    >
                      {pat}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <IconRelogioHistorico size={12} />
                  <span>
                    Em aberto há <strong>{item.diasEmAberto}</strong> dia(s)
                  </span>
                </span>
                <span>Conservação: {item.situacaoConservacao}</span>
                {morosidadeGrave && (
                  <span className="rounded bg-red-100 px-2 py-0.5 font-bold text-red-800">
                    Pendência prolongada (&gt; 2 anos sem resolução)
                  </span>
                )}
              </div>

              {item.justificativaIntervencao && (
                <p className="rounded-lg bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700">
                  <strong>Parecer:</strong> {item.justificativaIntervencao}
                </p>
              )}
            </div>

            {/* Rodapé de Ações Estritamente por Perfil RBAC */}
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
              {isTecnico && item.statusTriagem === 'ABERTO' && (
                <button
                  type="button"
                  onClick={() => onTriagemRapida(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
                >
                  <span>Em Análise</span>
                </button>
              )}

              {podeEditarRisco && (
                <button
                  type="button"
                  onClick={() => onAbrirModalEdicao(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <IconEditar size={13} />
                  <span>{isAdmin ? 'Intervir / Elevar Risco' : 'Editar Conservação'}</span>
                </button>
              )}

              {(isTecnico || isAdmin) && item.bemId && (
                <Link
                  to={`/admin/vistorias?bemId=${encodeURIComponent(item.bemId)}&origem=${encodeURIComponent(item.origem)}&nivel=${encodeURIComponent(item.nivelRisco || 'ALTO')}&resumo=${encodeURIComponent(item.titulo)}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#0F2C3D]/30 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#0F2C3D] hover:bg-slate-100"
                >
                  <IconAdminVistorias size={13} />
                  <span>Gerar Vistoria</span>
                </Link>
              )}

              {isTecnico && item.statusTriagem !== 'RESOLVIDO' && (
                <button
                  type="button"
                  onClick={() => onAbrirModalEdicao(item, 'RESOLVIDO')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={13} />
                  <span>Resolver</span>
                </button>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onAbrirModalArquivar(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                >
                  <IconLixeira size={13} />
                  <span>Descartar Falso Alerta</span>
                </button>
              )}

              {isJuridico && (
                <Link
                  to="/admin/processos"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2C3D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163f57]"
                >
                  <IconAdminJuridico size={13} />
                  <span>Iniciar Ação / Notificação</span>
                  <IconSetaDireita size={12} />
                </Link>
              )}
            </div>
          </article>
        );
      })}

      {ocorrencias.length === 0 && (
        <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
          Nenhuma ocorrência encontrada para os filtros selecionados.
        </div>
      )}
    </div>
  );
}

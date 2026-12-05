import type { BemCulturalDTO, DiagnosticoExclusaoBemDTO } from '../../../types/dtos';
import { IconEscudoOuvidoria, IconLixeira } from '../../../components/icons/SipmaIcons';

interface ModalGovernancaExclusaoProps {
  bemParaExcluir: BemCulturalDTO | null;
  perfilUsuario?: string;
  emailUsuario?: string;
  diagnosticoExclusao: DiagnosticoExclusaoBemDTO | null;
  carregandoDiagnostico: boolean;
  justificativaExclusao: string;
  processandoAcao: boolean;
  onChangeJustificativa: (val: string) => void;
  onFechar: () => void;
  onConfirmarSoftDelete: () => void;
}

export function ModalGovernancaExclusao({
  bemParaExcluir,
  perfilUsuario,
  emailUsuario,
  diagnosticoExclusao,
  carregandoDiagnostico,
  justificativaExclusao,
  processandoAcao,
  onChangeJustificativa,
  onFechar,
  onConfirmarSoftDelete,
}: ModalGovernancaExclusaoProps) {
  if (!bemParaExcluir) return null;

  return (
    <div
      data-testid="modal-governanca-exclusao"
      className="space-y-4 rounded-2xl border-2 border-red-300 bg-red-50/90 p-5 shadow-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-red-200 pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-900">
            <IconEscudoOuvidoria size={15} />
            <span>
              Governança de Exclusão Lógica (Soft Delete) · Preservação Histórica e Jurídica
            </span>
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            {bemParaExcluir.codigo} — {bemParaExcluir.nome}
          </h2>
          <p className="text-xs text-slate-700">
            Status atual: <strong>{bemParaExcluir.status}</strong> · Ação restrita ao perfil{' '}
            <strong>{perfilUsuario}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={onFechar}
          className="text-xs font-bold text-slate-600 underline hover:text-slate-900"
        >
          Cancelar / Fechar
        </button>
      </div>

      {carregandoDiagnostico ? (
        <div className="py-4 text-xs font-semibold text-slate-700">
          Executando Passo 1: Varredura cruzada de dependências restritivas no banco de dados...
        </div>
      ) : (
        diagnosticoExclusao && (
          <div className="space-y-4">
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Passo 1: Verificação de Dependências Restritivas (Varredura Cruzada)
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-3">
                <div
                  className={`rounded-lg border p-2.5 ${
                    diagnosticoExclusao.processosJudiciaisAtivos > 0
                      ? 'border-red-300 bg-red-50 text-red-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <div className="font-bold">1. Processos Judiciais Ativos (CNJ)</div>
                  <div className="mt-0.5">
                    {diagnosticoExclusao.processosJudiciaisAtivos > 0
                      ? `❌ ${diagnosticoExclusao.processosJudiciaisAtivos} processo(s) vinculado(s)`
                      : '✓ Nenhum processo judicial ativo'}
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-2.5 ${
                    diagnosticoExclusao.atosTombamentoHomologados > 0
                      ? 'border-red-300 bg-red-50 text-red-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <div className="font-bold">2. Atos no Livro do Tombo</div>
                  <div className="mt-0.5">
                    {diagnosticoExclusao.atosTombamentoHomologados > 0
                      ? `❌ ${diagnosticoExclusao.atosTombamentoHomologados} ato(s) homologado(s)/publicado`
                      : '✓ Sem tombamento homologado'}
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-2.5 ${
                    diagnosticoExclusao.documentosComHashSha256 > 0
                      ? 'border-red-300 bg-red-50 text-red-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <div className="font-bold">3. Documentos Probatórios (SHA-256)</div>
                  <div className="mt-0.5">
                    {diagnosticoExclusao.documentosComHashSha256 > 0
                      ? `❌ ${diagnosticoExclusao.documentosComHashSha256} documento(s) com hash SHA-256`
                      : '✓ Sem documentos probatórios SHA-256'}
                  </div>
                </div>
              </div>

              {!diagnosticoExclusao.podeExcluir && (
                <div
                  role="alert"
                  className="mt-2 rounded-lg border border-red-300 bg-red-100 p-3 text-xs font-bold text-red-900"
                >
                  🚫 Bloqueio Institucional de Integridade:{' '}
                  {diagnosticoExclusao.bloqueios[0] ||
                    'Não é possível excluir um bem cultural que possui processos judiciais ou tombamentos ativos vinculados.'}
                </div>
              )}
            </div>

            {diagnosticoExclusao.podeExcluir && (
              <div className="space-y-3 rounded-xl border border-amber-300 bg-white p-4">
                <div className="text-xs leading-relaxed text-slate-700">
                  <strong>Passo 2 (Soft Delete) & Passo 3 (Trilha Append-Only):</strong> O comando{' '}
                  <code className="font-mono">DELETE</code> físico nunca é executado. O registro
                  terá seu status alterado para <strong>EXCLUIDO_ADMINISTRATIVAMENTE</strong>,
                  desaparecendo imediatamente do Portal Público e das listagens operacionais, e
                  será gravado na <strong>Trilha de Auditoria Imutável (Append-Only)</strong> com o
                  e-mail do ADMIN (<strong>{emailUsuario}</strong>), endereço IP, data/hora exata
                  e a justificativa abaixo.
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-800">
                    Justificativa Obrigatória para a Trilha de Auditoria (Append-Only):
                  </label>
                  <input
                    type="text"
                    required
                    value={justificativaExclusao}
                    onChange={(e) => onChangeJustificativa(e.target.value)}
                    placeholder="Ex: Exclusão por duplicidade com o cadastro ID 1044"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={processandoAcao || !justificativaExclusao.trim()}
                    onClick={onConfirmarSoftDelete}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
                  >
                    <IconLixeira size={14} />
                    <span>Confirmar Exclusão Lógica (Soft Delete) e Gravar Auditoria</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}


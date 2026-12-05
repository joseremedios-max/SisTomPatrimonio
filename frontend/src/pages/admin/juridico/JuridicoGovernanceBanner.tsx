import {
  IconAdminJuridico,
  IconAdminRisco,
  IconCadeado,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';

interface JuridicoGovernanceBannerProps {
  perfil: string;
  isJuridico: boolean;
  isAdmin: boolean;
  isConsultivo: boolean;
  podeVerSegredoJustica: boolean;
  totalProcessosVisiveis: number;
  totalSigilosos: number;
  totalSolicitacoesExclusao: number;
  erro: string | null;
  sucesso: string | null;
  onLimparErro: () => void;
  onLimparSucesso: () => void;
}

export function JuridicoGovernanceBanner({
  perfil,
  isJuridico,
  isAdmin,
  isConsultivo,
  podeVerSegredoJustica,
  totalProcessosVisiveis,
  totalSigilosos,
  totalSolicitacoesExclusao,
  erro,
  sucesso,
  onLimparErro,
  onLimparSucesso,
}: JuridicoGovernanceBannerProps) {
  return (
    <>
      {/* Banner Institucional de Governança RBAC e Sigilo Legal (Padrão Institucional Limpo) */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 text-slate-700 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
              <IconAdminJuridico size={20} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <IconEscudoOuvidoria size={13} />
                  <span>Credencial Ativa: {perfil}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  <IconAdminJuridico size={12} />
                  <span>Padrão CNJ Obrigatório</span>
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {isJuridico &&
                  'Procurador Jurídico (Dono Operacional): Permissão total para criar ações (padrão CNJ), atualizar movimentações/petições com SHA-256, ativar "Segredo de Justiça" e remover rascunhos sem movimentações.'}
                {isAdmin &&
                  'Administrador Geral (Auditor de Conformidade): Auditoria transversal de processos em "Segredo de Justiça", validação de permissões contra vazamento de dados e autoridade exclusiva para Exclusão Lógica (Soft Delete) com justificativa na Trilha de Auditoria.'}
                {isConsultivo &&
                  'Acesso Estritamente Consultivo e Condicional ao Sigilo: Criação, edição e remoção bloqueadas. Você visualiza apenas processos públicos (ex.: embargos ativos em bens culturais); processos em "Segredo de Justiça" são automaticamente ocultados.'}
              </p>
            </div>
          </div>

          {/* Indicadores de Sigilo e Conformidade */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                Processos Visíveis
              </span>
              <strong className="font-serif text-lg text-slate-900">
                {totalProcessosVisiveis}
              </strong>
            </div>
            {podeVerSegredoJustica && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  <IconCadeado size={11} />
                  <span>Segredo de Justiça</span>
                </span>
                <strong className="block font-serif text-lg text-slate-900">
                  {totalSigilosos}
                </strong>
              </div>
            )}
            {isAdmin && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  <IconEscudoOuvidoria size={11} />
                  <span>Solicitações Exclusão</span>
                </span>
                <strong className="block font-serif text-lg text-slate-900">
                  {totalSolicitacoesExclusao}
                </strong>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Painel Exclusivo de Auditoria Transversal de Sigilo para o ADMIN */}
      {isAdmin && (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <IconEscudoOuvidoria size={20} className="mt-0.5 shrink-0 text-amber-800" />
              <div>
                <h3 className="font-bold text-amber-950">
                  Auditoria Transversal de Conformidade e Sigilo Legal (Exclusivo ADMIN)
                </h3>
                <p className="mt-0.5 text-amber-900">
                  Você está visualizando <strong>{totalSigilosos}</strong> processo(s) classificado(s) como{' '}
                  <strong>Segredo de Justiça</strong> pela Procuradoria Jurídica. O isolamento de segurança está ativo:
                  esses autos encontram-se <strong>100% ocultos</strong> para os perfis <code>TECNICO</code>,{' '}
                  <code>CONSULTOR</code> e <code>LEITOR</code>.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-100 px-3 py-1.5 font-bold text-emerald-900">
              <IconEscudoOuvidoria size={14} />
              <span>Isolamento de Sigilo Verificado</span>
            </span>
          </div>
        </div>
      )}

      {/* Aviso de Modo Consultivo Condicional para TECNICO, CONSULTOR e LEITOR */}
      {isConsultivo && (
        <div className="mb-6 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950 shadow-sm">
          <div className="flex items-center gap-2.5">
            <IconEscudoOuvidoria size={18} className="shrink-0 text-sky-800" />
            <div>
              <strong className="font-bold">
                Modo Consultivo Condicional ({perfil}):
              </strong>{' '}
              Os botões de criação, edição, movimentação e exclusão estão bloqueados para o seu perfil. Esta listagem
              exibe apenas processos públicos de acompanhamento patrimonial (como embargos de obras). Processos sob{' '}
              <strong>Segredo de Justiça</strong> são omitidos automaticamente por determinação legal.
            </div>
          </div>
        </div>
      )}

      {erro && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <IconAdminRisco size={18} className="shrink-0 text-red-700" />
            <span>{erro}</span>
          </div>
          <button
            type="button"
            onClick={onLimparErro}
            className="rounded px-2 py-0.5 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            Fechar
          </button>
        </div>
      )}

      {sucesso && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <IconEscudoOuvidoria size={18} className="shrink-0 text-emerald-700" />
            <span>{sucesso}</span>
          </div>
          <button
            type="button"
            onClick={onLimparSucesso}
            className="rounded px-2 py-0.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            Fechar
          </button>
        </div>
      )}
    </>
  );
}

import {
  IconAdminTombamento,
  IconAzulejoColonial,
  IconCadeado,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';

type RbacBannerSectionProps = {
  perfilAtivo: string;
  isAdmin: boolean;
  isTecnico: boolean;
  podeAlterar: boolean;
};

export function RbacBannerSection({
  perfilAtivo,
  isAdmin,
  isTecnico,
  podeAlterar,
}: RbacBannerSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
            <IconAdminTombamento size={22} />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
              Matriz RBAC de Alta Criticidade Legal · Decreto-Lei nº 25/1937 &amp; Legislação Estadual
            </span>
            <h2 className="font-serif text-lg font-bold text-slate-900">
              Escopo Operacional do Perfil Ativo:{' '}
              <span className="text-[#0F2C3D]">{perfilAtivo}</span>
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${
              isAdmin
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : isTecnico
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-slate-300 bg-slate-100 text-slate-700'
            }`}
          >
            <IconCadeado size={13} />
            <span>
              {isAdmin
                ? 'ADMIN · Governança Absoluta, Homologação & Destombamento'
                : isTecnico
                  ? 'TECNICO · Instrução Processual (Em Estudo → Provisório)'
                  : `${perfilAtivo} · Modo Estritamente Consultivo (Leitura)`}
            </span>
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 text-xs md:grid-cols-3">
        <div
          className={`rounded-xl border p-3.5 ${
            isTecnico
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <IconAzulejoColonial size={15} className="text-emerald-800" />
              <span>1. Perfil TECNICO (Perito IPHAN/SECMA)</span>
            </span>
            {isTecnico && (
              <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] text-white">
                SEU PERFIL
              </span>
            )}
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            <strong>Criar &amp; Editar:</strong> Registra processos, anexa pareceres e avança fases (
            <code className="font-mono">EM_ESTUDO → EM_INSTRUCAO → PROVISORIO</code>).{' '}
            <strong>Remover (Restrito):</strong> Apenas erro de digitação inicial (
            <code className="font-mono">EM_ESTUDO</code>) ou indeferimento técnico. Bloqueado de
            remover atos <code className="font-mono">HOMOLOGADOS</code>.
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            isAdmin ? 'border-amber-300 bg-amber-50/70' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <IconEscudoOuvidoria size={15} className="text-amber-700" />
              <span>2. Perfil ADMIN (Administrador Geral SECMA)</span>
            </span>
            {isAdmin && (
              <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] text-slate-950">
                SEU PERFIL
              </span>
            )}
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            <strong>Criar &amp; Editar Irrestrito:</strong> Validador responsável por alterar a fase
            final para <code className="font-mono">HOMOLOGADO</code> com Livro do Tombo e Ato
            Normativo, tombando o bem automaticamente. <strong>Remover Irrestrito:</strong> Único
            capaz de executar o <strong>Destombamento</strong> (Soft Delete auditado com IP e
            e-mail).
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            !podeAlterar
              ? 'border-sky-300 bg-sky-50/70'
              : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <IconCadeado size={15} className="text-slate-700" />
              <span>3. Perfis JURIDICO, CONSULTOR e LEITOR</span>
            </span>
            {!podeAlterar && (
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-white">
                SEU PERFIL
              </span>
            )}
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            <strong>Bloqueio de Escrita:</strong> Totalmente bloqueados de criar, editar ou remover
            processos de tombamento; consomem os dados de forma exclusivamente consultiva.
          </p>
        </div>
      </div>
    </section>
  );
}

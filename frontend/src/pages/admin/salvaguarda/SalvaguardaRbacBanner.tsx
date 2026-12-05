import {
  IconCadeado,
  IconEscudoOuvidoria,
  IconTamborCrioula,
} from '../../../components/icons/SipmaIcons';

interface SalvaguardaRbacBannerProps {
  perfilAtivo: string;
  isAdmin: boolean;
  isTecnico: boolean;
}

export function SalvaguardaRbacBanner({
  perfilAtivo,
  isAdmin,
  isTecnico,
}: SalvaguardaRbacBannerProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B0912] to-[#0F2C3D] text-amber-300">
            <IconTamborCrioula size={22} />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
              Governança do Patrimônio Imaterial · Decreto nº 3.551/2000 &amp; Regra RN02
            </span>
            <h2 className="font-serif text-lg font-bold text-slate-900">
              Acesso Exclusivo <span className="text-[#0F2C3D]">ADMIN &amp; TECNICO</span> · Perfil
              Ativo: <span className="text-emerald-800">{perfilAtivo}</span>
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${
              isAdmin
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-emerald-300 bg-emerald-50 text-emerald-950'
            }`}
          >
            <IconCadeado size={13} />
            <span>
              {isAdmin
                ? 'ADMIN · Supervisão Estadual, Edição Irrestrita & Soft Delete Auditado'
                : 'TECNICO · Execução de Políticas Culturais, Metas & Ciclo de Vida'}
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
              <IconTamborCrioula size={15} className="text-emerald-800" />
              <span>1. Perfil TECNICO (Perito IPHAN/SECMA)</span>
            </span>
            {isTecnico && (
              <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] text-white">
                SEU PERFIL
              </span>
            )}
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            <strong>Criar:</strong> Cadastra planos em bens{' '}
            <code className="font-mono">IMATERIAL</code> iniciando com{' '}
            <code className="font-mono">PLANEJADO</code> ou{' '}
            <code className="font-mono">ATIVO</code>. <strong>Editar:</strong> Atualiza metas e muda
            status para <code className="font-mono">ATIVO</code>,{' '}
            <code className="font-mono">CONCLUIDO</code> ou{' '}
            <code className="font-mono">CANCELADO</code>. <strong>Remover (Restrito):</strong>{' '}
            Cancela via edição ou solicita remoção lógica ao ADMIN.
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
            <strong>Criar &amp; Editar Irrestrito:</strong> Oficializa planos estratégicos, supre
            vacância técnica e valida prazos de vigência e metas.{' '}
            <strong>Remover Irrestrito (Soft Delete):</strong> Exclui administrativamente testes,
            duplicidades ou erros com registro na Trilha de Auditoria.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <IconCadeado size={15} className="text-red-700" />
              <span>3. Perfis JURIDICO, CONSULTOR e LEITOR</span>
            </span>
            <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-900">
              BLOQUEADOS DA ROTA
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            Totalmente excluídos da rota <code className="font-mono">/admin/salvaguarda</code> para
            impedir que consultores externos ou procuradores manipulem metas de políticas públicas
            ou recursos de fomento imaterial.
          </p>
        </div>
      </div>
    </section>
  );
}

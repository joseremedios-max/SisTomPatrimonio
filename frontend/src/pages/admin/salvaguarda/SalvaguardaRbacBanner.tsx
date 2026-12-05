import { useState } from 'react';
import { IconCadeado, IconTamborCrioula } from '../../../components/icons/SipmaIcons';
import { formatarPerfil } from '../../../utils/formatters';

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
  const [mostrarRegras, setMostrarRegras] = useState(false);

  const resumoPerfil = isAdmin
    ? 'Acesso completo: oficializa planos de salvaguarda, acompanha metas e realiza remoção auditada.'
    : isTecnico
      ? 'Cadastro e acompanhamento de planos de salvaguarda exclusivos para bens de Patrimônio Imaterial.'
      : 'Modo consulta dos planos de salvaguarda registrados.';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B0912] to-[#0F2C3D] text-amber-300">
            <IconTamborCrioula size={18} />
          </span>
          <div className="text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900">
                Perfil ativo: {formatarPerfil(perfilAtivo)}
              </span>
              <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                Decreto nº 3.551/2000 · Exclusivo Patrimônio Imaterial
              </span>
            </div>
            <p className="mt-0.5 text-slate-600">{resumoPerfil}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMostrarRegras((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          <IconCadeado size={12} />
          <span>{mostrarRegras ? 'Ocultar permissões por perfil' : 'Ver permissões por perfil'}</span>
        </button>
      </div>

      {mostrarRegras && (
        <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 text-xs md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="font-bold text-slate-900">Técnico (IPHAN/SECMA)</p>
            <p className="mt-1 text-slate-600">
              Cria planos como <strong>Planejado</strong> ou <strong>Ativo</strong>, atualiza metas e conclui/cancela o ciclo.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="font-bold text-slate-900">Administrador Geral (SECMA)</p>
            <p className="mt-1 text-slate-600">
              Supervisiona metas e prazos de vigência e executa exclusão lógica auditada quando necessário.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="font-bold text-slate-900">Regra de Elegibilidade</p>
            <p className="mt-1 text-slate-600">
              Somente bens de natureza <strong>Imaterial</strong> podem receber planos de salvaguarda.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

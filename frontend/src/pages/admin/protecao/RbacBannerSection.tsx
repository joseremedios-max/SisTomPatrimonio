import { useState } from 'react';
import {
  IconAdminTombamento,
  IconCadeado,
} from '../../../components/icons/SipmaIcons';
import { formatarPerfil } from '../../../utils/formatters';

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
  const [mostrarRegras, setMostrarRegras] = useState(false);

  const resumoPerfil = isAdmin
    ? 'Acesso completo: registra processos, homologa no Livro do Tombo e executa destombamento auditado.'
    : isTecnico
      ? 'Instrução técnica: abre processos e avança até Provisório. A homologação definitiva no Livro é validada pela Chefia (ADMIN).'
      : 'Modo consulta: acompanha os processos e atos de proteção sem permissão de edição.';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F2C3D] text-amber-300">
            <IconAdminTombamento size={18} />
          </span>
          <div className="text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900">
                Perfil ativo: {formatarPerfil(perfilAtivo)}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                Decreto-Lei nº 25/1937 · Decreto nº 3.551/2000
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
              Abre processos, anexa pareceres e avança até <strong>Provisório</strong>. Não remove atos homologados.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="font-bold text-slate-900">Administrador Geral (SECMA)</p>
            <p className="mt-1 text-slate-600">
              Homologa atos definitivos no Livro do Tombo/Registro e realiza destombamento com auditoria.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="font-bold text-slate-900">
              {podeAlterar ? 'Demais perfis' : 'Seu nível de acesso'}
            </p>
            <p className="mt-1 text-slate-600">
              Jurídico, Consultor e Leitor consultam histórico e pareceres sem alterar fases.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

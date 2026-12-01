import { Link } from 'react-router-dom';
import { IconEscudoOuvidoria, IconSetaDireita } from '../icons/SipmaIcons';

export function OuvidoriaCta() {
  return (
    <section
      aria-label="Chamada para participação cidadã e proteção patrimonial"
      className="relative overflow-hidden bg-gradient-to-r from-[#0B1F2E] via-[#0F2C3D] to-[#123B2A] px-6 py-16 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/10 blur-2xl"
      />

      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
            <IconEscudoOuvidoria size={16} />
            <span>Cidadania &amp; Transparência Ativa</span>
          </span>
          <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            Ajude-nos a proteger nossa história. Viu algum dano a este patrimônio? Comunique aqui.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            A preservação dos casarões coloniais, sítios arqueológicos e manifestações culturais do
            Maranhão depende do olhar atento de cada cidadão. Seu relato gera protocolo imediato
            para a equipe técnica de fiscalização da SECMA e do IPHAN.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/reportar-inconsistencia"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-4 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span>Reportar Inconsistência ou Risco</span>
            <IconSetaDireita size={16} />
          </Link>
          <Link
            to="/acervo"
            className="rounded-xl border border-white/25 bg-white/5 px-5 py-4 text-sm font-semibold text-white transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            Consultar Bens Protegidos
          </Link>
        </div>
      </div>
    </section>
  );
}

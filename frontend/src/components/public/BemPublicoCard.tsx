import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../types/dtos';
import { obterMidiaCuratorial } from './culturalMedia';
import { IconPinMapa, IconSetaDireita, IconTour360 } from '../icons/SipmaIcons';

export function BemPublicoCard({
  bem,
  mostrarNaturezaNoCodigo = false,
}: {
  bem: BemCulturalPublicoDTO;
  mostrarNaturezaNoCodigo?: boolean;
}) {
  const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
  const identificador = bem.codigo || bem.id;
  const textoResumo =
    bem.resumoPublico?.trim() ||
    bem.descricao?.trim() ||
    midia.etiquetaCuradoria;
  const destaqueHistorico =
    bem.significanciaCultural?.trim() &&
    bem.significanciaCultural.trim() !== textoResumo
      ? bem.significanciaCultural.trim()
      : bem.descricao?.trim() && bem.descricao.trim() !== textoResumo
        ? bem.descricao.trim()
        : null;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div>
        <div
          className={`relative h-52 w-full overflow-hidden bg-gradient-to-br ${midia.paletaGradiente} p-5 text-white`}
        >
          <img
            src={midia.imagemCapa}
            alt={bem.nome}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/35"
          />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-white/25 bg-black/40 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-amber-300 backdrop-blur-sm">
                {mostrarNaturezaNoCodigo
                  ? `${bem.codigo} · ${bem.natureza.replace('_', ' ')}`
                  : bem.codigo}
              </span>
              {bem.status && (
                <span className="rounded-full bg-emerald-400 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-950">
                  {bem.status}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="line-clamp-1 text-xs font-medium text-slate-200">
                {bem.periodoHistorico || midia.periodoHistorico}
              </span>
              <Link
                to={`/ficha/${identificador}#visita-360`}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-sm transition hover:bg-amber-400 hover:text-slate-950"
              >
                <IconTour360 size={13} />
                <span>Imersão 360º</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-800">
            <span className="inline-flex items-center gap-1.5">
              <IconPinMapa size={14} />
              <span>Município: {bem.municipioNome ?? 'Maranhão'}</span>
            </span>
            {bem.esferaProtecao && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {bem.esferaProtecao.split('·')[0].trim()}
              </span>
            )}
          </div>

          <h2 className="mt-2 font-serif text-xl font-bold text-slate-900 group-hover:text-[#0F2C3D]">
            {bem.nome}
          </h2>

          <p className="mt-1 text-xs font-semibold text-amber-800">
            {bem.livroTombo || midia.etiquetaCuradoria}
          </p>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
            {textoResumo}
          </p>

          {destaqueHistorico && (
            <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              <strong className="font-semibold text-slate-800">Significância cultural: </strong>
              <span className="line-clamp-3">{destaqueHistorico}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-6 py-4">
        <Link
          to={`/ficha/${identificador}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#0F2C3D] transition hover:text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
        >
          <span>Ler história e ficha completa</span>
          <IconSetaDireita size={16} />
        </Link>
        <span className="text-[11px] font-semibold text-slate-600">
          {midia.cenas360.length} cenas 360º
        </span>
      </div>
    </article>
  );
}


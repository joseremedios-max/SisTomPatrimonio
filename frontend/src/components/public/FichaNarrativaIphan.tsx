import type { BemCulturalPublicoDTO } from '../../types/dtos';
import type { MidiaCuratorialBem } from './culturalMediaTypes';
import {
  IconAzulejoColonial,
  IconEscudoOuvidoria,
  IconPinMapa,
  IconRelogioHistorico,
} from '../icons/SipmaIcons';

export function FichaNarrativaIphan({
  bem,
  midia,
}: {
  bem: BemCulturalPublicoDTO;
  midia: MidiaCuratorialBem;
}) {
  const textoCompleto = (bem.descricao || bem.resumoPublico || '').trim();
  const paragrafos = textoCompleto
    ? textoCompleto.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    : ['Descrição histórica em atualização pela curadoria técnica SECMA / IPHAN.'];

  const esfera = bem.esferaProtecao || 'Federal (IPHAN) · Estadual (SECMA)';
  const livro = bem.livroTombo || midia.etiquetaCuradoria;
  const instrumento =
    bem.instrumentoProtecao || 'Legislação de Proteção ao Patrimônio Cultural';
  const periodo = bem.periodoHistorico || midia.periodoHistorico;
  const tipologia = bem.tipologia || bem.natureza.replace('_', ' ');

  return (
    <section
      id="historia-patrimonio"
      aria-label="Memória histórica e acautelamento oficial"
      className="grid gap-8 lg:grid-cols-12"
    >
      <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-8 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
          <IconAzulejoColonial size={15} />
          <span>Memória Histórica &amp; Curadoria IPHAN / SECMA</span>
        </div>

        <h2 className="mt-2 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
          História, Contexto e Caracterização
        </h2>

        <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
          {paragrafos.map((paragrafo, idx) => (
            <p key={idx}>{paragrafo}</p>
          ))}
        </div>

        {bem.significanciaCultural && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <h3 className="font-serif text-base font-bold text-amber-950">
              Por que este bem é Patrimônio Cultural
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900">
              {bem.significanciaCultural}
            </p>
          </div>
        )}
      </article>

      <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2C3D] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <IconEscudoOuvidoria size={13} />
            <span>Acautelamento Oficial</span>
          </div>

          <h3 className="mt-3 font-serif text-xl font-bold text-slate-900">
            Registro &amp; Proteção Legal
          </h3>

          <dl className="mt-4 space-y-3.5 border-t border-slate-100 pt-4 text-xs">
            <div>
              <dt className="font-semibold uppercase tracking-wider text-slate-500">
                Esfera &amp; Chancela
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">{esfera}</dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wider text-slate-500">
                Livro do Tombo / Registro
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-800">{livro}</dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wider text-slate-500">
                Instrumento de Proteção
              </dt>
              <dd className="mt-0.5 text-sm text-slate-700">{instrumento}</dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wider text-slate-500">
                Tipologia
              </dt>
              <dd className="mt-0.5 text-sm text-slate-700">{tipologia}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-slate-500">
                <IconRelogioHistorico size={12} />
                <span>Período Histórico</span>
              </dt>
              <dd className="mt-0.5 text-sm text-slate-700">{periodo}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-slate-500">
                <IconPinMapa size={12} />
                <span>Localização Administrativa</span>
              </dt>
              <dd className="mt-0.5 text-sm text-slate-700">
                {bem.municipioNome ?? 'Maranhão'} — MA
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs font-bold">
          <a
            href="#visita-360"
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#0F2C3D] px-3 py-2 text-center text-white hover:bg-emerald-900"
          >
            Ir para Visita 360º
          </a>
          <a
            href="#ficha-catalografica"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-800 hover:bg-slate-100"
          >
            Ficha do Tombo
          </a>
        </div>
      </aside>
    </section>
  );
}


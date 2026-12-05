import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bemCulturalService } from '../../services/bemCulturalService';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../types/dtos';
import { BemPublicoCard } from '../../components/public/BemPublicoCard';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import {
  IconAcervoIntegral,
  IconAzulejoColonial,
  IconFiltro,
  IconLupa,
  IconPinMapa,
  IconTamborCrioula,
  IconUrnaSambaqui,
} from '../../components/icons/SipmaIcons';

export default function AcervoPublicoPage() {
  const [busca, setBusca] = useState('');
  const [natureza, setNatureza] = useState<NaturezaBem | ''>('');
  const [bens, setBens] = useState<BemCulturalPublicoDTO[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setCarregando(true);
    const timer = window.setTimeout(() => {
      bemCulturalService
        .listarPublicos(busca, natureza || undefined)
        .then((page) => setBens(page.content))
        .catch((error: Error) => setErro(error.message))
        .finally(() => setCarregando(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [busca, natureza]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Editorial do Catálogo Geral */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071520] via-[#0F2C3D] to-[#123B2A] px-6 py-16 text-white">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="azulejo-acervo" width="72" height="72" patternUnits="userSpaceOnUse">
              <rect width="72" height="72" fill="none" stroke="#FBBF24" strokeWidth="1" />
              <circle cx="36" cy="36" r="20" fill="none" stroke="#34D399" strokeWidth="1" />
              <path d="M36 6 L46 26 L66 36 L46 46 L36 66 L26 46 L6 36 L26 26 Z" fill="none" stroke="#FBBF24" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#azulejo-acervo)" />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            <IconAcervoIntegral size={16} />
            <span>Catálogo Digital Unificado · SECMA &amp; IPHAN</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Acervo público do Maranhão
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Consulte bens materiais edificados, manifestações imateriais registradas e sítios
            arqueológicos acautelados com dossiês históricos, cartografia e visitas virtuais 360º.
          </p>

          {/* Painel de Pesquisa e Filtro de Natureza */}
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/95 p-5 text-slate-900 shadow-2xl backdrop-blur-md">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label
                  htmlFor="busca-acervo-publico"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  <IconLupa size={15} className="text-[#0F2C3D]" />
                  <span>Pesquisar bem cultural no acervo do Maranhão</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="busca-acervo-publico"
                    type="search"
                    value={busca}
                    onChange={(event) => setBusca(event.target.value)}
                    placeholder="Buscar por nome, época ou município (ex.: Centro Histórico, Tambor, Bumba, Alcântara)..."
                    aria-describedby="dica-busca-acervo"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  {busca && (
                    <button
                      type="button"
                      onClick={() => setBusca('')}
                      className="absolute right-3 rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300"
                    >
                      Limpar
                    </button>
                  )}
                </div>
                <p id="dica-busca-acervo" className="mt-1.5 text-xs text-slate-500">
                  Digite parte do nome do bem material, imaterial ou arqueológico para filtrar a galeria abaixo.
                </p>
              </div>

              <div>
                <label
                  htmlFor="filtro-natureza-acervo"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  <IconFiltro size={15} className="text-emerald-800" />
                  <span>Filtrar por Natureza</span>
                </label>
                <select
                  id="filtro-natureza-acervo"
                  value={natureza}
                  onChange={(e) => setNatureza(e.target.value as NaturezaBem | '')}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="">Todas as naturezas</option>
                  <option value="MATERIAL_EDIFICADO">Patrimônio Material Edificado</option>
                  <option value="IMATERIAL">Patrimônio Imaterial</option>
                  <option value="ARQUEOLOGICO">Sítios Arqueológicos</option>
                </select>
              </div>
            </div>

            {/* Botões Rápidos de Filtro Visual com Ícones Exclusivos */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                Acesso Rápido:
              </span>
              <button
                type="button"
                onClick={() => setNatureza('')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  natureza === ''
                    ? 'bg-[#0F2C3D] text-amber-300 shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <IconAcervoIntegral size={15} />
                <span>Todo o Acervo</span>
              </button>
              <button
                type="button"
                onClick={() => setNatureza('MATERIAL_EDIFICADO' as NaturezaBem)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  natureza === 'MATERIAL_EDIFICADO'
                    ? 'bg-[#0F2C3D] text-amber-300 shadow-sm'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <IconAzulejoColonial size={15} />
                <span>Material Edificado</span>
              </button>
              <button
                type="button"
                onClick={() => setNatureza('IMATERIAL' as NaturezaBem)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  natureza === 'IMATERIAL'
                    ? 'bg-[#0F2C3D] text-amber-300 shadow-sm'
                    : 'bg-red-50 text-red-900 hover:bg-red-100'
                }`}
              >
                <IconTamborCrioula size={15} />
                <span>Imaterial</span>
              </button>
              <button
                type="button"
                onClick={() => setNatureza('ARQUEOLOGICO' as NaturezaBem)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  natureza === 'ARQUEOLOGICO'
                    ? 'bg-[#0F2C3D] text-amber-300 shadow-sm'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                <IconUrnaSambaqui size={15} />
                <span>Arqueológico</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Galeria de Resultados */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">
            Exibindo <strong className="text-slate-900">{bens.length}</strong>{' '}
            {bens.length === 1 ? 'bem cultural homologado' : 'bens culturais homologados'}
          </p>
          <Link
            to="/#mapa-cultural"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 hover:text-emerald-950"
          >
            <IconPinMapa size={15} />
            <span>Visualizar no Mapa Cultural Interativo</span>
          </Link>
        </div>

        {erro && (
          <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {erro}
          </p>
        )}

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {bens.map((bem) => (
            <BemPublicoCard key={bem.id} bem={bem} mostrarNaturezaNoCodigo />
          ))}

          {!carregando && !erro && bens.length === 0 && (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="font-serif text-lg font-bold text-slate-800">
                Nenhum bem público encontrado para o filtro informado.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusca('');
                  setNatureza('');
                }}
                className="mt-4 rounded-xl bg-[#0F2C3D] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-900"
              >
                Restaurar catálogo completo
              </button>
            </div>
          )}
        </div>
      </section>

      <OuvidoriaCta />
    </div>
  );
}

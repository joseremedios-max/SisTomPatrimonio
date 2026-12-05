import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bemCulturalService } from '../../services/bemCulturalService';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../types/dtos';
import { BemPublicoCard } from '../../components/public/BemPublicoCard';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import {
  IconAzulejoColonial,
  IconEscudoOuvidoria,
  IconLupa,
  IconSetaDireita,
  IconTamborCrioula,
  IconUrnaSambaqui,
} from '../../components/icons/SipmaIcons';
import { CATEGORIA_THEMES } from './categoriaThemeConfig';

export default function CategoriaPublicaPage({
  natureza,
  titulo,
}: {
  natureza: NaturezaBem;
  titulo: string;
}) {
  const [bens, setBens] = useState<BemCulturalPublicoDTO[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const isImaterial = String(natureza) === 'IMATERIAL';
  const isArqueologico = String(natureza) === 'ARQUEOLOGICO';
  const tema = CATEGORIA_THEMES[natureza] ?? CATEGORIA_THEMES.MATERIAL_EDIFICADO;

  useEffect(() => {
    let ativo = true;
    bemCulturalService
      .listarPublicos(busca, natureza)
      .then((page) => {
        if (!ativo) return;
        setBens(page.content);
        setErro(null);
      })
      .catch((error: Error) => {
        if (!ativo) return;
        setBens([]);
        setErro(error.message || 'Não foi possível carregar os bens desta categoria.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [natureza, busca]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Temático por Natureza (Material Edificado, Imaterial ou Arqueológico) */}
      <section className={`relative overflow-hidden px-6 py-16 text-white ${tema.gradienteHero}`}>
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
            {isImaterial ? (
              <IconTamborCrioula size={18} />
            ) : isArqueologico ? (
              <IconUrnaSambaqui size={18} />
            ) : (
              <IconAzulejoColonial size={18} />
            )}
            <span>{tema.badge}</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {titulo}
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {tema.subtituloHero}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tema.pilares.map((pilar) => (
              <div
                key={pilar.livro}
                className="rounded-xl border border-white/15 bg-black/25 p-4 backdrop-blur-sm"
              >
                <h2 className="font-serif text-sm font-bold text-amber-300">{pilar.livro}</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{pilar.descricao}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/20 bg-white/95 px-4 py-2.5 text-slate-900 shadow-xl">
            <IconLupa size={20} className="text-[#0F2C3D]" />
            <label htmlFor="busca-categoria-publica" className="sr-only">
              Filtrar registros de {titulo}
            </label>
            <input
              id="busca-categoria-publica"
              type="search"
              value={busca}
              onChange={(e) => {
                setCarregando(true);
                setBusca(e.target.value);
              }}
              placeholder={tema.placeholderBusca}
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
            {busca && (
              <button
                type="button"
                onClick={() => {
                  setCarregando(true);
                  setBusca('');
                }}
                className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </section>

      {isArqueologico && (
        <div className="border-b border-emerald-200 bg-emerald-50/90 px-6 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-emerald-950">
            <div className="flex items-center gap-2.5">
              <IconEscudoOuvidoria size={20} className="shrink-0 text-emerald-800" />
              <span>
                <strong>Nota de Segurança Geoespacial (Lei Federal nº 3.924/1961):</strong> Para
                prevenir depredação ou coleta clandestina, as coordenadas públicas de sítios
                arqueológicos exibem referência municipal generalizada, mantendo sua história e
                significância científica abertas à sociedade.
              </span>
            </div>
            <Link
              to="/reportar-inconsistencia"
              className="inline-flex items-center gap-1.5 font-bold text-emerald-900 underline hover:text-emerald-700"
            >
              <span>Comunicar achado fortuito ou risco</span>
              <IconSetaDireita size={14} />
            </Link>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">
            Exibindo <strong className="text-slate-900">{bens.length}</strong>{' '}
            {bens.length === 1 ? 'bem acautelado nesta natureza' : 'bens acautelados nesta natureza'}
          </p>
          <Link
            to="/acervo"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F2C3D] hover:text-emerald-800"
          >
            <span>Ver catálogo completo de todas as naturezas</span>
            <IconSetaDireita size={14} />
          </Link>
        </div>

        {erro && (
          <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {erro}
          </p>
        )}

        <div className="grid gap-7 md:grid-cols-2">
          {bens.map((bem) => (
            <BemPublicoCard key={bem.id} bem={bem} />
          ))}

          {!carregando && !erro && bens.length === 0 && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
              Nenhum registro público encontrado para esta busca.
            </p>
          )}
        </div>
      </section>

      <OuvidoriaCta />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bemCulturalService } from '../../services/bemCulturalService';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../types/dtos';
import { obterMidiaCuratorial } from '../../components/public/culturalMedia';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import {
  IconEscudoOuvidoria,
  IconLupa,
  IconPinMapa,
  IconSetaDireita,
  IconTamborCrioula,
  IconTour360,
  IconUrnaSambaqui,
} from '../../components/icons/SipmaIcons';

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

  const isImaterial = String(natureza) === 'IMATERIAL';

  useEffect(() => {
    setCarregando(true);
    bemCulturalService
      .listarPublicos(busca, natureza)
      .then((page) => setBens(page.content))
      .catch(() => setBens([]))
      .finally(() => setCarregando(false));
  }, [natureza, busca]);

  const pilaresTematicos = isImaterial
    ? [
        {
          livro: 'Livro dos Saberes',
          descricao: 'Conhecimentos e modos de fazer enraizados no cotidiano das comunidades maranhenses.',
        },
        {
          livro: 'Livro das Celebrações',
          descricao: 'Rituais, festas do ciclo junino, Bumba-meu-boi, Divino Espírito Santo e cortejos.',
        },
        {
          livro: 'Formas de Expressão',
          descricao: 'Toques de Tambor de Crioula, matracas, toadas, danças de roda e artes gráficas.',
        },
        {
          livro: 'Livro dos Lugares',
          descricao: 'Terreiros, barracões de sotaques, praças e mercados de sociabilidade tradicional.',
        },
      ]
    : [
        {
          livro: 'Sambaquis Estuarinos',
          descricao: 'Montículos pré-coloniais compostos por conchas, cerâmicas e vestígios de pescadores-coletores.',
        },
        {
          livro: 'Arqueologia Histórica',
          descricao: 'Fundações coloniais, engenhos de maré e fortificações costeiras dos séculos XVII a XIX.',
        },
        {
          livro: 'Cerâmica Pré-Colonial',
          descricao: 'Tradições ceramistas amazônicas e litorâneas da Ilha do Maranhão e Baixada Maranhense.',
        },
        {
          livro: 'Sigilo Geoespacial (RN03)',
          descricao: 'Coordenadas sensíveis generalizadas para proteger jazidas não escavadas (Lei nº 3.924/1961).',
        },
      ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Temático Exclusivo (Imaterial vs. Arqueológico) */}
      <section
        className={`relative overflow-hidden px-6 py-16 text-white ${
          isImaterial
            ? 'bg-gradient-to-br from-[#2B0912] via-[#5C1624] to-[#0F2C3D]'
            : 'bg-gradient-to-br from-[#062319] via-[#0F3D2C] to-[#0B1F2E]'
        }`}
      >
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
            {isImaterial ? <IconTamborCrioula size={18} /> : <IconUrnaSambaqui size={18} />}
            <span>
              {isImaterial
                ? 'Memória Viva, Mestres & Salvaguarda Cultural'
                : 'Arqueologia, Sambaquis & Proteção Científica'}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {titulo}
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {isImaterial
              ? 'Celebrações, toques de tambor, sotaques do Bumba-meu-boi e saberes tradicionais que formam a identidade viva do povo maranhense, acompanhados por Planos de Salvaguarda.'
              : 'Sítios pré-coloniais, sambaquis da bacia do Bacanga e vestígios materiais protegidos pela legislação federal com curadoria científica do IPHAN e da SECMA.'}
          </p>

          {/* Pilares / Livros de Registro ou Estratigrafia */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pilaresTematicos.map((pilar) => (
              <div
                key={pilar.livro}
                className="rounded-xl border border-white/15 bg-black/25 p-4 backdrop-blur-sm"
              >
                <h2 className="font-serif text-sm font-bold text-amber-300">{pilar.livro}</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{pilar.descricao}</p>
              </div>
            ))}
          </div>

          {/* Barra de Busca Temática */}
          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/20 bg-white/95 px-4 py-2.5 text-slate-900 shadow-xl">
            <IconLupa size={20} className="text-[#0F2C3D]" />
            <label htmlFor="busca-categoria-publica" className="sr-only">
              Filtrar registros de {titulo}
            </label>
            <input
              id="busca-categoria-publica"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={
                isImaterial
                  ? 'Buscar manifestação imaterial (ex.: Tambor de Crioula, Bumba-meu-boi)...'
                  : 'Buscar sítio arqueológico ou município (ex.: Sambaqui, Bacanga, São Luís)...'
              }
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Aviso Legal de Sigilo Arqueológico (exclusivo na página de Arqueologia) */}
      {!isImaterial && (
        <div className="border-b border-emerald-200 bg-emerald-50/90 px-6 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-emerald-950">
            <div className="flex items-center gap-2.5">
              <IconEscudoOuvidoria size={20} className="text-emerald-800 shrink-0" />
              <span>
                <strong>Nota de Segurança Geoespacial (Lei Federal nº 3.924/1961):</strong> Para
                prevenir depredação ou coleta clandestina, as coordenadas públicas de sítios
                arqueológicos exibem a referência municipal generalizada.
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

      {/* Listagem Curatorial */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-7 md:grid-cols-2">
          {bens.map((bem) => {
            const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
            const identificador = bem.codigo || bem.id;

            return (
              <article
                key={bem.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  <div
                    className={`relative h-52 w-full overflow-hidden bg-gradient-to-br ${midia.paletaGradiente} p-6 text-white`}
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
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1 font-mono text-xs font-bold text-amber-300 backdrop-blur-sm">
                          {bem.codigo}
                        </span>
                        {bem.status && (
                          <span className="rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-bold uppercase text-slate-950">
                            {bem.status}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-200">{midia.periodoHistorico}</span>
                        <Link
                          to={`/ficha/${identificador}#visita-360`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 backdrop-blur-sm transition hover:bg-amber-400 hover:text-slate-950"
                        >
                          <IconTour360 size={14} />
                          <span>Imersão 360º</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <IconPinMapa size={14} />
                      <span>Município: {bem.municipioNome ?? 'Maranhão'}</span>
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-bold text-slate-900">
                      {bem.nome}
                    </h2>

                    <p className="mt-1 text-xs font-semibold text-amber-800">
                      {midia.etiquetaCuradoria}
                    </p>

                    {bem.resumoPublico && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {bem.resumoPublico}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
                  <Link
                    to={`/ficha/${identificador}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0F2C3D] hover:text-emerald-800"
                  >
                    <span>Ver ficha pública completa</span>
                    <IconSetaDireita size={16} />
                  </Link>
                  <span className="text-xs font-medium text-slate-500">{midia.duracaoVisitaVirtual}</span>
                </div>
              </article>
            );
          })}

          {!carregando && bens.length === 0 && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
              Nenhum registro público encontrado.
            </p>
          )}
        </div>
      </section>

      <OuvidoriaCta />
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconLupa, IconSetaDireita } from '../icons/SipmaIcons';

interface HeroSectionProps {
  busca: string;
  onBuscaChange: (termo: string) => void;
  totalAcervo?: number | null;
}

const SUGESTOES_RAPIDAS = [
  { label: 'Centro Histórico de São Luís', query: 'Centro Histórico' },
  { label: 'Tambor de Crioula', query: 'Tambor' },
  { label: 'Ruínas de Alcântara', query: 'Alcântara' },
  { label: 'Bumba-meu-boi', query: 'Bumba' },
  { label: 'Sítios Arqueológicos', query: 'Arqueológico' },
];

export function HeroSection({ busca, onBuscaChange, totalAcervo }: HeroSectionProps) {
  const navigate = useNavigate();
  const [focado, setFocado] = useState(false);

  const handleInputChange = (valor: string) => {
    console.log('[SIP-MA Busca Cultural]:', valor);
    onBuscaChange(valor);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    console.log('[SIP-MA Submissão de Busca]:', busca);
    const secaoDestaques = document.getElementById('secao-destaques');
    if (secaoDestaques) {
      secaoDestaques.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/acervo');
    }
  };

  return (
    <section
      aria-label="Vitrine principal do Patrimônio Cultural do Maranhão"
      className="relative flex min-h-[82vh] w-full items-center justify-center overflow-hidden bg-[#071520] px-6 py-20 text-white"
    >
      {/* Vídeo de Fundo em Loop Silencioso (Passo 4: <video muted autoPlay loop>) */}
      <video
        aria-hidden="true"
        data-testid="hero-background-video"
        src="/mock-media/bumba-boi-loop.mp4"
        poster="/mock-media/casarao.jpg"
        autoPlay
        muted
        loop
        playsInline
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
      />

      {/* Fundo Artístico de Azulejaria Colonial & Iluminação Cinematográfica (Estilo Google Arts & Culture) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.18),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(16,185,129,0.18),transparent_50%),linear-gradient(135deg,#071520_0%,#0F2C3D_52%,#123B2A_100%)]"
      />

      {/* Malha Geométrica de Azulejo Colonial Português em SVG */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="azulejo-sipma" width="80" height="80" patternUnits="userSpaceOnUse">
            <rect width="80" height="80" fill="none" stroke="#FBBF24" strokeWidth="1" />
            <circle cx="40" cy="40" r="24" fill="none" stroke="#FBBF24" strokeWidth="1" />
            <path
              d="M40 0 L52 28 L80 40 L52 52 L40 80 L28 52 L0 40 L28 28 Z"
              fill="none"
              stroke="#34D399"
              strokeWidth="0.9"
            />
            <circle cx="0" cy="0" r="10" fill="none" stroke="#FBBF24" strokeWidth="0.8" />
            <circle cx="80" cy="0" r="10" fill="none" stroke="#FBBF24" strokeWidth="0.8" />
            <circle cx="0" cy="80" r="10" fill="none" stroke="#FBBF24" strokeWidth="0.8" />
            <circle cx="80" cy="80" r="10" fill="none" stroke="#FBBF24" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#azulejo-sipma)" />
      </svg>

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300 backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          Acervo Digital &amp; Visitas Virtuais · SECMA &amp; IPHAN-MA
        </div>

        <h1 className="mt-6 font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
          Descubra o Patrimônio Vivo do{' '}
          <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-300 bg-clip-text text-transparent">
            Maranhão
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Explore séculos de arquitetura colonial azulejada, rodas de Tambor de Crioula, sotaques do
          Bumba-meu-boi e sítios arqueológicos através de coleções curadas, mapas culturais e
          experiências imersivas em 360º.
        </p>

        {/* Barra de Busca Semântica Centralizada */}
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="Pesquisa semântica no acervo cultural"
          className={`mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-2xl border p-2 transition-all duration-200 sm:flex-row sm:items-center ${
            focado
              ? 'border-amber-400 bg-white shadow-[0_0_40px_rgba(251,191,36,0.25)]'
              : 'border-white/20 bg-white/95 shadow-2xl'
          }`}
        >
          <div className="flex flex-1 items-center gap-3 px-4 py-2">
            <span aria-hidden="true" className="text-[#0F2C3D]">
              <IconLupa size={22} />
            </span>
            <label htmlFor="hero-busca-cultural" className="sr-only">
              O que você quer explorar no Maranhão hoje?
            </label>
            <input
              id="hero-busca-cultural"
              type="search"
              value={busca}
              onFocus={() => setFocado(true)}
              onBlur={() => setFocado(false)}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="O que você quer explorar no Maranhão hoje? (ex.: Alcântara, Tambor, Azulejos...)"
              className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            {busca && (
              <button
                type="button"
                onClick={() => handleInputChange('')}
                className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Limpar
              </button>
            )}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-amber-500 sm:w-auto"
            >
              <span>Explorar Acervo</span>
              <IconSetaDireita size={16} />
            </button>
          </div>
        </form>

        {/* Sugestões Rápidas (Estilo Europeana / Google Arts) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Descobertas rápidas:</span>
          {SUGESTOES_RAPIDAS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleInputChange(item.query)}
              className={`rounded-full border px-3.5 py-1 font-medium transition ${
                busca.toLowerCase() === item.query.toLowerCase()
                  ? 'border-amber-400 bg-amber-400 text-slate-950 font-bold'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:border-amber-400/50 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Indicadores Institucionais Sóbrios (Estilo UBS / IPHAN) */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 border-t border-white/10 pt-8 text-left sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm">
            <p className="font-serif text-2xl font-bold text-amber-400">
              {totalAcervo ?? 5}
            </p>
            <p className="mt-0.5 text-xs text-slate-300">Coleções e Monumentos Publicados</p>
          </div>
          <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm">
            <p className="font-serif text-2xl font-bold text-emerald-400">360º</p>
            <p className="mt-0.5 text-xs text-slate-300">Visitas Virtuais e Inspeção Cultural</p>
          </div>
          <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm">
            <p className="font-serif text-2xl font-bold text-sky-300">217</p>
            <p className="mt-0.5 text-xs text-slate-300">Municípios no Mapeamento Territorial</p>
          </div>
          <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm">
            <p className="font-serif text-2xl font-bold text-amber-200">UNESCO &amp; IPHAN</p>
            <p className="mt-0.5 text-xs text-slate-300">Chancelas e Salvaguarda Oficial</p>
          </div>
        </div>
      </div>
    </section>
  );
}

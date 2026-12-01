import type { ReactNode } from 'react';
import type { NaturezaBem } from '../../types/dtos';
import {
  IconAcervoIntegral,
  IconAzulejoColonial,
  IconSetaDireita,
  IconTamborCrioula,
  IconUrnaSambaqui,
} from '../icons/SipmaIcons';

interface CategoriaNavProps {
  naturezaAtiva: NaturezaBem | '';
  onSelecionarNatureza: (natureza: NaturezaBem | '') => void;
}

const CATEGORIAS: {
  id: NaturezaBem | '';
  titulo: string;
  subtitulo: string;
  descricao: string;
  icone: ReactNode;
  corBorda: string;
  corBadge: string;
}[] = [
  {
    id: 'MATERIAL_EDIFICADO',
    titulo: 'Material Edificado',
    subtitulo: 'Arquitetura & Conjuntos Urbanos',
    descricao:
      'Sobrados azulejados da Praia Grande, igrejas seculares, fortificações e ruínas coloniais de Alcântara.',
    icone: <IconAzulejoColonial size={28} />,
    corBorda: 'hover:border-amber-500',
    corBadge: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  {
    id: 'IMATERIAL',
    titulo: 'Patrimônio Imaterial',
    subtitulo: 'Saberes, Celebrações & Mestres',
    descricao:
      'Rodas de Tambor de Crioula, sotaques do Bumba-meu-boi, festas divinas e ofícios tradicionais vivos.',
    icone: <IconTamborCrioula size={28} />,
    corBorda: 'hover:border-red-600',
    corBadge: 'bg-red-50 text-red-900 border-red-200',
  },
  {
    id: 'ARQUEOLOGICO',
    titulo: 'Sítios Arqueológicos',
    subtitulo: 'Memória Pré-Colonial & Sambaquis',
    descricao:
      'Vestígios malacológicos, cerâmicas estuarinas e sítios protegidos pela Lei Federal nº 3.924/1961.',
    icone: <IconUrnaSambaqui size={28} />,
    corBorda: 'hover:border-emerald-600',
    corBadge: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  },
  {
    id: '',
    titulo: 'Acervos & Visão Integral',
    subtitulo: 'Todas as Tipologias Culturais',
    descricao:
      'Explore simultaneamente todo o inventário público, dossiês históricos e roteiros com visita virtual 360º.',
    icone: <IconAcervoIntegral size={28} />,
    corBorda: 'hover:border-sky-700',
    corBadge: 'bg-sky-50 text-sky-900 border-sky-200',
  },
];

export function CategoriaNav({ naturezaAtiva, onSelecionarNatureza }: CategoriaNavProps) {
  return (
    <section
      aria-label="Navegação por Natureza do Patrimônio"
      className="mx-auto max-w-7xl px-6 py-16"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Taxonomia do Patrimônio Cultural
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold text-slate-900">
            Navegue pelas Naturezas do Acervo
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-600">
          Selecione uma dimensão patrimonial para filtrar dinamicamente as coleções em destaque e a
          cartografia cultural abaixo.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIAS.map((cat) => {
          const selecionado = naturezaAtiva === cat.id;
          return (
            <button
              key={cat.titulo}
              type="button"
              aria-pressed={selecionado}
              onClick={() => onSelecionarNatureza(cat.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 ${
                selecionado
                  ? 'border-[#0F2C3D] bg-[#0F2C3D] text-white shadow-xl -translate-y-1'
                  : `border-slate-200 bg-white text-slate-900 shadow-sm hover:-translate-y-1 hover:shadow-md ${cat.corBorda}`
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                      selecionado
                        ? 'bg-amber-400/20 text-amber-300'
                        : 'bg-slate-100 text-[#0F2C3D] group-hover:bg-amber-50 group-hover:text-amber-700'
                    }`}
                  >
                    {cat.icone}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                      selecionado
                        ? 'border-amber-400/50 bg-amber-400 text-slate-950'
                        : cat.corBadge
                    }`}
                  >
                    {selecionado ? 'Filtro Ativo' : 'Explorar'}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-xl font-bold">{cat.titulo}</h3>
                <p
                  className={`mt-0.5 text-xs font-semibold ${
                    selecionado ? 'text-amber-300' : 'text-emerald-800'
                  }`}
                >
                  {cat.subtitulo}
                </p>
                <p
                  className={`mt-3 text-xs leading-relaxed ${
                    selecionado ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {cat.descricao}
                </p>
              </div>

              <div
                className={`mt-6 flex items-center justify-between border-t pt-3 text-xs font-bold ${
                  selecionado
                    ? 'border-white/15 text-amber-300'
                    : 'border-slate-100 text-slate-800 group-hover:text-emerald-800'
                }`}
              >
                <span>{selecionado ? 'Exibindo esta categoria' : 'Filtrar vitrine e mapa'}</span>
                <IconSetaDireita size={16} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../types/dtos';
import { obterMidiaCuratorial } from './culturalMedia';
import { IconPinMapa, IconSetaDireita, IconTour360 } from '../icons/SipmaIcons';

interface DestaquesProps {
  bens: BemCulturalPublicoDTO[];
  carregando?: boolean;
  onSelecionarExposicao?: (termo: string) => void;
}

const EXPOSICOES_CURADAS = [
  {
    id: 'caminhos-bumba',
    categoria: 'Exposição Virtual · UNESCO',
    titulo: 'Caminhos e Sotaques do Bumba-meu-boi',
    resumo:
      'Da matraca da Ilha à zabumba de Guimarães: conheça a engenharia artesanal dos barracões, os bordados em canutilho e os mestres cantadores.',
    filtro: 'Bumba',
    gradiente: 'from-[#1E3A8A] via-[#1E1B4B] to-[#7F1D1D]',
    destaqueTag: '5 Sotaques Documentados',
  },
  {
    id: 'heranca-alcantara',
    categoria: 'Dossiê Arquitetônico · Séc. XVII',
    titulo: 'A Herança Colonial Atlântica de Alcântara',
    resumo:
      'Um mergulho em 360º pelo Largo de São Matias, Pelourinho e sobrados de cantaria de lioz que testemunham quatro séculos de história.',
    filtro: 'Alcântara',
    gradiente: 'from-[#334155] via-[#1E293B] to-[#7C2D12]',
    destaqueTag: 'Visita Virtual 360º Disponível',
  },
  {
    id: 'mestres-tambor',
    categoria: 'Salvaguarda Viva · IPHAN & SECMA',
    titulo: 'Mestres da Parelha e Rodas de Tambor de Crioula',
    resumo:
      'A ancestralidade afro-maranhense na afinação a fogo dos tambores, na punga das coreiras e na devoção a São Benedito.',
    filtro: 'Tambor',
    gradiente: 'from-[#451A03] via-[#78350F] to-[#064E3B]',
    destaqueTag: 'Paisagem Sonora Inclusa',
  },
];

export function Destaques({ bens, carregando = false, onSelecionarExposicao }: DestaquesProps) {
  return (
    <div id="secao-destaques" className="bg-white py-16 border-y border-slate-200/80">
      <div className="mx-auto max-w-7xl px-6 space-y-16">
        {/* Bloco 1: Coleções em Destaque (Carregadas dinamicamente do Spring Boot) */}
        <section aria-label="Bens culturais em destaque no acervo">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Curadoria Oficial · Acervo Vivo
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-slate-900">
                Em Destaque no Patrimônio Maranhense
              </h2>
            </div>
            <Link
              to="/acervo"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0F2C3D] hover:text-emerald-800"
            >
              <span>Ver catálogo completo ({bens.length} itens exibidos)</span>
              <IconSetaDireita size={16} />
            </Link>
          </div>

          {carregando ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 p-6"
                />
              ))}
            </div>
          ) : bens.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
              <p className="font-serif text-lg font-semibold text-slate-800">
                Nenhum bem cultural encontrado para o filtro selecionado.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Experimente limpar o termo de busca ou selecionar outra natureza patrimonial.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {bens.map((bem) => {
                const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
                const rotaFicha = `/ficha/${bem.codigo || bem.id}`;
                return (
                  <article
                    key={bem.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    {/* Header Visual estilo Museu Digital com Fotografia Real do Acervo */}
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
                        className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/35"
                      />

                      <div className="relative z-10 flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-white/25 bg-black/30 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-amber-300 backdrop-blur-sm">
                            {bem.codigo}
                          </span>
                          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                            {bem.status ?? 'PUBLICADO'}
                          </span>
                        </div>

                        <div>
                          <span className="inline-block rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                            {bem.esferaProtecao ? bem.esferaProtecao.split('·')[0].trim() : midia.etiquetaCuradoria}
                          </span>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-200 font-medium">
                            <IconPinMapa size={13} className="text-amber-300" />
                            <span>{bem.municipioNome ?? 'Maranhão'} · {bem.periodoHistorico || midia.periodoHistorico}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Corpo Editorial do Card */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
                          {bem.livroTombo || bem.natureza.replace('_', ' ')}
                        </span>
                        <h3 className="mt-1 font-serif text-xl font-bold text-slate-900 group-hover:text-[#0F2C3D]">
                          {bem.nome}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-700 line-clamp-3">
                          {bem.resumoPublico ||
                            bem.descricao ||
                            'Bem cultural integrante do inventário oficial de proteção e salvaguarda do Estado do Maranhão.'}
                        </p>
                        {bem.significanciaCultural && bem.significanciaCultural !== bem.resumoPublico && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            <strong className="text-slate-800">Relevância: </strong>
                            {bem.significanciaCultural}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-900">
                            <IconTour360 size={15} />
                            <span>{midia.duracaoVisitaVirtual}</span>
                          </span>
                          {midia.possuiAudioCultural && (
                            <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                              Áudio Cultural
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            to={rotaFicha}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                          >
                            <span>Explorar História &amp; Tour 360º</span>
                            <IconSetaDireita size={15} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Bloco 2: Exposições Virtuais e Narrativas (Storytelling estilo Google Arts & Culture) */}
        <section aria-label="Exposições virtuais e narrativas temáticas" className="pt-4">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
              Storytelling &amp; Memória Coletiva
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-slate-900">
              Exposições Virtuais Curadas
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Mais do que coordenadas geográficas, nosso patrimônio é feito de histórias humanas,
              técnicas construtivas e celebrações seculares.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {EXPOSICOES_CURADAS.map((exp) => (
              <div
                key={exp.id}
                className={`flex flex-col justify-between rounded-2xl bg-gradient-to-br ${exp.gradiente} p-7 text-white shadow-lg`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      {exp.categoria}
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      {exp.destaqueTag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-bold leading-snug">{exp.titulo}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">{exp.resumo}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelecionarExposicao?.(exp.filtro)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                  >
                    <span>Filtrar Coleção Relacionada</span>
                    <IconSetaDireita size={14} />
                  </button>
                  <Link
                    to="/acervo"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-200 underline hover:text-white"
                  >
                    <span>Abrir Catálogo</span>
                    <IconSetaDireita size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

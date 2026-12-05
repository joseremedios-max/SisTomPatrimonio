import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { bemCulturalService } from '../../services/bemCulturalService';
import type { BemCulturalPublicoDTO } from '../../types/dtos';
import type { DossiePublicoDTO } from '../../types/publicDossier';
import { obterMidiaCuratorial } from '../../components/public/culturalMedia';
const VisitaVirtual360 = lazy(() =>
  import('../../components/public/VisitaVirtual360').then((m) => ({
    default: m.VisitaVirtual360,
  }))
);
import {
  ImagemCuratorialComFallback,
  PlayerAudioImaterial,
  SecaoVideoPatrimonial,
} from '../../components/public/MultimidiaPatrimonial';
import { FichaNarrativaIphan } from '../../components/public/FichaNarrativaIphan';
import { FichaDossieInstitucional } from '../../components/public/FichaDossieInstitucional';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import {
  IconAzulejoColonial,
  IconEscudoOuvidoria,
  IconPinMapa,
  IconRedeSinal,
  IconRelogioHistorico,
  IconSetaEsquerda,
  LogoGovernoMaranhao,
  LogoIphan,
  LogoSecma,
  LogoUnescoPatrimonio,
} from '../../components/icons/SipmaIcons';

export default function FichaPublicaPage() {
  const { id } = useParams<{ id: string }>();
  const { hash } = useLocation();
  const [bem, setBem] = useState<BemCulturalPublicoDTO | null>(null);
  const [dossie, setDossie] = useState<DossiePublicoDTO | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string | null>(null);
  const [simulandoRedeLenta, setSimulandoRedeLenta] = useState<boolean>(false);
  const mostrarSimuladorRede =
    import.meta.env.DEV || new URLSearchParams(window.location.search).get('debug') === '1';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    if (!id) return;
    setCarregando(true);
    setErro(null);
    bemCulturalService
      .buscarDossiePublico(id)
      .then((dados) => {
        const protPrincipal = dados.protecoes?.[0];
        const bemEnriquecido: BemCulturalPublicoDTO = protPrincipal
          ? {
              ...dados.bem,
              livroTombo: protPrincipal.livroTombo || dados.bem.livroTombo,
              instrumentoProtecao: protPrincipal.atoNormativo || dados.bem.instrumentoProtecao,
              esferaProtecao: protPrincipal.esfera || dados.bem.esferaProtecao,
            }
          : dados.bem;
        setBem(bemEnriquecido);
        setDossie(dados);
        if (!hash) {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        }
      })
      .catch(() =>
        bemCulturalService
          .buscarPublico(id)
          .then((dados) => setBem(dados))
          .catch((error: Error) => setErro(error.message))
      )
      .finally(() => setCarregando(false));
  }, [id, hash]);

  useEffect(() => {
    if (!bem || !hash) return;
    const targetId = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [bem, hash]);

  const midia = obterMidiaCuratorial(bem?.codigo, bem?.natureza, bem?.nome);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {carregando && !bem && !erro && (
        <div className="bg-gradient-to-br from-[#0b1829] via-[#132a46] to-[#1e3a5f] px-6 py-20 text-white">
          <div className="mx-auto max-w-7xl animate-pulse space-y-5">
            <div className="h-6 w-48 rounded-full bg-white/15" />
            <div className="h-12 w-2/3 rounded-xl bg-white/20" />
            <div className="h-20 max-w-2xl rounded-xl bg-white/10" />
          </div>
        </div>
      )}

      {erro && (
        <div className="mx-auto max-w-5xl px-6 py-10">
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {erro}
          </p>
        </div>
      )}

      {bem && (
        <>
          {/* Hero Editorial do Bem Cultural (Estilo Museu Digital) */}
          <header
            className={`relative overflow-hidden bg-gradient-to-br ${midia.paletaGradiente} px-6 py-16 text-white`}
          >
            <img
              src={midia.imagemCapa}
              alt={bem.nome}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/50"
            />
            <div className="relative z-10 mx-auto max-w-7xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/acervo"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <IconSetaEsquerda size={14} />
                    <span>Acervo Público</span>
                  </Link>
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                    {bem.natureza.replace('_', ' ')}
                  </span>
                  <span className="font-mono text-xs text-slate-300">Tombo/Código: {bem.codigo}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Botão de Teste de Rede Lenta (habilitado em DEV ou via ?debug=1) */}
                  {mostrarSimuladorRede && (
                    <button
                      type="button"
                      data-testid="btn-simular-rede-lenta"
                      aria-pressed={simulandoRedeLenta}
                      onClick={() => setSimulandoRedeLenta((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                        simulandoRedeLenta
                          ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                          : 'border-white/25 bg-black/25 text-amber-200 hover:bg-white/15'
                      }`}
                    >
                      <IconRedeSinal size={14} />
                      <span>
                        {simulandoRedeLenta
                          ? 'Simulação 3G Ativa (Exibindo Skeletons)'
                          : 'Testar Rede Lenta (3G Skeletons)'}
                      </span>
                    </button>
                  )}

                  {bem.status && (
                    <span className="rounded-full bg-emerald-400 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-950">
                      Status Legal: {bem.status}
                    </span>
                  )}
                </div>
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
                {bem.nome}
              </h1>

              <p className="max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {bem.resumoPublico || bem.descricao || 'Sem descrição pública.'}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <IconAzulejoColonial size={15} className="text-amber-300" />
                  <span>{bem.livroTombo || midia.etiquetaCuradoria}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconRelogioHistorico size={14} className="text-amber-200" />
                  <span>{bem.periodoHistorico || midia.periodoHistorico}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <IconPinMapa size={14} className="text-emerald-300" />
                  <span>Município: {bem.municipioNome ?? 'Maranhão'}</span>
                </span>
              </div>
            </div>
          </header>

          {/* Conteúdo Imersivo Principal */}
          <div className="mx-auto max-w-7xl space-y-12 px-6 py-12">
            {/* 0. História, Contexto e Acautelamento Oficial (Padrão IPHAN / SECMA) */}
            <FichaNarrativaIphan bem={bem} midia={midia} />

            {/* 0.1. Atos de Proteção, Linha do Tempo, Salvaguarda e Documentos do Banco */}
            {dossie && <FichaDossieInstitucional dossie={dossie} />}
            {/* 1. Player de Áudio Condicional (PASSO 3: Surge APENAS se midia.audioReferencia existir, ex.: IMATERIAL) */}
            <PlayerAudioImaterial
              audioReferencia={midia.audioReferencia}
              simulandoRedeLenta={simulandoRedeLenta}
            />

            {/* 2. Visita Virtual 360º Interativa com Isolamento de Scroll (PASSO 4) */}
            <Suspense
              fallback={
                <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
              }
            >
              <VisitaVirtual360
                nomeBem={bem.nome}
                midia={midia}
                simulandoRedeLenta={simulandoRedeLenta}
              />
            </Suspense>

            {/* 3. Vídeo Nativo (<video controls muted autoPlay>) vs. Iframe Embed (PASSO 4) */}
            <SecaoVideoPatrimonial
              videoReferencia={midia.videoReferencia}
              simulandoRedeLenta={simulandoRedeLenta}
            />

            {/* 4. Galeria de Imagens com Teste de Fallback onError -> LogoGovernoPlaceholder (PASSO 2) */}
            <section aria-label="Galeria de detalhes e narrativa histórica">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                    Mosaico Visual &amp; Resiliência Multimídia
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
                    Detalhes Arquitetônicos e Culturais
                  </h2>
                </div>
                <span className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                  Inclui validação automática <code className="font-mono text-[#0F2C3D]">onError</code> para URLs indisponíveis
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {midia.galeriaHistorica.map((item, idx) => (
                  <ImagemCuratorialComFallback
                    key={item.titulo}
                    indice={idx}
                    urlImagem={item.urlImagem}
                    titulo={item.titulo}
                    legenda={item.legenda}
                    simulandoRedeLenta={simulandoRedeLenta}
                  />
                ))}
              </div>
            </section>

            {/* 5. Metadados Catalográficos (Padrão IPHAN / SECMA) */}
            <article id="ficha-catalografica" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  Ficha Catalográfica Oficial
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <LogoGovernoMaranhao size={28} />
                  <LogoSecma size={28} />
                  <LogoIphan size={28} />
                  <LogoUnescoPatrimonio size={28} />
                </div>
              </div>
              <dl className="mt-6 grid gap-6 border-t border-slate-200 pt-6 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="font-semibold text-slate-900">Código de Tombo / Registro</dt>
                  <dd className="mt-1 font-mono font-bold text-emerald-900">{bem.codigo}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Município</dt>
                  <dd className="mt-1">{bem.municipioNome ?? 'Maranhão'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Natureza Patrimonial</dt>
                  <dd className="mt-1">{bem.natureza.replace('_', ' ')}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Chancela Institucional</dt>
                  <dd className="mt-1">{bem.status ?? 'PUBLICADO'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Esfera de Proteção</dt>
                  <dd className="mt-1">{bem.esferaProtecao || 'IPHAN · SECMA'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Livro do Tombo / Registro</dt>
                  <dd className="mt-1">{bem.livroTombo || midia.etiquetaCuradoria}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Instrumento Legal</dt>
                  <dd className="mt-1">{bem.instrumentoProtecao || 'Acautelamento Oficial'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">Período / Tipologia</dt>
                  <dd className="mt-1">
                    {bem.periodoHistorico || midia.periodoHistorico}
                    {bem.tipologia ? ` · ${bem.tipologia}` : ''}
                  </dd>
                </div>
                {bem.latitude !== undefined && bem.longitude !== undefined && (
                  <div className="border-t border-slate-100 pt-4 sm:col-span-2 lg:col-span-4">
                    <dt className="font-semibold text-slate-900">
                      Coordenadas Públicas (SIRGAS 2000 / EPSG:4326)
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-slate-600">
                      Lat: {bem.latitude} | Lng: {bem.longitude}
                      {bem.natureza === 'ARQUEOLOGICO' && (
                        <span className="ml-2 inline-block rounded bg-amber-100 px-2.5 py-0.5 font-sans text-xs font-semibold text-amber-900">
                          Coordenada generalizada (Proteção Arqueológica — Lei nº 3.924/1961)
                        </span>
                      )}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                <Link
                  to="/acervo"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0F2C3D] px-5 py-2.5 text-sm font-bold text-[#0F2C3D] hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <IconSetaEsquerda size={15} />
                  <span>Voltar ao acervo público</span>
                </Link>
                <Link
                  to="/reportar-inconsistencia"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  <IconEscudoOuvidoria size={16} />
                  <span>Viu algum dano a este patrimônio? Comunique aqui</span>
                </Link>
              </div>
            </article>
          </div>

          <OuvidoriaCta />
        </>
      )}
    </div>
  );
}

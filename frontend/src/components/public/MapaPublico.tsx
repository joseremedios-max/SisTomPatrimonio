import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, type PublicMapMarker } from '../map/MapContainer';
import {
  IconAcervoIntegral,
  IconAzulejoColonial,
  IconPinMapa,
  IconSetaDireita,
  IconTamborCrioula,
  IconTour360,
  IconUrnaSambaqui,
} from '../icons/SipmaIcons';

interface MapaPublicoProps {
  markers: PublicMapMarker[];
  total: number | null;
}

const ROTEIROS_SUGERIDOS: Array<{
  id: string;
  titulo: string;
  subtitulo: string;
  filtroNatureza: string;
  icone: ReactNode;
}> = [
  {
    id: 'todos',
    titulo: 'Todos os Pontos Culturais',
    subtitulo: 'Visão integrada de São Luís e Alcântara',
    filtroNatureza: '',
    icone: <IconAcervoIntegral size={14} />,
  },
  {
    id: 'rota-colonial',
    titulo: 'Rota Colonial Atlântica',
    subtitulo: 'Praia Grande (São Luís) · Largo da Matriz (Alcântara)',
    filtroNatureza: 'MATERIAL_EDIFICADO',
    icone: <IconAzulejoColonial size={14} />,
  },
  {
    id: 'circuito-imaterial',
    titulo: 'Circuito Saberes & Tambores',
    subtitulo: 'Tambor de Crioula e Complexo do Bumba-meu-boi',
    filtroNatureza: 'IMATERIAL',
    icone: <IconTamborCrioula size={14} />,
  },
  {
    id: 'rota-arqueologia',
    titulo: 'Eixo Estuarino Pré-Colonial',
    subtitulo: 'Sítios Arqueológicos com Coordenadas Protegidas',
    filtroNatureza: 'ARQUEOLOGICO',
    icone: <IconUrnaSambaqui size={14} />,
  },
];

export function MapaPublico({ markers, total }: MapaPublicoProps) {
  const [roteiroAtivo, setRoteiroAtivo] = useState('todos');

  const roteiroObj = ROTEIROS_SUGERIDOS.find((r) => r.id === roteiroAtivo) ?? ROTEIROS_SUGERIDOS[0];

  const markersFiltrados = roteiroObj.filtroNatureza
    ? markers.filter((m) => (m.description || '').includes(roteiroObj.filtroNatureza))
    : markers;

  return (
    <section
      id="secao-mapa-cultural"
      aria-label="Cartografia Cultural e Roteiros do Maranhão"
      className="mx-auto max-w-7xl px-6 py-16"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Geografia Cultural · PostGIS SIRGAS 2000
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold text-slate-900">
            Mapa Cultural Interativo &amp; Roteiros
          </h2>
          {total !== null && (
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {total} bens culturais georreferenciados no acervo público (coordenadas arqueológicas
              confidenciais protegidas pela Lei nº 3.924/1961).
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {ROTEIROS_SUGERIDOS.map((rot) => {
            const ativo = roteiroAtivo === rot.id;
            return (
              <button
                key={rot.id}
                type="button"
                onClick={() => setRoteiroAtivo(rot.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                  ativo
                    ? 'border-[#0F2C3D] bg-[#0F2C3D] font-bold text-white shadow-sm'
                    : 'border-slate-200 bg-white font-medium text-slate-700 hover:border-amber-400'
                }`}
              >
                {rot.icone}
                <span>{rot.titulo}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-md">
          <MapContainer
            markers={markersFiltrados}
            zoom={11}
            defaultBasemap="cultural"
            className="h-[440px] w-full rounded-xl border border-slate-200"
          />
        </div>

        {/* Painel Lateral de Pontos do Roteiro */}
        <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <span className="inline-block rounded bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
              Roteiro Selecionado
            </span>
            <h3 className="mt-2 font-serif text-lg font-bold text-slate-900">
              {roteiroObj.titulo}
            </h3>
            <p className="mt-1 text-xs text-slate-600">{roteiroObj.subtitulo}</p>

            <div className="mt-4 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {markersFiltrados.map((m) => (
                <Link
                  key={m.id}
                  to={`/ficha/${m.id}`}
                  className="block rounded-xl border border-slate-100 bg-slate-50 p-3 transition hover:border-amber-400 hover:bg-amber-50/40"
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    {m.description}
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-slate-900">{m.title}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2C3D]">
                    <IconTour360 size={12} />
                    <span>Abrir ficha e visita 360º</span>
                    <IconSetaDireita size={12} />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            <IconPinMapa size={15} className="mt-0.5 shrink-0 text-amber-600" />
            <span>
              <strong>Dica:</strong> Passe o mouse sobre qualquer marcador no mapa para visualizar o
              cartão flutuante do bem cultural.
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
}

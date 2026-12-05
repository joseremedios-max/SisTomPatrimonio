import type { CamadaEspacialDTO } from '../../../types/dtos';
import { IconImprimir, IconPinMapa } from '../../../components/icons/SipmaIcons';

interface GisLayerMetadataCardProps {
  camadaAtiva: CamadaEspacialDTO | null;
  mostrarImprimirProva: boolean;
}

export function GisLayerMetadataCard({
  camadaAtiva,
  mostrarImprimirProva,
}: GisLayerMetadataCardProps) {
  if (!camadaAtiva) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <h3 className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-slate-900">
          <IconPinMapa size={15} className="text-emerald-800" />
          <span>
            {camadaAtiva.bemCodigo} — {camadaAtiva.bemNome}
          </span>
        </h3>
        {mostrarImprimirProva && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F2C3D] px-3 py-1.5 font-bold text-white hover:bg-[#163f57]"
          >
            <IconImprimir size={13} />
            <span>Imprimir Prova Visual (CNJ)</span>
          </button>
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-2.5">
          <span className="block text-[10px] font-bold uppercase text-slate-500">
            Coordenada Exata (geom_exata)
          </span>
          <strong className="font-mono text-slate-900">
            {camadaAtiva.latitudeExata.toFixed(6)}, {camadaAtiva.longitudeExata.toFixed(6)}
          </strong>
        </div>
        <div className="rounded-xl bg-slate-50 p-2.5">
          <span className="block text-[10px] font-bold uppercase text-slate-500">
            Referência / Zona Cartográfica
          </span>
          <strong className="text-slate-900">
            {camadaAtiva.datum} ·{' '}
            {camadaAtiva.tipoZonaCartografica === 'AREA_ENTORNO'
              ? 'Área de Entorno'
              : 'Poligonal de Tombamento'}
          </strong>
        </div>
        <div className="rounded-xl bg-slate-50 p-2.5">
          <span className="block text-[10px] font-bold uppercase text-slate-500">
            Pontos GPS de Vistoria
          </span>
          <strong className="text-slate-900">
            {camadaAtiva.pontosVistoriaGps?.length ?? 0} registro(s)
          </strong>
        </div>
      </div>

      {camadaAtiva.poligonalTombamento && (
        <pre className="mt-3 max-h-36 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700">
          {JSON.stringify(camadaAtiva.poligonalTombamento)}
        </pre>
      )}
    </div>
  );
}


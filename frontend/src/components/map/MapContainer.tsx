import { useState } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer } from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LeafletClusters } from './LeafletClusters';
import { GeoJsonLayer } from './GeoJsonLayer';
import {
  converterVerticesParaGeoJsonPolygon,
  type Coordenada,
  type GeoJsonPolygon,
} from '../../utils/geojsonUtils';

export type PublicMapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
};

export type BasemapType = 'cultural' | 'vetorial' | 'satelite';
export type DrawFeatureType = 'POLYGON' | 'LINESTRING' | 'POINT';

type MapContainerProps = {
  center?: LatLngExpression;
  zoom?: number;
  markers?: PublicMapMarker[];
  externalPolygons?: Coordenada[][];
  externalPolylines?: Coordenada[][];
  editableVertices?: Coordenada[];
  onVertexMove?: (index: number, coord: Coordenada) => void;
  onPolygonSelect?: (index: number) => void;
  className?: string;
  defaultBasemap?: BasemapType;
  enablePolygonDraw?: boolean;
  onPolygonComplete?: (polygon: GeoJsonPolygon, vertices: Coordenada[]) => void;
  onLineComplete?: (vertices: Coordenada[]) => void;
  onPointComplete?: (coord: Coordenada) => void;
};

const DEFAULT_CENTER: LatLngExpression = [-2.51, -44.32];

const BASEMAPS: Record<BasemapType, { url: string; attribution: string; label: string }> = {
  cultural: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO Positron',
    label: 'Geografia Cultural',
  },
  vetorial: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    label: 'Mapa Vetorial',
  },
  satelite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
    label: 'Satélite (Esri World Imagery)',
  },
};

export function MapContainer({
  center = DEFAULT_CENTER,
  zoom = 11,
  markers = [],
  externalPolygons = [],
  externalPolylines = [],
  editableVertices = [],
  onVertexMove,
  onPolygonSelect,
  className = 'h-96 w-full',
  defaultBasemap = 'cultural',
  enablePolygonDraw = false,
  onPolygonComplete,
  onLineComplete,
  onPointComplete,
}: MapContainerProps) {
  const [basemap, setBasemap] = useState<BasemapType>(defaultBasemap);
  const [drawingMode, setDrawingMode] = useState(false);
  const [drawFeatureType, setDrawFeatureType] = useState<DrawFeatureType>('POLYGON');
  const [activeVertices, setActiveVertices] = useState<Coordenada[]>([]);
  const [savedPolygons, setSavedPolygons] = useState<Coordenada[][]>([]);

  const handleAddVertex = (coord: Coordenada) => {
    if (drawFeatureType === 'POINT') {
      onPointComplete?.(coord);
      setDrawingMode(false);
      setActiveVertices([]);
      return;
    }
    setActiveVertices((prev) => [...prev, coord]);
  };

  const handleFinishDrawing = () => {
    if (drawFeatureType === 'POLYGON') {
      const geojson = converterVerticesParaGeoJsonPolygon(activeVertices);
      if (!geojson) return;
      setSavedPolygons((prev) => [...prev, activeVertices]);
      onPolygonComplete?.(geojson, activeVertices);
    } else if (drawFeatureType === 'LINESTRING' && activeVertices.length >= 2) {
      onLineComplete?.(activeVertices);
    }
    setActiveVertices([]);
    setDrawingMode(false);
  };

  const handleClearDrawing = () => {
    setActiveVertices([]);
    setDrawingMode(false);
  };

  const activeTile = BASEMAPS[basemap];
  const allPolygons = externalPolygons.length > 0 ? externalPolygons : savedPolygons;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Alternar camada base do mapa">
          <span className="font-semibold text-slate-700">Camada:</span>
          {(['satelite', 'vetorial', 'cultural'] as BasemapType[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setBasemap(key)}
              aria-pressed={basemap === key}
              className={`rounded-lg px-2.5 py-1 font-medium transition ${
                basemap === key
                  ? 'bg-[#154348] text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {BASEMAPS[key].label}
            </button>
          ))}
        </div>

        {enablePolygonDraw && (
          <div className="flex flex-wrap items-center gap-1.5">
            {!drawingMode ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDrawFeatureType('POLYGON');
                    setDrawingMode(true);
                  }}
                  className="rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white hover:bg-amber-700"
                >
                  Desenhar Polígono
                </button>
                {onLineComplete && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawFeatureType('LINESTRING');
                      setDrawingMode(true);
                    }}
                    className="rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 font-bold text-sky-900 hover:bg-sky-100"
                  >
                    Linha
                  </button>
                )}
                {onPointComplete && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawFeatureType('POINT');
                      setDrawingMode(true);
                    }}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-900 hover:bg-emerald-100"
                  >
                    Ponto
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="font-semibold text-amber-800">
                  {drawFeatureType === 'POINT'
                    ? 'Clique no mapa para marcar o ponto'
                    : `Clique no mapa (${activeVertices.length} vértices)`}
                </span>
                {drawFeatureType !== 'POINT' && (
                  <button
                    type="button"
                    disabled={
                      drawFeatureType === 'POLYGON'
                        ? activeVertices.length < 3
                        : activeVertices.length < 2
                    }
                    onClick={handleFinishDrawing}
                    className="rounded-lg bg-emerald-700 px-2.5 py-1 font-bold text-white disabled:opacity-40"
                  >
                    Concluir
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearDrawing}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700"
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <LeafletMapContainer center={center} zoom={zoom} className={className}>
        <TileLayer attribution={activeTile.attribution} url={activeTile.url} />
        <LeafletClusters markers={markers} initialZoom={zoom} />
        <GeoJsonLayer
          polygons={allPolygons}
          polylines={externalPolylines}
          activeVertices={activeVertices}
          editableVertices={editableVertices}
          drawingEnabled={drawingMode}
          drawMode={drawFeatureType}
          onAddVertex={handleAddVertex}
          onVertexMove={onVertexMove}
          onPolygonSelect={onPolygonSelect}
        />
      </LeafletMapContainer>
    </div>
  );
}

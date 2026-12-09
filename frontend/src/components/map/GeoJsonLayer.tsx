import { CircleMarker, Marker, Polygon, Polyline, Tooltip, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Coordenada } from '../../utils/geojsonUtils';

const vertexIcon = L.divIcon({
  className: 'sipma-gis-vertex',
  html: '<div style="width:12px;height:12px;border-radius:9999px;background:#f59e0b;border:2px solid #0f2c3d;box-shadow:0 1px 4px rgba(0,0,0,0.45);cursor:move;"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

interface GeoJsonLayerProps {
  polygons?: Coordenada[][];
  polylines?: Coordenada[][];
  activeVertices?: Coordenada[];
  editableVertices?: Coordenada[];
  drawingEnabled?: boolean;
  drawMode?: 'POLYGON' | 'LINESTRING' | 'POINT';
  onAddVertex?: (coord: Coordenada) => void;
  onVertexMove?: (index: number, coord: Coordenada) => void;
  onPolygonSelect?: (index: number) => void;
}

export function GeoJsonLayer({
  polygons = [],
  polylines = [],
  activeVertices = [],
  editableVertices = [],
  drawingEnabled = false,
  drawMode = 'POLYGON',
  onAddVertex,
  onVertexMove,
  onPolygonSelect,
}: GeoJsonLayerProps) {
  useMapEvents({
    click(event) {
      if (drawingEnabled && onAddVertex) {
        onAddVertex([
          Number(event.latlng.lat.toFixed(6)),
          Number(event.latlng.lng.toFixed(6)),
        ]);
      }
    },
  });

  return (
    <>
      {polygons.map((poly, index) => (
        <Polygon
          key={`poly-${index}`}
          positions={poly}
          eventHandlers={
            onPolygonSelect
              ? {
                  click: () => onPolygonSelect(index),
                }
              : undefined
          }
          pathOptions={{
            color: '#355C39',
            fillColor: '#5F8F91',
            fillOpacity: 0.25,
            weight: 2.5,
          }}
        />
      ))}

      {polylines.map((line, index) => (
        <Polyline
          key={`line-${index}`}
          positions={line}
          pathOptions={{ color: '#1F5A60', weight: 3 }}
        />
      ))}

      {/* Polígono em modo de ajuste interativo de vértices (TECNICO / ADMIN) */}
      {editableVertices.length >= 3 && (
        <Polygon
          positions={editableVertices}
          pathOptions={{
            color: '#A87018',
            fillColor: '#9C7A37',
            fillOpacity: 0.22,
            weight: 2.5,
            dashArray: '5 5',
          }}
        />
      )}
      {editableVertices.map((vertex, idx) => (
        <Marker
          key={`edit-v-${idx}`}
          position={vertex}
          icon={vertexIcon}
          draggable={Boolean(onVertexMove)}
          eventHandlers={
            onVertexMove
              ? {
                  dragend: (event) => {
                    const ll = event.target.getLatLng();
                    onVertexMove(idx, [
                      Number(ll.lat.toFixed(6)),
                      Number(ll.lng.toFixed(6)),
                    ]);
                  },
                }
              : undefined
          }
        >
          <Tooltip direction="top" offset={[0, -6]}>
            Vértice {idx + 1}: {vertex[0].toFixed(6)}, {vertex[1].toFixed(6)}
          </Tooltip>
        </Marker>
      ))}

      {/* Desenho ativo */}
      {activeVertices.map((v, i) => (
        <CircleMarker
          key={`active-v-${i}`}
          center={v}
          radius={5}
          pathOptions={{ color: '#93432A', fillColor: '#E8C77A', fillOpacity: 1 }}
        />
      ))}

      {activeVertices.length >= 2 && (
        <Polyline
          positions={activeVertices}
          pathOptions={{ color: '#A87018', dashArray: '6 4', weight: 2.5 }}
        />
      )}

      {drawMode === 'POLYGON' && activeVertices.length >= 3 && (
        <Polygon
          positions={activeVertices}
          pathOptions={{
            color: '#A87018',
            fillColor: '#E8C77A',
            fillOpacity: 0.2,
            weight: 2,
          }}
        />
      )}
    </>
  );
}

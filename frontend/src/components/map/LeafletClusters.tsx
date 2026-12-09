import { useState } from 'react';
import { Marker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { clusterizarMarcadores, type PontoClusterizavel } from '../../utils/geojsonUtils';

interface LeafletClustersProps {
  markers: PontoClusterizavel[];
  initialZoom?: number;
}

function createClusterIcon(count: number): L.DivIcon {
  const size = count >= 20 ? 46 : count >= 5 ? 40 : 34;
  return L.divIcon({
    html: `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;border-radius:9999px;background:#0F2C3D;color:#FBBF24;font-weight:800;font-size:12px;border:3px solid #FDE68A;box-shadow:0 4px 12px rgba(15,44,61,0.45);">${count}</div>`,
    className: 'sipma-marker-cluster',
    iconSize: [size, size],
  });
}

export function LeafletClusters({ markers, initialZoom = 12 }: LeafletClustersProps) {
  const map = useMap();
  const [zoom, setZoom] = useState<number>(map.getZoom() || initialZoom);

  useMapEvents({
    zoomend: () => {
      setZoom(map.getZoom());
    },
  });

  const clusters = clusterizarMarcadores(markers, zoom);

  return (
    <>
      {clusters.map((cluster) => {
        if (cluster.count === 1) {
          const marker = cluster.items[0];
          return (
            <Marker key={marker.id} position={[marker.latitude, marker.longitude]}>
              <Tooltip direction="top" offset={[0, -12]} opacity={0.98}>
                <div className="min-w-[210px] max-w-[260px] p-1 text-left font-sans">
                  <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    {marker.description || 'Patrimônio Cultural'}
                  </span>
                  <p className="mt-1 text-xs font-bold text-slate-900">{marker.title}</p>
                  <p className="mt-0.5 text-[11px] text-emerald-800 font-medium">
                    Passe o mouse para prévia · Clique para opções
                  </p>
                </div>
              </Tooltip>
              <Popup>
                <div className="space-y-1.5 p-1 font-sans">
                  <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-900">
                    {marker.description || 'Bem Cultural'}
                  </span>
                  <strong className="block text-sm text-slate-900">{marker.title}</strong>
                  <a
                    href={`/ficha/${marker.id}`}
                    className="mt-1 inline-block rounded bg-[#154348] px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-900"
                  >
                    Abrir Ficha &amp; Tour 360º →
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        }

        return (
          <Marker
            key={cluster.id}
            position={[cluster.latitude, cluster.longitude]}
            icon={createClusterIcon(cluster.count)}
            eventHandlers={{
              click: () => {
                map.setView([cluster.latitude, cluster.longitude], Math.min(zoom + 2, 18));
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -14]} opacity={0.98}>
              <div className="p-1 text-xs font-sans">
                <strong className="block text-slate-900">
                   Poligonal com {cluster.count} bens culturais
                </strong>
                <span className="text-[11px] text-slate-600">
                  Clique para aproximar e desagrupar ({cluster.items.map((i) => i.title).slice(0, 2).join(', ')}...)
                </span>
              </div>
            </Tooltip>
            <Popup>
              <div className="font-sans">
                <strong>{cluster.count} bens culturais nesta área</strong>
                <ul className="mt-1 max-h-32 overflow-y-auto text-xs">
                  {cluster.items.slice(0, 8).map((item) => (
                    <li key={item.id}>• {item.title}</li>
                  ))}
                </ul>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

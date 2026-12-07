import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../../types/dtos';
import { PinMiniIcon } from '../../../components/sip/mapa/MapPin';
import { metaNatureza } from '../../../components/sip/natureza';

export type BaseCartografica = 'satelite' | 'ruas';

/** Centro Histórico de São Luís (Praia Grande). */
export const SLZ_CENTRO: [number, number] = [-2.5293, -44.3052];

/** Recorte da Ilha do Maranhão e entorno imediato (inclui Alcântara). */
const SLZ_RECORTE = { latMin: -2.85, latMax: -2.25, lngMin: -44.6, lngMax: -43.95 };

export function bemNoRecorte(b: BemCulturalPublicoDTO): boolean {
  if (b.latitude == null || b.longitude == null) return false;
  const { latMin, latMax, lngMin, lngMax } = SLZ_RECORTE;
  return b.latitude >= latMin && b.latitude <= latMax && b.longitude >= lngMin && b.longitude <= lngMax;
}

const iconesCache = new Map<string, L.DivIcon>();

/** Medalhão do acervo (o mesmo do atlas estadual) como ícone Leaflet. */
function iconeMedalhao(natureza: NaturezaBem): L.DivIcon {
  const existente = iconesCache.get(natureza);
  if (existente) return existente;
  const m = metaNatureza(natureza);
  const svg = renderToStaticMarkup(createElement(PinMiniIcon, { emblema: m.emblema, tinta: m.tinta, size: 32 }));
  const icone = L.divIcon({ className: 'slz-pin', html: `<span class="slz-medalhao">${svg}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] });
  iconesCache.set(natureza, icone);
  return icone;
}

interface OpcoesMapa {
  /** Bem a abrir já selecionado (ex.: vindo do atlas estadual). */
  inicial?: string | null;
  /** Bem em destaque por estar sob o cursor na lista. */
  destaque?: string | null;
  onHover?: (bem: BemCulturalPublicoDTO | null) => void;
}

interface CamadaBem {
  marker: L.Marker;
  bem: BemCulturalPublicoDTO;
}

/**
 * Mapa Leaflet imperativo da tela São Luís (protótipo · SaoLuisScreen):
 * base de satélite Esri com rótulos, alternativa "Carta" (CARTO Voyager),
 * marcadores por natureza, leitura de coordenadas e seleção sincronizada.
 */
export function useMapaSaoLuis(bens: BemCulturalPublicoDTO[], visiveis: Set<string>, opcoes: OpcoesMapa = {}) {
  const { inicial = null, destaque = null, onHover } = opcoes;
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const basesRef = useRef<{ sat: L.TileLayer; labels: L.TileLayer; streets: L.TileLayer } | null>(null);
  const camadasRef = useRef<Map<string, CamadaBem>>(new Map());
  const enquadradoRef = useRef(false);
  const inicialRef = useRef(inicial);
  const onHoverRef = useRef(onHover);
  useEffect(() => {
    onHoverRef.current = onHover;
  });

  const [selecionado, setSelecionado] = useState<string | null>(inicial);
  const [base, setBase] = useState<BaseCartografica>('satelite');
  const [coords, setCoords] = useState<[number, number] | null>(null);

  const voarPara = useCallback((b: BemCulturalPublicoDTO) => {
    const map = mapRef.current;
    if (!map || b.latitude == null || b.longitude == null) return;
    map.flyTo([b.latitude, b.longitude], Math.max(16, map.getZoom()), { duration: 0.6 });
  }, []);

  const selecionar = useCallback(
    (id: string | null) => {
      setSelecionado(id);
      const camada = id != null ? camadasRef.current.get(id) : undefined;
      if (camada) voarPara(camada.bem);
    },
    [voarPara]
  );

  /* ---- inicializa o Leaflet uma única vez ---- */
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, {
      center: SLZ_CENTRO,
      zoom: 13,
      minZoom: 9,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
    });
    mapRef.current = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    const sat = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, attribution: 'Imagery © Esri · Maxar · Earthstar Geographics' }
    );
    const labels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, opacity: 0.9 }
    );
    const streets = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap · © CARTO',
    });
    sat.addTo(map);
    labels.addTo(map);
    basesRef.current = { sat, labels, streets };

    map.on('mousemove', (e: L.LeafletMouseEvent) => setCoords([e.latlng.lat, e.latlng.lng]));
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (e.originalEvent?.target === map.getContainer()) setSelecionado(null);
    });

    const t1 = window.setTimeout(() => map.invalidateSize(), 60);
    const t2 = window.setTimeout(() => map.invalidateSize(), 350);
    const camadas = camadasRef.current;
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      map.remove();
      mapRef.current = null;
      basesRef.current = null;
      camadas.clear();
      enquadradoRef.current = false;
    };
  }, []);

  /* ---- marcadores: um por bem georreferenciado ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const camadas = camadasRef.current;
    camadas.forEach(({ marker }) => marker.remove());
    camadas.clear();

    bens.forEach((bem) => {
      if (bem.latitude == null || bem.longitude == null) return;
      const marker = L.marker([bem.latitude, bem.longitude], { icon: iconeMedalhao(bem.natureza), title: bem.nome, keyboard: true });
      marker.bindTooltip(bem.nome, { direction: 'top', offset: [0, -18], className: 'slz-tip' });
      marker.on('click', () => selecionar(bem.id));
      marker.on('mouseover', () => onHoverRef.current?.(bem));
      marker.on('mouseout', () => onHoverRef.current?.(null));
      camadas.set(bem.id, { marker, bem });
    });

    if (!enquadradoRef.current && bens.length > 0) {
      const pontos = bens
        .filter((b) => b.latitude != null && b.longitude != null)
        .map((b) => [b.latitude as number, b.longitude as number] as [number, number]);
      const alvo = inicialRef.current ? camadas.get(inicialRef.current)?.bem : undefined;
      if (alvo?.latitude != null && alvo.longitude != null) {
        map.setView([alvo.latitude, alvo.longitude], 16);
        enquadradoRef.current = true;
      } else if (pontos.length > 0) {
        map.fitBounds(L.latLngBounds(pontos), { padding: [60, 60], maxZoom: 15 });
        enquadradoRef.current = true;
      }
    }
  }, [bens, selecionar]);

  /* ---- troca de base cartográfica ---- */
  useEffect(() => {
    const b = basesRef.current;
    const map = mapRef.current;
    if (!b || !map) return;
    [b.sat, b.labels, b.streets].forEach((l) => map.hasLayer(l) && map.removeLayer(l));
    if (base === 'satelite') {
      b.sat.addTo(map);
      b.labels.addTo(map);
    } else {
      b.streets.addTo(map);
    }
  }, [base]);

  /* ---- visibilidade por filtro + destaque da seleção ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    camadasRef.current.forEach(({ marker }, id) => {
      const on = visiveis.has(id);
      if (on && !map.hasLayer(marker)) marker.addTo(map);
      if (!on && map.hasLayer(marker)) marker.remove();
      marker.getElement()?.classList.toggle('sel', id === selecionado);
      marker.getElement()?.classList.toggle('hov', id === destaque);
    });
  }, [bens, visiveis, selecionado, destaque]);

  return { mapEl, selecionado, selecionar, base, setBase, coords };
}

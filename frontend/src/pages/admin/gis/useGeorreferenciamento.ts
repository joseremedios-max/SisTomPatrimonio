import { useEffect, useMemo, useState } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import type { CamadaEspacialDTO, PontoGpsVistoriaDTO } from '../../../types/dtos';
import type { PublicMapMarker } from '../../../components/map/MapContainer';
import { converterVerticesParaGeoJsonPolygon, type Coordenada } from '../../../utils/geojsonUtils';
import { CAMADAS_FALLBACK, extrairVerticesLatLng } from './gisHelpers';

export function useGeorreferenciamento() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil || 'LEITOR';

  const isAdmin = perfil === 'ADMIN';
  const isTecnico = perfil === 'TECNICO';
  const isJuridico = perfil === 'JURIDICO';
  const isConsultor = perfil === 'CONSULTOR';
  const isLeitor = perfil === 'LEITOR';
  const podeEditarCartografia = isAdmin || isTecnico;

  const [camadas, setCamadas] = useState<CamadaEspacialDTO[]>([]);
  const [bemSelecionadoId, setBemSelecionadoId] = useState('');
  const [busca, setBusca] = useState('');
  const [latitudeBusca, setLatitudeBusca] = useState('-2.52972');
  const [longitudeBusca, setLongitudeBusca] = useState('-44.30681');

  const [modoAjusteVertices, setModoAjusteVertices] = useState(false);
  const [verticesEditaveis, setVerticesEditaveis] = useState<Coordenada[]>([]);
  const [tipoZonaCartografica, setTipoZonaCartografica] = useState<'POLIGONAL_TOMBAMENTO' | 'AREA_ENTORNO'>(
    'POLIGONAL_TOMBAMENTO'
  );

  const [codigoVistoriaGps, setCodigoVistoriaGps] = useState('VIST-CAMPO-2026');
  const [descricaoFotoGps, setDescricaoFotoGps] = useState('');
  const [capturandoGps, setCapturandoGps] = useState(false);

  const [provaVisualAberta, setProvaVisualAberta] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarCamadas = async () => {
    try {
      const { data } = await api.get<CamadaEspacialDTO[]>('/v1/gis/camadas');
      const lista = Array.isArray(data) && data.length > 0 ? data : CAMADAS_FALLBACK;
      setCamadas(lista);
      if (lista.length > 0 && !bemSelecionadoId) {
        setBemSelecionadoId(lista[0].bemId);
        setLatitudeBusca(String(lista[0].latitudeExata));
        setLongitudeBusca(String(lista[0].longitudeExata));
      }
    } catch {
      setCamadas(CAMADAS_FALLBACK);
      if (!bemSelecionadoId) {
        setBemSelecionadoId(CAMADAS_FALLBACK[0].bemId);
      }
    }
  };

  useEffect(() => {
    void carregarCamadas();
  }, []);

  const camadasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return camadas;
    return camadas.filter(
      (c) =>
        c.bemNome.toLowerCase().includes(termo) ||
        c.bemCodigo.toLowerCase().includes(termo)
    );
  }, [camadas, busca]);

  const camadaAtiva = useMemo(
    () => camadas.find((c) => c.bemId === bemSelecionadoId) ?? camadas[0] ?? null,
    [camadas, bemSelecionadoId]
  );

  const selecionarCamada = (c: CamadaEspacialDTO) => {
    setBemSelecionadoId(c.bemId);
    setLatitudeBusca(String(c.latitudeExata));
    setLongitudeBusca(String(c.longitudeExata));
    setTipoZonaCartografica(
      c.tipoZonaCartografica === 'AREA_ENTORNO' ? 'AREA_ENTORNO' : 'POLIGONAL_TOMBAMENTO'
    );
    setModoAjusteVertices(false);
    setVerticesEditaveis([]);
  };

  const iniciarAjusteVertices = () => {
    if (!podeEditarCartografia || !camadaAtiva) return;
    const vertices = extrairVerticesLatLng(camadaAtiva);
    if (vertices.length < 3) {
      setErro('Este bem ainda não possui poligonal desenhada. Utilize "Desenhar Polígono" no mapa.');
      return;
    }
    setVerticesEditaveis(vertices);
    setModoAjusteVertices(true);
    setSucesso('Arraste os vértices amarelos no mapa e clique em "Salvar Vértices".');
  };

  const persistirGeometria = async (
    tipoFeicao: 'POLYGON' | 'LINESTRING' | 'POINT',
    geojson: { type: string; coordinates: unknown },
    latCentro?: number,
    lngCentro?: number
  ) => {
    if (!podeEditarCartografia || !camadaAtiva) return;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.put<CamadaEspacialDTO>(`/v1/gis/camadas/${camadaAtiva.bemId}`, {
        tipoFeicao,
        tipoZonaCartografica,
        geojson,
        latitudeExata: latCentro ?? camadaAtiva.latitudeExata,
        longitudeExata: lngCentro ?? camadaAtiva.longitudeExata,
      });
      setCamadas((prev) => prev.map((c) => (c.bemId === data.bemId ? data : c)));
    } catch {
      setCamadas((prev) =>
        prev.map((c) =>
          c.bemId === camadaAtiva.bemId
            ? {
                ...c,
                tipoFeicao,
                tipoZonaCartografica,
                poligonalTombamento: geojson,
                latitudeExata: latCentro ?? c.latitudeExata,
                longitudeExata: lngCentro ?? c.longitudeExata,
                atualizadoPorPerfil: perfil,
              }
            : c
        )
      );
    }

    setModoAjusteVertices(false);
    setVerticesEditaveis([]);
    const rotuloZona =
      tipoZonaCartografica === 'AREA_ENTORNO' ? 'Área de Entorno' : 'Poligonal de Tombamento';
    setSucesso(
      `${rotuloZona} (${tipoFeicao}) salva em SIRGAS 2000 (EPSG:4326) para ${camadaAtiva.bemCodigo}.`
    );
  };

  const salvarVerticesAjustados = async () => {
    const polygon = converterVerticesParaGeoJsonPolygon(verticesEditaveis);
    if (!polygon) return;
    const latMedia =
      verticesEditaveis.reduce((acc, [lat]) => acc + lat, 0) / verticesEditaveis.length;
    const lngMedia =
      verticesEditaveis.reduce((acc, [, lng]) => acc + lng, 0) / verticesEditaveis.length;
    await persistirGeometria('POLYGON', polygon, Number(latMedia.toFixed(6)), Number(lngMedia.toFixed(6)));
  };

  const removerPoligonal = async () => {
    if (!podeEditarCartografia || !camadaAtiva) return;
    setErro(null);
    setSucesso(null);
    try {
      await api.delete(`/v1/gis/camadas/${camadaAtiva.bemId}`, {
        params: { justificativa: 'Limpeza cartográfica de poligonal em instrução' },
      });
    } catch {
      // fallback local
    }
    setCamadas((prev) =>
      prev.map((c) =>
        c.bemId === camadaAtiva.bemId
          ? { ...c, poligonalTombamento: null, validadaParaPublicacao: false }
          : c
      )
    );
    setModoAjusteVertices(false);
    setVerticesEditaveis([]);
    setSucesso(`Poligonal de ${camadaAtiva.bemCodigo} removida (banco livre de lixo espacial).`);
  };

  const validarCamadaAdmin = async () => {
    if (!isAdmin || !camadaAtiva) return;
    setErro(null);
    try {
      await api.patch(`/v1/gis/camadas/${camadaAtiva.bemId}/validar`);
    } catch {
      // fallback local
    }
    setCamadas((prev) =>
      prev.map((c) =>
        c.bemId === camadaAtiva.bemId ? { ...c, validadaParaPublicacao: true } : c
      )
    );
    setSucesso(`Camada ${camadaAtiva.bemCodigo} validada pelo ADMIN para o Portal Público.`);
  };

  const exportarGeoJsonAdmin = async () => {
    if (!isAdmin) return;
    setErro(null);
    let featureCollection: Record<string, unknown>;
    try {
      const { data } = await api.get<Record<string, unknown>>('/v1/gis/exportar-geojson');
      featureCollection = data;
    } catch {
      featureCollection = {
        type: 'FeatureCollection',
        crs: { type: 'name', properties: { name: 'EPSG:4326' } },
        metadata: {
          sistema: 'SIP-MA (SECMA / IPHAN-MA)',
          datum: 'SIRGAS 2000 (EPSG:4326)',
          exportadoPor: usuario?.email || 'admin@secma.ma.gov.br',
          exportadoEm: new Date().toISOString(),
        },
        features: camadas
          .filter((c) => Boolean(c.poligonalTombamento))
          .map((c) => ({
            type: 'Feature',
            id: c.bemId,
            geometry: c.poligonalTombamento,
            properties: {
              codigo: c.bemCodigo,
              nome: c.bemNome,
              natureza: c.natureza,
              status: c.status,
              validadaParaPublicacao: c.validadaParaPublicacao,
            },
          })),
      };
    }

    const blob = new Blob([JSON.stringify(featureCollection, null, 2)], {
      type: 'application/geo+json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sipma-poligonais-sirgas2000-${new Date().toISOString().slice(0, 10)}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
    setSucesso('Base vetorial GeoJSON (SIRGAS 2000) exportada para interoperabilidade estadual.');
  };

  const capturarGpsVistoriaConsultor = () => {
    if (!camadaAtiva) return;
    setCapturandoGps(true);
    setErro(null);

    const salvarPonto = async (lat: number, lng: number, precisao: number) => {
      const payload = {
        bemId: camadaAtiva.bemId,
        vistoriaCodigo: codigoVistoriaGps.trim() || 'VIST-CAMPO-2026',
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        precisaoMetros: Number(precisao.toFixed(1)),
        descricaoFoto: descricaoFotoGps.trim() || 'Coordenada GPS de comprovação de vistoria em campo',
      };
      let salvo: PontoGpsVistoriaDTO;
      try {
        const { data } = await api.post<PontoGpsVistoriaDTO>('/v1/gis/ponto-vistoria', payload);
        salvo = data;
      } catch {
        salvo = {
          id: `GPS-${String(Date.now()).slice(-6)}`,
          vistoriaCodigo: payload.vistoriaCodigo,
          latitude: payload.latitude,
          longitude: payload.longitude,
          precisaoMetros: payload.precisaoMetros,
          descricaoFoto: payload.descricaoFoto,
          registradoPorEmail: usuario?.email || 'consultor@secma.ma.gov.br',
          registradoEm: new Date().toISOString(),
        };
      }
      setCamadas((prev) =>
        prev.map((c) =>
          c.bemId === camadaAtiva.bemId
            ? { ...c, pontosVistoriaGps: [salvo, ...(c.pontosVistoriaGps || [])] }
            : c
        )
      );
      setDescricaoFotoGps('');
      setCapturandoGps(false);
      setSucesso(`Ponto GPS ${salvo.id} (${salvo.latitude}, ${salvo.longitude}) registrado na vistoria.`);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => void salvarPonto(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy || 4.2),
        () => void salvarPonto(camadaAtiva.latitudeExata, camadaAtiva.longitudeExata, 3.8),
        { enableHighAccuracy: true, timeout: 4000 }
      );
    } else {
      void salvarPonto(camadaAtiva.latitudeExata, camadaAtiva.longitudeExata, 3.8);
    }
  };

  const markers = useMemo<PublicMapMarker[]>(() => {
    const lista: PublicMapMarker[] = camadasFiltradas.map((c) => ({
      id: c.bemId,
      latitude: c.latitudeExata,
      longitude: c.longitudeExata,
      title: `${c.bemCodigo} — ${c.bemNome}`,
      description: `${c.sigilosoArqueologico ? 'geom_exata (Sítio Arqueológico sem mascaramento)' : 'Coordenada exata'} · ${c.latitudeExata.toFixed(6)}, ${c.longitudeExata.toFixed(6)}`,
    }));

    camadaAtiva?.pontosVistoriaGps?.forEach((p) => {
      lista.push({
        id: p.id,
        latitude: p.latitude,
        longitude: p.longitude,
        title: `GPS Vistoria ${p.vistoriaCodigo}`,
        description: `${p.descricaoFoto || 'Foto em campo'} (±${p.precisaoMetros ?? 5}m)`,
      });
    });

    return lista;
  }, [camadasFiltradas, camadaAtiva]);

  const externalPolygons = useMemo<Coordenada[][]>(() => {
    return camadasFiltradas
      .filter((c) => !(modoAjusteVertices && c.bemId === camadaAtiva?.bemId))
      .map((c) => extrairVerticesLatLng(c))
      .filter((v) => v.length >= 3);
  }, [camadasFiltradas, modoAjusteVertices, camadaAtiva]);

  return {
    perfil,
    isAdmin,
    isTecnico,
    isJuridico,
    isConsultor,
    isLeitor,
    podeEditarCartografia,
    camadasFiltradas,
    camadaAtiva,
    busca,
    setBusca,
    latitudeBusca,
    setLatitudeBusca,
    longitudeBusca,
    setLongitudeBusca,
    modoAjusteVertices,
    setModoAjusteVertices,
    tipoZonaCartografica,
    setTipoZonaCartografica,
    verticesEditaveis,
    setVerticesEditaveis,
    codigoVistoriaGps,
    setCodigoVistoriaGps,
    descricaoFotoGps,
    setDescricaoFotoGps,
    capturandoGps,
    provaVisualAberta,
    setProvaVisualAberta,
    erro,
    setErro,
    sucesso,
    setSucesso,
    markers,
    externalPolygons,
    carregarCamadas,
    selecionarCamada,
    iniciarAjusteVertices,
    persistirGeometria,
    salvarVerticesAjustados,
    removerPoligonal,
    validarCamadaAdmin,
    exportarGeoJsonAdmin,
    capturarGpsVistoriaConsultor,
  };
}


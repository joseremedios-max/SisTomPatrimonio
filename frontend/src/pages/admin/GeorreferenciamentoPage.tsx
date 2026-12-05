import PageShell from '../PageShell';
import { MapContainer } from '../../components/map/MapContainer';
import type { Coordenada, GeoJsonPolygon } from '../../utils/geojsonUtils';
import {
  IconAdminGeoGis,
  IconAdminJuridico,
  IconDownloadArquivo,
  IconEscudoOuvidoria,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';
import { useGeorreferenciamento } from './gis/useGeorreferenciamento';
import { GisSidebar } from './gis/GisSidebar';
import { GisLayerMetadataCard } from './gis/GisLayerMetadataCard';

export default function GeorreferenciamentoPage() {
  const gis = useGeorreferenciamento();

  return (
    <PageShell
      title="Georreferenciamento Oficial (GIS · PostGIS)"
      subtitle="Coordenadas exatas (geom_exata) em SIRGAS 2000 (EPSG:4326) sobre imagem de satélite Esri World Imagery."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminGeoGis size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconEscudoOuvidoria size={12} />
              <span>Perfil: {gis.perfil} · SIRGAS 2000 (EPSG:4326)</span>
            </span>
            <p className="mt-1 text-slate-500">
              {gis.isTecnico && 'Cartógrafo: desenhe poligonais/linhas/pontos, arraste vértices e limpe marcações em instrução'}
              {gis.isAdmin && 'Governança GIS: edição irrestrita, validação final de camadas e exportação GeoJSON estadual'}
              {gis.isJuridico && 'Fronteira Legal (somente leitura): precisão geom_exata e emissão de prova visual CNJ'}
              {gis.isConsultor && 'Navegação Tática: acesso geom_exata em campo e registro de GPS de vistoria (poligonal bloqueada)'}
              {gis.isLeitor && 'Auditoria Espacial (somente leitura): acesso pleno geom_exata sem mascaramento arqueológico'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {gis.isAdmin && (
            <button
              type="button"
              onClick={() => void gis.exportarGeoJsonAdmin()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconDownloadArquivo size={14} />
              <span>Exportar GeoJSON (Interoperabilidade)</span>
            </button>
          )}

          {gis.isJuridico && gis.camadaAtiva && (
            <button
              type="button"
              onClick={() => gis.setProvaVisualAberta((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconAdminJuridico size={14} />
              <span>Prova Visual / Extrato CNJ</span>
            </button>
          )}
        </div>
      </div>

      {gis.erro && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <span>{gis.erro}</span>
          <button type="button" onClick={() => gis.setErro(null)} className="underline">
            Fechar
          </button>
        </div>
      )}
      {gis.sucesso && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span>{gis.sucesso}</span>
          <button type="button" onClick={() => gis.setSucesso(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <GisSidebar
          busca={gis.busca}
          onChangeBusca={gis.setBusca}
          camadasFiltradas={gis.camadasFiltradas}
          camadaAtiva={gis.camadaAtiva}
          onSelecionarCamada={gis.selecionarCamada}
          podeEditarCartografia={gis.podeEditarCartografia}
          isAdmin={gis.isAdmin}
          isConsultor={gis.isConsultor}
          modoAjusteVertices={gis.modoAjusteVertices}
          tipoZonaCartografica={gis.tipoZonaCartografica}
          onChangeTipoZonaCartografica={gis.setTipoZonaCartografica}
          onIniciarAjusteVertices={gis.iniciarAjusteVertices}
          onSalvarVertices={() => void gis.salvarVerticesAjustados()}
          onCancelarAjusteVertices={() => {
            gis.setModoAjusteVertices(false);
            gis.setVerticesEditaveis([]);
          }}
          onValidarCamadaAdmin={() => void gis.validarCamadaAdmin()}
          onRemoverPoligonal={() => void gis.removerPoligonal()}
          codigoVistoriaGps={gis.codigoVistoriaGps}
          onChangeCodigoVistoriaGps={gis.setCodigoVistoriaGps}
          descricaoFotoGps={gis.descricaoFotoGps}
          onChangeDescricaoFotoGps={gis.setDescricaoFotoGps}
          capturandoGps={gis.capturandoGps}
          onCapturarGps={gis.capturarGpsVistoriaConsultor}
        />

        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <input
                  className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  value={gis.latitudeBusca}
                  onChange={(e) => gis.setLatitudeBusca(e.target.value)}
                  aria-label="Latitude"
                />
                <input
                  className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  value={gis.longitudeBusca}
                  onChange={(e) => gis.setLongitudeBusca(e.target.value)}
                  aria-label="Longitude"
                />
              </div>

              <button
                type="button"
                onClick={() => void gis.carregarCamadas()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100"
              >
                <IconSincronizarPwa size={13} />
                <span>Sincronizar PostGIS</span>
              </button>
            </div>

            <MapContainer
              center={[Number(gis.latitudeBusca) || -2.52972, Number(gis.longitudeBusca) || -44.30681]}
              zoom={15}
              defaultBasemap="satelite"
              markers={gis.markers}
              externalPolygons={gis.externalPolygons}
              editableVertices={gis.modoAjusteVertices ? gis.verticesEditaveis : []}
              onVertexMove={
                gis.modoAjusteVertices
                  ? (idx, coord) =>
                      gis.setVerticesEditaveis((prev) => prev.map((v, i) => (i === idx ? coord : v)))
                  : undefined
              }
              enablePolygonDraw={gis.podeEditarCartografia}
              onPolygonComplete={(polygon: GeoJsonPolygon, vertices: Coordenada[]) => {
                const latMedia = vertices.reduce((a, [lat]) => a + lat, 0) / vertices.length;
                const lngMedia = vertices.reduce((a, [, lng]) => a + lng, 0) / vertices.length;
                void gis.persistirGeometria(
                  'POLYGON',
                  polygon,
                  Number(latMedia.toFixed(6)),
                  Number(lngMedia.toFixed(6))
                );
              }}
              onLineComplete={
                gis.podeEditarCartografia
                  ? (vertices) => {
                      const coords = vertices.map(([lat, lng]) => [lng, lat]);
                      void gis.persistirGeometria('LINESTRING', { type: 'LineString', coordinates: coords });
                    }
                  : undefined
              }
              onPointComplete={
                gis.podeEditarCartografia
                  ? ([lat, lng]) => {
                      void gis.persistirGeometria('POINT', { type: 'Point', coordinates: [lng, lat] }, lat, lng);
                    }
                  : undefined
              }
              className="h-[460px] w-full rounded-xl border border-slate-200"
            />
          </div>

          <GisLayerMetadataCard
            camadaAtiva={gis.camadaAtiva}
            mostrarImprimirProva={gis.isJuridico || gis.provaVisualAberta}
          />
        </section>
      </div>
    </PageShell>
  );
}

# 05 - Geoprocessamento GIS, Clusterização, Basemaps e Polígonos de Tombamento

## 🗺️ Integração Cartográfica Avançada (`MapContainer.tsx`)

O módulo de mapas do **SIP-MA** consome geometrias enviadas pela extensão espacial **PostGIS** configuradas no referencial **SIRGAS 2000 / WGS84 (EPSG:4326)** e oferece:

1. **Alternância de Camadas Base (*Basemap Switcher*):**
   - **Mapa Cultural Limpo (CartoDB Positron — Padrão no Portal Público):** Remove o excesso de ruas secundárias para destacar a hidrografia, o relevo costeiro e os pontos culturais (`defaultBasemap="cultural"`).
   - **Mapa Vetorial (OpenStreetMap):** Ideal para leitura detalhada de arruamentos e malha urbana.
   - **Imagem de Satélite (Esri World Imagery):** Ideal para inspeção de coberturas, telhados coloniais e entorno ambiental.
2. **Clusterização Espacial de Alta Densidade e Hover Cards (`LeafletClusters.tsx` & `clusterizarMarcadores`):**
   - Agrupa marcadores próximos proporcionalmente ao nível de zoom (`zoom < 16`) em regiões de alta concentração patrimonial (como o Centro Histórico de São Luís), exibindo selos numéricos interativos que expandem a área ao clicar.
   - **Hover Cards Flutuantes (`<Tooltip>`):** Ao passar o mouse sobre qualquer marcador individual no mapa público (`MapaPublico.tsx`), exibe um card estilizado com miniatura artística, código oficial, natureza, município e época histórica sem exigir clique.
3. **Roteiros Culturais Sugeridos (`MapaPublico.tsx`):**
   - Permite filtrar e enquadrar percursos históricos (*Rota Patrimônio Mundial (São Luís)*, *Travessia Atlântica (Alcântara)* e *Território Arqueológico & Sambaquis*).
4. **Desenho de Polígonos de Tombamento (`GeoJsonLayer.tsx` & `converterVerticesParaGeoJsonPolygon`):**
   - Permite que peritos desenhem perímetros de proteção e poligonais de tombamento diretamente sobre o mapa em `GeorreferenciamentoPage.tsx`, gerando automaticamente o objeto `GeoJsonPolygon` fechado (`[longitude, latitude]`) compatível com PostGIS.

---

## 🔒 Regra Crítica de Segurança: Proteção de Sítios Arqueológicos

Para cumprir a legislação de proteção ao patrimônio (Lei Federal nº 3.924/1961) e evitar saques em sítios arqueológicos não escavados:

1. **No Portal Público (Cidadão):** As coordenadas exatas (`geom_exata`) são **omitidas ou generalizadas** para o centroide do município pelo backend antes da serialização do GeoJSON.
2. **No Painel Administrativo:** Apenas peritos credenciados com perfil `ADMIN` ou `TECNICO` têm acesso à visualização da geometria exata do sítio arqueológico.

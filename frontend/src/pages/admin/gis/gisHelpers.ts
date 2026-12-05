import type { CamadaEspacialDTO } from '../../../types/dtos';
import type { Coordenada } from '../../../utils/geojsonUtils';

export const CAMADAS_FALLBACK: CamadaEspacialDTO[] = [
  {
    bemId: 'bem-slz-001',
    bemCodigo: 'SLZ-MAT-001',
    bemNome: 'Centro Histórico de São Luís — Poligonal Praia Grande',
    natureza: 'MATERIAL_EDIFICADO',
    status: 'TOMBADO',
    latitudeExata: -2.52972,
    longitudeExata: -44.30681,
    sigilosoArqueologico: false,
    datum: 'SIRGAS 2000 (EPSG:4326)',
    tipoFeicao: 'POLYGON',
    poligonalTombamento: {
      type: 'Polygon',
      coordinates: [
        [
          [-44.3082, -2.5284],
          [-44.3054, -2.5284],
          [-44.3054, -2.5311],
          [-44.3082, -2.5311],
          [-44.3082, -2.5284],
        ],
      ],
    },
    validadaParaPublicacao: true,
    observacaoCartografica: 'Poligonal oficial de tombamento federal/estadual — Portaria IPHAN.',
    atualizadoPorPerfil: 'ADMIN',
    pontosVistoriaGps: [],
  },
  {
    bemId: 'bem-arq-002',
    bemCodigo: 'ARQ-MA-019',
    bemNome: 'Sítio Arqueológico Sambaqui do Pindoba (geom_exata)',
    natureza: 'ARQUEOLOGICO',
    status: 'EM_INSTRUCAO',
    latitudeExata: -2.564812,
    longitudeExata: -44.187435,
    sigilosoArqueologico: true,
    datum: 'SIRGAS 2000 (EPSG:4326)',
    tipoFeicao: 'POLYGON',
    poligonalTombamento: {
      type: 'Polygon',
      coordinates: [
        [
          [-44.1886, -2.5639],
          [-44.1862, -2.5639],
          [-44.1862, -2.5657],
          [-44.1886, -2.5657],
          [-44.1886, -2.5639],
        ],
      ],
    },
    validadaParaPublicacao: false,
    observacaoCartografica: 'Coordenada exata restrita ao ambiente administrativo (Lei nº 3.924/1961).',
    atualizadoPorPerfil: 'TECNICO',
    pontosVistoriaGps: [
      {
        id: 'GPS-A102F4',
        vistoriaCodigo: 'VIST-2026-089',
        latitude: -2.56479,
        longitude: -44.18741,
        precisaoMetros: 3.4,
        descricaoFoto: 'Registro fotográfico da vertente norte do sambaqui',
        registradoPorEmail: 'consultor@secma.ma.gov.br',
        registradoEm: '2026-10-14T10:22:00-03:00',
      },
    ],
  },
];

export function extrairVerticesLatLng(camada: CamadaEspacialDTO | null): Coordenada[] {
  const geom = camada?.poligonalTombamento;
  if (!geom || geom.type !== 'Polygon' || !Array.isArray(geom.coordinates)) return [];
  const anel = geom.coordinates[0] as Coordenada[] | undefined;
  if (!Array.isArray(anel) || anel.length < 3) return [];
  const semFechamento =
    anel.length > 3 &&
    anel[0][0] === anel[anel.length - 1][0] &&
    anel[0][1] === anel[anel.length - 1][1]
      ? anel.slice(0, -1)
      : anel;
  return semFechamento.map(([lng, lat]) => [Number(lat), Number(lng)]);
}


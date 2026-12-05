export type CampoValor = string | number | boolean;
export type DadosCadastro = Record<string, CampoValor>;

export const ETAPAS_WIZARD = [
  'Identificação',
  'Localização',
  'Características arquitetônicas',
  'Proteção e tombamento',
  'Situação jurídica',
  'Conservação e risco',
  'Vistorias',
  'Imagens e documentos',
  'Observações e histórico',
  'Revisão final',
];

export function normalizarDadosEspecificos(
  raw?: Record<string, unknown> | null,
  lat?: number,
  lng?: number,
): DadosCadastro {
  const resultado: DadosCadastro = {};
  if (raw && typeof raw === 'object') {
    for (const [chave, val] of Object.entries(raw)) {
      if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
        resultado[chave] = val;
      } else if (val !== null && val !== undefined) {
        resultado[chave] = JSON.stringify(val);
      }
    }
  }
  if (lat !== undefined && lat !== null && resultado.latitude === undefined) {
    resultado.latitude = String(lat);
  }
  if (lng !== undefined && lng !== null && resultado.longitude === undefined) {
    resultado.longitude = String(lng);
  }
  return resultado;
}


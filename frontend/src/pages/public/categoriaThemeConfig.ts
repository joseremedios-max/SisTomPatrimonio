import type { NaturezaBem } from '../../types/dtos';

export interface CategoriaThemeConfig {
  /** Rótulo "caps" acima do título; recebe a contagem real. */
  caps: (total: number) => string;
  /** Título em três partes: antes, ênfase (itálico argila) e depois. */
  titulo: [string, string, string];
  lead: string;
  placeholderBusca: string;
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export const CATEGORIA_THEMES: Record<NaturezaBem, CategoriaThemeConfig> = {
  MATERIAL_EDIFICADO: {
    caps: (n) => `Patrimônio material · ${plural(n, 'bem publicado', 'bens publicados')}`,
    titulo: ['Bens materiais edificados', '', ''],
    lead:
      'Conjuntos históricos urbanos, casarões azulejados, ruínas pré-industriais, igrejas e fortes acautelados no Maranhão pelo IPHAN, pela SECMA e pela UNESCO.',
    placeholderBusca: 'Buscar por nome, município, código ou palavra-chave...',
  },
  IMATERIAL: {
    caps: (n) => `Patrimônio imaterial · ${plural(n, 'manifestação registrada', 'manifestações registradas')}`,
    titulo: ['Saberes, festas e ', 'modos de fazer', '.'],
    lead:
      'Manifestações culturais que dão identidade ao Maranhão — do Bumba-meu-boi ao Tambor de Crioula, das celebrações juninas aos saberes tradicionais.',
    placeholderBusca: 'Buscar manifestação (ex.: Tambor de Crioula, Bumba-meu-boi)...',
  },
  ARQUEOLOGICO: {
    caps: (n) => `Sítios arqueológicos · ${plural(n, 'registro', 'registros')}`,
    titulo: ['Patrimônio arqueológico do Maranhão.', '', ''],
    lead:
      'Sambaquis, sítios cerâmicos e vestígios pré-coloniais da Ilha do Maranhão e do litoral. Por razões de preservação e segurança, as coordenadas exatas não são publicadas.',
    placeholderBusca: 'Buscar sítio arqueológico ou município (ex.: Sambaqui, Bacanga)...',
  },
};

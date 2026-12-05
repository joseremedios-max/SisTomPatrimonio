import type { MidiaCuratorialBem } from './culturalMediaTypes';
import {
  MIDIA_ALCANTARA,
  MIDIA_RUA_DO_GIZ,
  MIDIA_SAO_LUIS_PADRAO,
} from './culturalMediaMaterialCatalog';
import { criarMidiaArqueologica, criarMidiaImaterial } from './culturalMediaSpecialCatalog';

export type {
  CenaTour360,
  FaixaAudioReferencia,
  MidiaCuratorialBem,
  VideoReferenciaCuratorial,
} from './culturalMediaTypes';

export function obterMidiaCuratorial(
  codigo?: string,
  natureza?: string,
  nome?: string,
): MidiaCuratorialBem {
  const cod = (codigo || '').toUpperCase();
  const nomeUpper = (nome || '').toUpperCase();
  const isImaterial = natureza === 'IMATERIAL' || cod.includes('IMA');

  if (
    cod.includes('MAT-002') ||
    cod.includes('ALC') ||
    nomeUpper.includes('ALCÂNTARA') ||
    nomeUpper.includes('ALCANTARA')
  ) {
    return MIDIA_ALCANTARA;
  }

  if (cod.includes('MAT-003') || nomeUpper.includes('RUA DO GIZ')) {
    return MIDIA_RUA_DO_GIZ;
  }

  if (cod.includes('MAT-004') || nomeUpper.includes('FÍSICO') || nomeUpper.includes('FISICO')) {
    return {
      ...criarMidiaArqueologica(false),
      etiquetaCuradoria: 'Arquitetura Pré-Industrial & Arqueologia · IPHAN',
      periodoHistorico: 'Fins do Século XVIII e Século XIX · Bacanga',
    };
  }

  if (cod.includes('IMA-001') || cod.includes('IMA-002') || isImaterial || nomeUpper.includes('BUMBA')) {
    return criarMidiaImaterial(cod.includes('IMA-001') ? 'tambor' : 'bumba');
  }

  if (
    natureza === 'ARQUEOLOGICO' ||
    cod.includes('ARQ') ||
    nomeUpper.includes('ARQUEOLÓGICO') ||
    nomeUpper.includes('ARQUEOLOGICO') ||
    nomeUpper.includes('SAMBAQUI')
  ) {
    return criarMidiaArqueologica(
      cod.includes('ARQ-002') || cod.includes('ARQ-001') || nomeUpper.includes('ITAQUI') || nomeUpper.includes('BACANGA')
    );
  }

  return MIDIA_SAO_LUIS_PADRAO;
}

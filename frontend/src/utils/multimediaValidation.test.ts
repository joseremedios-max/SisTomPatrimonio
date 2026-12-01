import { describe, expect, it } from 'vitest';
import { obterMidiaCuratorial } from '../components/public/culturalMedia';

describe('Validação de Elementos Multimídia do Acervo Cultural (Passos 1 a 5)', () => {
  it('Passo 1 e 2: referencia as imagens, imagens 360º e vídeos correspondentes de /mock-media/ para Centro Histórico de São Luís, Alcântara, Bumba-meu-boi e Sítio Arqueológico Experimental', () => {
    const midiaSaoLuis = obterMidiaCuratorial(
      'DEV-MAT-001',
      'MATERIAL_EDIFICADO',
      'Centro Histórico de São Luís',
    );
    expect(midiaSaoLuis.imagemCapa).toBe('/mock-media/Centro Histórico de São Luís.jpg');
    expect(midiaSaoLuis.panorama360Url).toBe('/mock-media/Centro Histórico de São Luís360.jpg');
    expect(midiaSaoLuis.videoReferencia.urlNativa).toBe(
      '/mock-media/Centro Histórico de São Luís.mp4',
    );
    expect(midiaSaoLuis.galeriaHistorica.map((i) => i.urlImagem)).toContain(
      '/mock-media/Sobrados Azulejados da Praia Grande (São Luís).jpg',
    );

    const midiaAlcantara = obterMidiaCuratorial(
      'DEV-MAT-002',
      'MATERIAL_EDIFICADO',
      'Conjunto Arquitetônico e Urbanístico de Alcântara',
    );
    expect(midiaAlcantara.imagemCapa).toBe(
      '/mock-media/Casa_da_Câmara_e_Cadeia_Alcântara_MA.jpg',
    );
    expect(midiaAlcantara.panorama360Url).toBe(
      '/mock-media/Conjunto Arquitetônico e Urbanístico de Alcântara360.jpg',
    );
    expect(midiaAlcantara.videoReferencia.urlNativa).toBe(
      '/mock-media/Conjunto Arquitetônico e Urbanístico de Alcântara.mp4',
    );
    expect(midiaAlcantara.galeriaHistorica.map((i) => i.urlImagem)).toContain(
      '/mock-media/Ruinas_de_Alcântara.jpg',
    );

    const midiaArqueologico = obterMidiaCuratorial(
      'DEV-ARQ-EXP',
      'ARQUEOLOGICO',
      'Sítio Arqueológico Experimental',
    );
    expect(midiaArqueologico.imagemCapa).toBe(
      '/mock-media/Sítio Arqueológico Experimental-ipatrimonio-São-Luís-Sítio-do-Físico.jpg',
    );
    expect(midiaArqueologico.panorama360Url).toBe(
      '/mock-media/Sítio Arqueológico Experimental360.jpg',
    );
    expect(midiaArqueologico.videoReferencia.urlNativa).toBe(
      '/mock-media/Sítio Arqueológico Experimental.mp4',
    );
  });

  it('Passo 3: renderização condicional de audioReferencia (ausente em Material Edificado e Arqueológico, presente em Patrimônio Imaterial)', () => {
    const midiaMaterial = obterMidiaCuratorial('DEV-MAT-001', 'MATERIAL_EDIFICADO');
    const midiaArqueologica = obterMidiaCuratorial('DEV-ARQ-001', 'ARQUEOLOGICO');
    const midiaImaterial = obterMidiaCuratorial('DEV-IMA-001', 'IMATERIAL');

    expect(midiaMaterial.audioReferencia).toBeUndefined();
    expect(midiaArqueologica.audioReferencia).toBeUndefined();
    expect(midiaImaterial.audioReferencia).toBeDefined();
    expect(midiaImaterial.audioReferencia?.length).toBeGreaterThanOrEqual(2);
    expect(midiaImaterial.audioReferencia?.[0].url).toBe('/mock-media/toque-tambor.mp3');
    expect(midiaImaterial.audioReferencia?.[1].url).toBe('/mock-media/afinacao-fogo.mp3');
  });

  it('Passo 4 e 5: fornece configuração para vídeo nativo (<video>), imagem 360º do Bumba-meu-boi, embed (<iframe>) e estações 360º', () => {
    const midia = obterMidiaCuratorial(
      'DEV-IMA-002',
      'IMATERIAL',
      'Complexo Cultural do Bumba-meu-boi do Maranhão',
    );
    expect(midia.imagemCapa).toBe('/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg');
    expect(midia.panorama360Url).toBe(
      '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão360.jpg',
    );
    expect(midia.galeriaHistorica.map((i) => i.urlImagem)).toContain(
      '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão1.jpeg',
    );
    expect(midia.videoReferencia.urlNativa).toBe('/mock-media/bumba-boi-loop.mp4');
    expect(midia.videoReferencia.iframeUrl).toContain('https://');
    expect(midia.streetViewIframeUrl).toContain('https://');
    expect(midia.cenas360.length).toBeGreaterThan(0);
  });
});

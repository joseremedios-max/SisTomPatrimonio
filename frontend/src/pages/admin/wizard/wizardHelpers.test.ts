import { describe, expect, it } from 'vitest';
import { resolverEtapaInicialSegura, validarEtapaWizard } from './wizardHelpers';

describe('wizardHelpers — bloqueio da Etapa 1 obrigatória', () => {
  it('bloqueia avanço em qualquer etapa quando Código ou Nome estão vazios', () => {
    expect(validarEtapaWizard(1, '', 'Casarão')).toContain('Código identificador');
    expect(validarEtapaWizard(2, 'DEV-MAT-099', '   ')).toContain('Nome do bem cultural');
    expect(validarEtapaWizard(5, 'DEV-MAT-099', 'Casarão Histórico')).toBeNull();
  });

  it('retorna rascunhos sem Código ou Nome válidos para a Etapa 1', () => {
    expect(resolverEtapaInicialSegura(10, '', '')).toBe(1);
    expect(resolverEtapaInicialSegura(2, 'DEV-MAT-099', '')).toBe(1);
    expect(resolverEtapaInicialSegura(4, 'DEV-MAT-099', 'Casarão Histórico')).toBe(4);
  });
});


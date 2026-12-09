import { useEffect, useState } from 'react';
import type { MalhaMunicipal } from './municipiosGeo';

let emCache: MalhaMunicipal | null = null;

/** Carrega sob demanda a malha municipal (~50 KB) quando `ativo`. */
export function useMalhaMunicipal(ativo: boolean): MalhaMunicipal | null {
  const [malha, setMalha] = useState<MalhaMunicipal | null>(emCache);

  useEffect(() => {
    if (!ativo || malha) return;
    let vivo = true;
    import('./municipiosGeo').then((m) => {
      emCache = m.MALHA_MUNICIPAL;
      if (vivo) setMalha(emCache);
    });
    return () => {
      vivo = false;
    };
  }, [ativo, malha]);

  return ativo ? malha : null;
}

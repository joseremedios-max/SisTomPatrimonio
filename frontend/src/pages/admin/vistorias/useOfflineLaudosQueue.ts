import { useCallback, useEffect, useState } from 'react';
import type { Patologia } from '../../../hooks/useVistoria';
import {
  enfileirarLaudoOffline,
  listarLaudosOfflinePendentes,
  removerLaudoOffline,
  type OfflineLaudoRecord,
} from '../../../utils/offlineDb';

interface UseOfflineLaudosQueueParams {
  registrarLaudo: (
    vistoriaId: string,
    patologias: Patologia[],
    resumo: string,
    recomendacao: string,
    situacaoConservacao?: string,
    nivelRisco?: string,
    origem?: 'PWA_OFFLINE' | 'ONLINE',
  ) => Promise<unknown>;
  onMensagemOperacao: (mensagem: string) => void;
}

export function useOfflineLaudosQueue({
  registrarLaudo,
  onMensagemOperacao,
}: UseOfflineLaudosQueueParams) {
  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [laudosOffline, setLaudosOffline] = useState<OfflineLaudoRecord[]>([]);
  const [laudoOfflineEmEdicaoId, setLaudoOfflineEmEdicaoId] = useState<string | null>(null);

  const atualizarFilaOffline = useCallback(async () => {
    const pendentes = await listarLaudosOfflinePendentes();
    setLaudosOffline(pendentes);
  }, []);

  const sincronizarLaudosPendentes = useCallback(async () => {
    const pendentes = await listarLaudosOfflinePendentes();
    if (pendentes.length === 0) return;

    let sincronizados = 0;
    for (const item of pendentes) {
      try {
        await registrarLaudo(
          item.vistoriaId,
          item.patologias,
          item.resumo,
          item.recomendacao,
          undefined,
          undefined,
          'PWA_OFFLINE',
        );
        await removerLaudoOffline(item.id);
        sincronizados += 1;
      } catch {
        // Permanece na fila para próxima tentativa
      }
    }

    await atualizarFilaOffline();
    if (sincronizados > 0) {
      onMensagemOperacao(
        `${sincronizados} laudo(s) do IndexedDB (offline_laudos) sincronizado(s) com o servidor central para revisão do ADMIN!`,
      );
    }
  }, [atualizarFilaOffline, onMensagemOperacao, registrarLaudo]);

  const salvarNaFilaOffline = useCallback(
    async (registro: {
      id?: string;
      vistoriaId: string;
      patologias: Patologia[];
      resumo: string;
      recomendacao: string;
    }) => {
      await enfileirarLaudoOffline(registro);
      await atualizarFilaOffline();
    },
    [atualizarFilaOffline],
  );

  const descartarRascunhoLocalDispositivo = useCallback(
    async (itemOffline: OfflineLaudoRecord) => {
      await removerLaudoOffline(itemOffline.id);
      await atualizarFilaOffline();
      if (laudoOfflineEmEdicaoId === itemOffline.id) {
        setLaudoOfflineEmEdicaoId(null);
      }
      onMensagemOperacao(
        'Rascunho local descartado do dispositivo móvel (IndexedDB) com sucesso, sem afetar o banco de dados central da SECMA.',
      );
    },
    [atualizarFilaOffline, laudoOfflineEmEdicaoId, onMensagemOperacao],
  );

  useEffect(() => {
    const aoFicarOnline = () => {
      setOnline(true);
      void sincronizarLaudosPendentes();
    };
    const aoFicarOffline = () => setOnline(false);

    window.addEventListener('online', aoFicarOnline);
    window.addEventListener('offline', aoFicarOffline);
    return () => {
      window.removeEventListener('online', aoFicarOnline);
      window.removeEventListener('offline', aoFicarOffline);
    };
  }, [sincronizarLaudosPendentes]);

  return {
    online,
    setOnline,
    laudosOffline,
    laudoOfflineEmEdicaoId,
    setLaudoOfflineEmEdicaoId,
    atualizarFilaOffline,
    sincronizarLaudosPendentes,
    salvarNaFilaOffline,
    descartarRascunhoLocalDispositivo,
  };
}

import { lazy, Suspense, useState } from 'react';
import api from '../../../services/api';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { DossiePublicoDTO, EventoHistoricoPublicoDTO } from '../../../types/publicDossier';
import type { MidiaCuratorialBem } from '../../../components/public/culturalMediaTypes';
import {
  ImagemCuratorialComFallback,
  PlayerAudioImaterial,
  SecaoVideoPatrimonial,
} from '../../../components/public/MultimidiaPatrimonial';
import { Icon, type SipIconName } from '../../../components/sip/Icon';
import { FichaSecao } from './FichaBlocos';
import { formatarData, formatarTamanho, humanizar } from './fichaFormat';

const VisitaVirtual360 = lazy(() =>
  import('../../../components/public/VisitaVirtual360').then((m) => ({ default: m.VisitaVirtual360 }))
);

export function SecaoMultimidia({ bem, midia, num }: { bem: BemCulturalPublicoDTO; midia: MidiaCuratorialBem; num: string }) {
  const [redeLenta, setRedeLenta] = useState(false);
  const mostrarSimulador = import.meta.env.DEV || new URLSearchParams(window.location.search).get('debug') === '1';
  return (
    <FichaSecao
      id="midia"
      num={num}
      titulo="Visita virtual e multimídia"
      acao={
        mostrarSimulador ? (
          <button
            type="button"
            className={`btn sm ${redeLenta ? 'gold' : 'ghost'}`}
            data-testid="btn-simular-rede-lenta"
            aria-pressed={redeLenta}
            onClick={() => setRedeLenta((v) => !v)}
          >
            {redeLenta ? 'Simulação 3G ativa' : 'Testar rede lenta'}
          </button>
        ) : undefined
      }
    >
      <div style={{ display: 'grid', gap: 28 }}>
        <Suspense fallback={<div className="ph-img" style={{ height: 320 }} data-label="Carregando visita virtual…" />}>
          <VisitaVirtual360 nomeBem={bem.nome} midia={midia} simulandoRedeLenta={redeLenta} />
        </Suspense>
        <SecaoVideoPatrimonial videoReferencia={midia.videoReferencia} simulandoRedeLenta={redeLenta} />
        <PlayerAudioImaterial audioReferencia={midia.audioReferencia} simulandoRedeLenta={redeLenta} />
        {midia.galeriaHistorica.length > 0 && (
          <div>
            <div className="caps" style={{ marginBottom: 12 }}>Detalhes e acervo iconográfico</div>
            <div className="mm-galeria">
              {midia.galeriaHistorica.map((item, idx) => (
                <ImagemCuratorialComFallback
                  key={item.titulo}
                  indice={idx}
                  urlImagem={item.urlImagem}
                  titulo={item.titulo}
                  legenda={item.legenda}
                  simulandoRedeLenta={redeLenta}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </FichaSecao>
  );
}

export function SecaoDocumentos({ dossie, num }: { dossie: DossiePublicoDTO | null; num: string }) {
  const documentos = dossie?.documentos ?? [];
  const baseApi = (api.defaults.baseURL || '/api').replace(/\/$/, '');
  return (
    <FichaSecao id="docs" num={num} titulo="Documentos e referências">
      {documentos.length === 0 ? (
        <p className="ficha-empty">Nenhum documento público vinculado a este bem até o momento.</p>
      ) : (
        <div className="ficha-docs">
          {documentos.map((doc) => (
            <a
              key={doc.id}
              className="card ficha-doc"
              href={`${baseApi}/v1/documentos/publicos/${doc.id}/download`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="doc" size={20} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t">{doc.titulo}</div>
                <div className="m">
                  {[humanizar(doc.categoria), formatarTamanho(doc.tamanhoBytes), formatarData(doc.dataDocumento)]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
              <Icon name="down2" size={14} style={{ color: 'var(--ink-3)' }} />
            </a>
          ))}
        </div>
      )}
    </FichaSecao>
  );
}

const ICONE_EVENTO: Record<string, SipIconName> = {
  CONSTRUCAO: 'house',
  INTERVENCAO: 'compass',
  RESTAURO: 'compass',
  TOMBAMENTO: 'shield',
  REGISTRO: 'scroll',
  VISTORIA: 'check',
};

function anoDoEvento(ev: EventoHistoricoPublicoDTO): string {
  const ini = ev.anoInicio ?? (ev.dataInicio ? Number(ev.dataInicio.slice(0, 4)) : undefined);
  const fim = ev.anoFim ?? (ev.dataFim ? Number(ev.dataFim.slice(0, 4)) : undefined);
  if (!ini) return 'Histórico';
  return fim && fim !== ini ? `${ini}–${fim}` : `${ini}`;
}

export function SecaoLinhaDoTempo({ dossie, num }: { dossie: DossiePublicoDTO | null; num: string }) {
  const eventos = [...(dossie?.eventos ?? [])].sort(
    (a, b) => (a.anoInicio ?? Number(a.dataInicio?.slice(0, 4) ?? 0)) - (b.anoInicio ?? Number(b.dataInicio?.slice(0, 4) ?? 0))
  );
  return (
    <FichaSecao id="timeline" num={num} titulo="Linha do tempo">
      {eventos.length === 0 ? (
        <p className="ficha-empty">A cronologia deste bem ainda não foi publicada.</p>
      ) : (
        <div className="ficha-timeline">
          {eventos.map((ev) => (
            <div key={ev.id} className="ficha-tl-item">
              <div className="ficha-tl-dot">
                <Icon name={ICONE_EVENTO[ev.tipo] ?? 'history'} size={9} stroke={2} />
              </div>
              <div className="ficha-tl-year">{anoDoEvento(ev)}</div>
              <div>
                <div className="ficha-tl-title">{ev.titulo}</div>
                {ev.descricao && <div className="ficha-tl-desc">{ev.descricao}</div>}
                <div className="ficha-tl-org">
                  {[humanizar(ev.tipo), ev.organizacaoNome].filter(Boolean).join(' · ')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </FichaSecao>
  );
}

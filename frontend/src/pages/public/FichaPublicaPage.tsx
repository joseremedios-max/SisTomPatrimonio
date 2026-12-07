import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obterMidiaCuratorial } from '../../components/public/culturalMedia';
import { FichaCabecalho, FichaGaleria } from './ficha/FichaTopo';
import { FichaLateral, FichaSumario, type ItemSumario } from './ficha/FichaLateral';
import {
  SecaoHistorico,
  SecaoIdentificacao,
  SecaoLocalizacao,
  SecaoProtecao,
  SecaoSalvaguarda,
} from './ficha/FichaSecoesBase';
import { SecaoDocumentos, SecaoLinhaDoTempo, SecaoMultimidia } from './ficha/FichaSecoesExtras';
import { useFichaPublica } from './ficha/useFichaPublica';

/** Ficha pública do bem cultural (protótipo · FichaScreen). */
export default function FichaPublicaPage() {
  const { id } = useParams<{ id: string }>();
  const { bem, dossie, carregando, erro } = useFichaPublica(id);
  const [copiado, setCopiado] = useState(false);
  const midia = obterMidiaCuratorial(bem?.codigo, bem?.natureza, bem?.nome);

  const secoes = useMemo(() => {
    const lista: (ItemSumario & { visivel: boolean })[] = [
      { id: 'ident', rotulo: 'Identificação', visivel: true },
      { id: 'protec', rotulo: 'Proteção e situação jurídica', visivel: true },
      { id: 'hist', rotulo: 'Histórico', visivel: true },
      { id: 'salv', rotulo: 'Salvaguarda', visivel: Boolean(dossie?.salvaguardas?.length) },
      { id: 'loc', rotulo: 'Localização', visivel: true },
      { id: 'midia', rotulo: 'Visita virtual e multimídia', visivel: true },
      { id: 'docs', rotulo: 'Documentos e referências', visivel: true },
      { id: 'timeline', rotulo: 'Linha do tempo', visivel: true },
    ];
    return lista
      .filter((s) => s.visivel)
      .map((s, i) => ({ id: s.id, rotulo: s.rotulo, num: String(i + 1).padStart(2, '0') }));
  }, [dossie]);
  const sumario = useMemo(() => secoes.map((s) => ({ id: s.id, rotulo: `${s.num} · ${s.rotulo}` })), [secoes]);
  const num = (sid: string) => secoes.find((s) => s.id === sid)?.num ?? '—';

  const compartilhar = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: bem?.nome, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2200);
    } catch {
      /* compartilhamento cancelado pelo usuário */
    }
  };

  if (erro && !bem) {
    return (
      <div className="pub-page">
        <div className="acervo-empty">
          <p>Não foi possível abrir esta ficha.</p>
          <div className="muted" style={{ marginBottom: 16 }}>{erro}</div>
          <Link to="/acervo" className="btn primary">
            ← Voltar ao acervo
          </Link>
        </div>
      </div>
    );
  }

  if (!bem) {
    return (
      <div className="ficha" aria-busy={carregando}>
        <div className="ph-img" style={{ height: 520, border: 0 }} data-label="Carregando ficha…" />
        <div className="ficha-skeleton" aria-hidden="true">
          <div style={{ width: 220 }} />
          <div style={{ width: '60%', height: 48 }} />
          <div style={{ width: '40%' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="ficha">
      <FichaGaleria bem={bem} midia={midia} />
      <FichaCabecalho bem={bem} onCompartilhar={compartilhar} copiado={copiado} />

      <div className="ficha-body">
        <FichaSumario itens={sumario} />

        <main className="ficha-main">
          <SecaoIdentificacao bem={bem} dossie={dossie} num={num('ident')} />
          <SecaoProtecao bem={bem} dossie={dossie} num={num('protec')} />
          <SecaoHistorico bem={bem} dossie={dossie} num={num('hist')} />
          <SecaoSalvaguarda bem={bem} dossie={dossie} num={num('salv')} />
          <SecaoLocalizacao bem={bem} dossie={dossie} num={num('loc')} />
          <SecaoMultimidia bem={bem} midia={midia} num={num('midia')} />
          <SecaoDocumentos dossie={dossie} num={num('docs')} />
          <SecaoLinhaDoTempo dossie={dossie} num={num('timeline')} />
        </main>

        <FichaLateral bem={bem} />
      </div>
    </div>
  );
}

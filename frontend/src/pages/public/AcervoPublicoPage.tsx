import { useState } from 'react';
import { useAcervoPublico } from '../../hooks/useAcervoPublico';
import type { NaturezaBem } from '../../types/dtos';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import { BemCard } from '../../components/sip/acervo/BemCard';
import { BemTabela } from '../../components/sip/acervo/BemTabela';
import { AlternarVisualizacao, CampoBusca, CampoSelect, Paginacao } from '../../components/sip/acervo/CamposAcervo';
import { OPCOES_ORDEM, useListagemAcervo, type OrdemAcervo } from '../../components/sip/acervo/useListagemAcervo';
import { NATUREZAS, NATUREZA_META } from '../../components/sip/natureza';

const TODAS = 'TODAS';

/** Catálogo geral do acervo público (protótipo · AcervoScreen). */
export default function AcervoPublicoPage() {
  const [busca, setBusca] = useState('');
  const [natureza, setNatureza] = useState<NaturezaBem | typeof TODAS>(TODAS);
  const [modo, setModo] = useState<'grid' | 'list'>('grid');
  const { bens, carregando, erro } = useAcervoPublico(busca, natureza === TODAS ? undefined : natureza);
  const lista = useListagemAcervo(bens);

  const titulo = natureza === TODAS ? 'Acervo do patrimônio cultural' : NATUREZA_META[natureza].plural;
  const limpar = () => {
    setBusca('');
    setNatureza(TODAS);
    lista.setMunicipio('Todos');
  };

  return (
    <div className="pub-page">
      <div className="pub-page-head">
        <div>
          <div className="caps">
            Acervo público · {carregando ? '…' : bens.length} {bens.length === 1 ? 'bem publicado' : 'bens publicados'}
          </div>
          <h1 className="pub-page-title">{titulo}</h1>
        </div>
        <AlternarVisualizacao modo={modo} onChange={setModo} />
      </div>

      <div className="acervo-filtros">
        <CampoBusca
          label="Buscar no acervo"
          placeholder="Buscar por nome, município, código ou palavra-chave..."
          value={busca}
          onChange={setBusca}
        />
        <CampoSelect
          label="Natureza"
          value={natureza}
          onChange={(v) => setNatureza(v as NaturezaBem | typeof TODAS)}
          options={[[TODAS, 'Todas'], ...NATUREZAS.map((n) => [n, NATUREZA_META[n].label] as [string, string])]}
        />
        <CampoSelect label="Município" value={lista.municipio} onChange={lista.setMunicipio} options={lista.municipios} />
        <CampoSelect
          label="Ordenar por"
          value={lista.ordem}
          onChange={(v) => lista.setOrdem(v as OrdemAcervo)}
          options={OPCOES_ORDEM}
        />
      </div>

      {erro && (
        <div role="alert" className="card acervo-alert risco">
          Não foi possível carregar o acervo público agora. Tente novamente em instantes.
        </div>
      )}

      {!carregando && !erro && lista.filtrados.length === 0 ? (
        <div className="acervo-empty">
          <p>Nenhum bem público encontrado para os filtros informados.</p>
          <button type="button" className="btn primary" onClick={limpar}>
            Restaurar catálogo completo
          </button>
        </div>
      ) : modo === 'grid' ? (
        <div className="acervo-grid" aria-live="polite" aria-busy={carregando}>
          {lista.itens.map((bem) => (
            <BemCard key={bem.id} bem={bem} />
          ))}
        </div>
      ) : (
        <BemTabela bens={lista.itens} />
      )}

      <Paginacao {...lista.paginacao} />
      <OuvidoriaCta />
    </div>
  );
}

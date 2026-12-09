import { useState } from 'react';
import { useAcervoPublico } from '../../hooks/useAcervoPublico';
import type { NaturezaBem } from '../../types/dtos';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';
import { BemCard } from '../../components/sip/acervo/BemCard';
import { BemTabela } from '../../components/sip/acervo/BemTabela';
import { AlternarVisualizacao, CampoBusca, CampoSelect, Paginacao } from '../../components/sip/acervo/CamposAcervo';
import { OPCOES_ORDEM, useListagemAcervo, type OrdemAcervo } from '../../components/sip/acervo/useListagemAcervo';
import { CATEGORIA_THEMES } from './categoriaThemeConfig';
import { ImaterialGrade } from './categoria/ImaterialGrade';
import { ArqueologicoLista } from './categoria/ArqueologicoLista';

/**
 * Listagem pública por natureza (protótipo · AcervoScreen, ImaterialScreen e
 * ArqueoScreen), alimentada pelo endpoint público filtrado por natureza.
 */
export default function CategoriaPublicaPage({ natureza }: { natureza: NaturezaBem }) {
  const [busca, setBusca] = useState('');
  const [modo, setModo] = useState<'grid' | 'list'>('grid');
  const { bens, carregando, erro } = useAcervoPublico(busca, natureza);
  const lista = useListagemAcervo(bens, natureza === 'MATERIAL_EDIFICADO' ? 12 : 50);
  const tema = CATEGORIA_THEMES[natureza] ?? CATEGORIA_THEMES.MATERIAL_EDIFICADO;
  const [antes, enfase, depois] = tema.titulo;
  const ehMaterial = natureza === 'MATERIAL_EDIFICADO';

  return (
    <div className="pub-page">
      <div className={ehMaterial ? 'pub-page-head' : ''} style={ehMaterial ? undefined : { marginBottom: 32 }}>
        <div>
          <div className="caps">{tema.caps(bens.length)}</div>
          <h1 className={`pub-page-title ${ehMaterial ? '' : 'xl'}`}>
            {antes}
            {enfase && <em>{enfase}</em>}
            {depois}
          </h1>
          {!ehMaterial && <p className="pub-page-lead">{tema.lead}</p>}
        </div>
        {ehMaterial && <AlternarVisualizacao modo={modo} onChange={setModo} />}
      </div>

      <div className={`acervo-filtros ${ehMaterial ? '' : 'cols-3'}`}>
        <CampoBusca label="Buscar nesta natureza" placeholder={tema.placeholderBusca} value={busca} onChange={setBusca} />
        <CampoSelect label="Município" value={lista.municipio} onChange={lista.setMunicipio} options={lista.municipios} />
        <CampoSelect
          label="Ordenar por"
          value={lista.ordem}
          onChange={(v) => lista.setOrdem(v as OrdemAcervo)}
          options={OPCOES_ORDEM.filter(([k]) => k !== 'natureza')}
        />
      </div>

      {erro && (
        <div role="alert" className="card acervo-alert risco">
          Não foi possível carregar os bens desta natureza agora. Tente novamente em instantes.
        </div>
      )}

      {!carregando && !erro && lista.filtrados.length === 0 ? (
        <div className="acervo-empty">
          <p>Nenhum registro público encontrado para esta busca.</p>
          <button type="button" className="btn primary" onClick={() => setBusca('')}>
            Limpar busca
          </button>
        </div>
      ) : natureza === 'IMATERIAL' ? (
        <ImaterialGrade bens={lista.itens} />
      ) : natureza === 'ARQUEOLOGICO' ? (
        <ArqueologicoLista bens={lista.itens} />
      ) : modo === 'grid' ? (
        <div className="acervo-grid" aria-live="polite" aria-busy={carregando}>
          {lista.itens.map((bem) => (
            <BemCard key={bem.id} bem={bem} />
          ))}
        </div>
      ) : (
        <BemTabela bens={lista.itens} />
      )}

      {ehMaterial && <Paginacao {...lista.paginacao} />}
      <OuvidoriaCta />
    </div>
  );
}

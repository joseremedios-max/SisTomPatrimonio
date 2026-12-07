import { useAcervoPublico } from '../../hooks/useAcervoPublico';
import { AtlasPainel } from './mapa/AtlasPainel';
import { AtlasPalco } from './mapa/AtlasPalco';
import { useAtlas } from './mapa/useAtlas';

/**
 * Atlas do patrimônio no Maranhão: painel com busca, filtros e lista por
 * município ao lado da carta estadual, com marcadores agrupados por proximidade.
 */
export default function MapaPublicoPage() {
  const { bens, carregando, erro } = useAcervoPublico();
  const atlas = useAtlas(bens);

  return (
    <section
      className="atlas"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && atlas.selecionado) atlas.selecionar(null);
      }}
    >
      <AtlasPainel atlas={atlas} carregando={carregando} erro={erro} />
      <AtlasPalco atlas={atlas} carregando={carregando} />
    </section>
  );
}

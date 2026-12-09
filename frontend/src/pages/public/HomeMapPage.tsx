import { useAcervoPublico } from '../../hooks/useAcervoPublico';
import { HomeHero } from './home/HomeHero';
import {
  HomeCategorias,
  HomeDestaque,
  HomeIndicadores,
  HomeMapaCta,
  HomeObjetivo,
} from './home/HomeSecoes';

/** Página inicial pública — estrutura editorial do protótipo SIP (§ 01 a § 04). */
export default function HomeMapPage() {
  const { bens } = useAcervoPublico();
  const destaque = bens.find((b) => b.natureza === 'MATERIAL_EDIFICADO') ?? bens[0];

  return (
    <div>
      <HomeHero bens={bens} />
      <HomeIndicadores bens={bens} />
      <HomeObjetivo />
      <HomeCategorias bens={bens} />
      <HomeMapaCta bens={bens} />
      <HomeDestaque bem={destaque} />
    </div>
  );
}

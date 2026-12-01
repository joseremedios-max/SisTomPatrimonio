import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bemCulturalService } from '../../services/bemCulturalService';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../types/dtos';
import type { PublicMapMarker } from '../../components/map/MapContainer';
import { HeroSection } from '../../components/public/HeroSection';
import { CategoriaNav } from '../../components/public/CategoriaNav';
import { Destaques } from '../../components/public/Destaques';
import { MapaPublico } from '../../components/public/MapaPublico';
import { OuvidoriaCta } from '../../components/public/OuvidoriaCta';

export default function HomeMapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const naturezaUrl = (searchParams.get('natureza') as NaturezaBem) || '';

  const [busca, setBusca] = useState('');
  const [naturezaAtiva, setNaturezaAtiva] = useState<NaturezaBem | ''>(naturezaUrl);
  const [bensDestaque, setBensDestaque] = useState<BemCulturalPublicoDTO[]>([]);
  const [carregandoBens, setCarregandoBens] = useState(true);
  const [total, setTotal] = useState<number | null>(null);
  const [markers, setMarkers] = useState<PublicMapMarker[]>([]);

  useEffect(() => {
    setNaturezaAtiva(naturezaUrl);
  }, [naturezaUrl]);

  const handleSelecionarNatureza = (novaNatureza: NaturezaBem | '') => {
    setNaturezaAtiva(novaNatureza);
    if (novaNatureza) {
      setSearchParams({ natureza: novaNatureza });
    } else {
      setSearchParams({});
    }
  };

  useEffect(() => {
    setCarregandoBens(true);
    const timer = window.setTimeout(() => {
      bemCulturalService
        .listarPublicos(busca || undefined, naturezaAtiva || undefined)
        .then((page) => {
          setBensDestaque(page.content);
        })
        .catch(() => setBensDestaque([]))
        .finally(() => setCarregandoBens(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [busca, naturezaAtiva]);

  useEffect(() => {
    bemCulturalService
      .mapaPublico(busca || undefined)
      .then((mapa) => {
        setTotal(mapa.features.length);
        const convertidos: PublicMapMarker[] = mapa.features
          .filter((f) => Array.isArray(f.geometry?.coordinates) && f.geometry.coordinates.length >= 2)
          .map((f) => ({
            id: String(f.properties?.codigo || f.id),
            longitude: Number(f.geometry.coordinates[0]),
            latitude: Number(f.geometry.coordinates[1]),
            title: f.properties?.nome || 'Bem Cultural',
            description: f.properties?.natureza || undefined,
          }));
        setMarkers(convertidos);
      })
      .catch(() => setTotal(null));
  }, [busca]);

  const handleSelecionarExposicao = (termo: string) => {
    setBusca(termo);
    const secao = document.getElementById('secao-destaques');
    if (secao) {
      secao.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 1. Hero Section Imersivo (Estilo Google Arts & Culture) */}
      <HeroSection busca={busca} onBuscaChange={setBusca} totalAcervo={total} />

      {/* 2. Navegação pelas 4 Naturezas do Patrimônio */}
      <CategoriaNav
        naturezaAtiva={naturezaAtiva}
        onSelecionarNatureza={handleSelecionarNatureza}
      />

      {/* 3. Coleções em Destaque e Exposições Virtuais (Storytelling Europeana) */}
      <Destaques
        bens={bensDestaque}
        carregando={carregandoBens}
        onSelecionarExposicao={handleSelecionarExposicao}
      />

      {/* 4. Mapa Cultural Interativo com Roteiros e Cards Hover */}
      <MapaPublico markers={markers} total={total} />

      {/* 5. CTA de Cidadania e Transparência (Ouvidoria Integrada) */}
      <OuvidoriaCta />
    </div>
  );
}

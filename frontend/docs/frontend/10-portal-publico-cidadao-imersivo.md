# 10 - Portal Público Cidadão: Plataforma de Descoberta Cultural e Visita Virtual 360º (SIP-MA)

Este documento descreve a arquitetura, o conceito de UX/UI, os componentes implementados e os fluxos de verificação do **Portal Público Cidadão** do **SIP-MA (Sistema de Informação do Patrimônio do Maranhão)**.

---

## 1. Visão Estratégica e Referências de Design (UX/UI)

O Portal Público Cidadão foi concebido para transformar a face aberta do SIP-MA de um catálogo técnico em uma **Plataforma de Descoberta Cultural, Pesquisa e Engajamento Cidadão**, combinando três pilares de referência internacional:

1. **Credibilidade Institucional e Sobriedade Tipográfica (*UBS Global Wealth Management / PIMCO / Gov.br / IPHAN*):**
   - Hierarquia tipográfica clara combinando títulos editoriais serifados (`Merriweather` / `Georgia`) com corpo e metadados técnicos em fonte sem serifa de alta legibilidade (`Inter`).
   - Espaço negativo (*Negative Space*) generoso, bordas sutis e paleta institucional inspirada nas cores do Maranhão em tons sóbrios (azul escuro institucional `#0b1829` / `#0F2C3D`, branco gelo `#F8FAFC`, dourado patrimonial `#C59B27` e terracota `#A8422A`).
2. **Imersão Visual e Storytelling Curatorial (*Google Arts & Culture / Europeana*):**
   - *Hero Section* cinematográfica em tela cheia (`min-h-[82vh]`) com arte geométrica de azulejaria colonial ludovicense.
   - Coleções curadas e exposições narrativas temáticas (*Caminhos e Sotaques do Bumba-meu-boi*, *A Herança Colonial Atlântica de Alcântara*, *Mestres da Parelha e Rodas de Tambor de Crioula*).
   - Páginas de detalhe concebidas como exposições digitais, com galerias assimétricas em formato **Masonry** e recortes históricos escaneáveis.
3. **Visitas Virtuais 360º e Paisagem Sonora (*Era Virtual / Visite Museu*):**
   - Visualizador panorâmico **360º interativo** integrado diretamente na página de cada bem cultural (`/bens/:id`), com estações de visitação, *hotspots* informativos clicáveis e giro em tempo real (`0°–360°`).
   - Sintetizador de **Paisagem Sonora Cultural** baseado na **Web Audio API** nativa do navegador, reproduzindo atmosferas acústicas condizentes com a natureza do bem (matracas e pandeirões para bens imateriais, brisa costeira atlântica para conjuntos coloniais e ambiência arqueológica para sambaquis).

---

## 2. Arquitetura Sequencial dos 6 Módulos Implementados

A construção segue uma estrutura modular de cima para baixo, orquestrada por [`PublicLayout.tsx`](../../src/layout/PublicLayout.tsx) e [`HomeMapPage.tsx`](../../src/pages/public/HomeMapPage.tsx):

### Etapa 1: Layout Mestre (`PublicLayout.tsx`, `Header.tsx`, `Footer.tsx`)
- **Arquivos:**
  - [`src/layout/PublicLayout.tsx`](../../src/layout/PublicLayout.tsx)
  - [`src/components/layout/Header.tsx`](../../src/components/layout/Header.tsx)
  - [`src/components/layout/Footer.tsx`](../../src/components/layout/Footer.tsx)
- **Implementação:**
  - **Header Adaptativo:** Na rota principal (`/`), adota fundo translúcido escuro (`bg-[#0b1829]/85 backdrop-blur-md`) integrado à *Hero Section*, contendo faixa institucional superior (`Governo do Estado do Maranhão · SECMA · IPHAN`), logotipo do SIP-MA à esquerda e links de navegação à direita (**Vitrine Cultural**, **Exposições**, **Naturezas**, **Tour 360º**, **Mapa Cultural**, **Catálogo**, **Ajude a Proteger** e acesso restrito **Gestão SECMA**).
  - **Área Central (`<Outlet />`):** Renderizada dentro de `<main id="conteudo-principal">` com link de salto rápido para acessibilidade WCAG 2.1 AA.
  - **Footer Institucional em 4 Colunas:** Apresenta identidade institucional, selos oficiais (`SECMA-MA`, `IPHAN`, `UNESCO`), links rápidos de descoberta cultural, transparência ativa (Lei nº 12.527/2011) e atalho para a Ouvidoria Patrimonial.

---

### Etapa 2: Hero Section e Busca Semântica Central (`HeroSection.tsx`)
- **Arquivo:** [`src/components/public/HeroSection.tsx`](../../src/components/public/HeroSection.tsx)
- **Implementação:**
  - Painel de impacto visual ocupando `min-h-[82vh]` com padrões vetoriais de azulejaria colonial portuguesa e maranhense em alta definição.
  - Título editorial **"Descubra o Patrimônio Vivo do Maranhão"** acompanhado de indicadores dinâmicos em tempo real (quantidade de bens homologados, municípios mapeados, tours 360º disponíveis e sigilo arqueológico ativo).
  - **Barra de Busca Semântica Centralizada:** Aceita termos naturais (*"O que você quer explorar no Maranhão hoje?"*), filtra instantaneamente a vitrine e o mapa, e registra cada termo digitado e submetido no console via `console.log('[SIP-MA Busca Cultural]:', valor)` para rastreabilidade e telemetria de pesquisa.
  - **Chips de Descoberta Rápida:** Botões temáticos (*Azulejaria Colonial*, *Bumba-meu-boi*, *Ruínas de Alcântara*, *Tambor de Crioula*, *Sambaquis*) que acionam filtros imediatos.

---

### Etapa 3: Coleções em Destaque e Exposições Virtuais (`Destaques.tsx` & `culturalMedia.ts`)
- **Arquivos:**
  - [`src/components/public/Destaques.tsx`](../../src/components/public/Destaques.tsx)
  - [`src/components/public/culturalMedia.ts`](../../src/components/public/culturalMedia.ts)
- **Implementação:**
  - Consome dinamicamente a rota pública `GET /api/v1/bens-culturais/publicos` do backend Spring Boot.
  - Renderiza os bens culturais em um **CSS Grid responsivo** (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) com cartões editoriais contendo:
    - Ilustração vetorial curatorial exclusiva de acordo com o bem cultural (`DEV-MAT-001`, `DEV-MAT-002`, `DEV-IMA-001`, `DEV-IMA-002`, `DEV-ARQ-001`).
    - Selos de natureza, status de proteção e badge interativo **Tour 360º**.
    - Recorte histórico/época, localização territorial e resumo curatorial.
  - **Bloco "Exposições Virtuais & Narrativas" (Estilo Europeana):** Três coleções temáticas em destaque que filtram o acervo ao serem clicadas:
    1. *Caminhos e Sotaques do Bumba-meu-boi*
    2. *A Herança Colonial Atlântica de Alcântara*
    3. *Mestres da Parelha e Rodas de Tambor de Crioula*

---

### Etapa 4: Navegação pelas 4 Naturezas do Patrimônio (`CategoriaNav.tsx`)
- **Arquivo:** [`src/components/public/CategoriaNav.tsx`](../../src/components/public/CategoriaNav.tsx)
- **Implementação:**
  - Grade com **4 blocos quadrados interativos**:
    1. **Material Edificado** (`?natureza=MATERIAL`) — Centros históricos, solares azulejados, igrejas e ruínas coloniais.
    2. **Patrimônio Imaterial** (`?natureza=IMATERIAL`) — Saberes, celebrações, sotaques do Bumba-meu-boi e rodas de Tambor de Crioula.
    3. **Sítios Arqueológicos** (`?natureza=ARQUEOLOGICO`) — Sambaquis pré-coloniais, artefatos cerâmicos e vestígios históricos.
    4. **Acervos & Visão Integral** (`/`) — Coleções completas integradas.
  - **Sincronização com a URL:** Ao clicar em qualquer bloco, [`HomeMapPage.tsx`](../../src/pages/public/HomeMapPage.tsx) atualiza a query string (`/?natureza=IMATERIAL`, etc.) via `useSearchParams`, refletindo visualmente a seleção ativa e filtrando os resultados das seções subsequentes.

---

### Etapa 5: Mapa Cultural Interativo com Tema Limpo e Hover Cards (`MapaPublico.tsx`, `MapContainer.tsx`, `LeafletClusters.tsx`)
- **Arquivos:**
  - [`src/components/public/MapaPublico.tsx`](../../src/components/public/MapaPublico.tsx)
  - [`src/components/map/MapContainer.tsx`](../../src/components/map/MapContainer.tsx)
  - [`src/components/map/LeafletClusters.tsx`](../../src/components/map/LeafletClusters.tsx)
- **Implementação:**
  - **Tema Cartográfico Limpo (*CartoDB Positron*):** Configurado como camada padrão (`defaultBasemap="cultural"`) no Portal Público para remover o excesso de poluição visual viária e destacar a hidrografia, a Baía de São Marcos e os pontos culturais. O usuário também pode alternar para **Vetorial Urbano (OSM)** ou **Satélite (Esri)**.
  - **Roteiros Culturais Sugeridos:** Botões interativos que filtram e enquadram rotas históricas no mapa:
    - *Visão Estadual Completa*
    - *Rota Patrimônio Mundial (São Luís)*
    - *Travessia Atlântica (Alcântara)*
    - *Território Arqueológico & Sambaquis*
  - **Hover Cards Estilizados (`<Tooltip>`):** Ao passar o mouse sobre qualquer marcador individual no mapa, um card flutuante exibe instantaneamente a miniatura artística do bem, código oficial, selo de natureza, município/UF e época histórica, além de manter o suporte a *clusters* espaciais e clique para abrir a exposição completa.

---

### Etapa 6: Ouvidoria Cidadã (`OuvidoriaCta.tsx`) e Visita Virtual 360º (`VisitaVirtual360.tsx` & `FichaPublicaPage.tsx`)
- **Arquivos:**
  - [`src/components/public/OuvidoriaCta.tsx`](../../src/components/public/OuvidoriaCta.tsx)
  - [`src/components/public/VisitaVirtual360.tsx`](../../src/components/public/VisitaVirtual360.tsx)
  - [`src/pages/public/FichaPublicaPage.tsx`](../../src/pages/public/FichaPublicaPage.tsx)
- **Implementação:**
  - **Banner CTA da Ouvidoria Cidadã (`OuvidoriaCta.tsx`):** Faixa institucional posicionada imediatamente acima do rodapé com a chamada *"Ajude-nos a proteger nossa história. Viu algum dano ao patrimônio?"*, explicação do fluxo em 3 etapas e botões diretos para **Reportar Inconsistência ou Dano** (`/reportar-inconsistencia`) e **Monitor de Imóveis em Risco** (`/protecao`).
  - **Exposição Digital e Visita Virtual 360º (`FichaPublicaPage.tsx` + `VisitaVirtual360.tsx`):**
    - **Visualizador Panorâmico 360º:** Permite arrastar o cenário horizontalmente, ajustar o ângulo de visão (`0° a 360°`), ativar rotação contínua, expandir em tela cheia, alternar entre estações panorâmicas e clicar em **Hotspots numerados** para ler notas arquitetônicas, históricas e antropológicas.
    - **Paisagem Sonora Cultural (Web Audio API):** Botão *"Ouvir Ambiente"* que sintetiza em tempo real a ambiência sonora correspondente ao patrimônio visitado sem depender de arquivos externos pesados.
    - **Galeria Curatorial Masonry:** Grade assimétrica com detalhes arquitetônicos, iconográficos e documentais do bem.

---

## 3. Integração com o Backend e Dados Semeados (`dev`)

No backend Spring Boot, a listagem pública (`GET /api/v1/bens-culturais/publicos`) é servida por [`BemCulturalController.java`](../../../backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/BemCulturalController.java) e [`BemCulturalService.java`](../../../backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java), retornando bens homologados (`TOMBADO`, `REGISTRADO`, `ACAUTELADO`) com sanitização automática de coordenadas sensíveis para bens arqueológicos (`RN03`).

Ao iniciar com `SPRING_PROFILES_ACTIVE=dev`, a classe [`DevPatrimonyDataInitializer.java`](../../../backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/DevPatrimonyDataInitializer.java) garante 5 bens culturais públicos representativos do Maranhão:

| Código | Título | Natureza | Status | Município |
| :--- | :--- | :--- | :--- | :--- |
| **`DEV-MAT-001`** | Centro Histórico de São Luís | `MATERIAL_EDIFICADO` | `TOMBADO` | São Luís / MA |
| **`DEV-MAT-002`** | Conjunto Arquitetônico e Urbanístico de Alcântara | `MATERIAL_EDIFICADO` | `TOMBADO` | Alcântara / MA |
| **`DEV-IMA-001`** | Tambor de Crioula do Maranhão | `IMATERIAL` | `REGISTRADO` | São Luís / MA |
| **`DEV-IMA-002`** | Complexo Cultural do Bumba-meu-boi do Maranhão | `IMATERIAL` | `REGISTRADO` | São Luís / MA |
| **`DEV-ARQ-001`** | Sítio Arqueológico Experimental (Sambaqui do Bacanga) | `ARQUEOLOGICO` | `ACAUTELADO` | São Luís / MA |

---

## 4. Checklist de Verificação Homologada

| Etapa | Componente Principal | Critério de Verificação | Status |
| :--- | :--- | :--- | :---: |
| **1. Layout Mestre** | `PublicLayout.tsx`, `Header.tsx`, `Footer.tsx` | Header translúcido no topo, navegação responsiva, `<Outlet />` central e Footer institucional 4 colunas. | ✅ Homologado |
| **2. Hero Section** | `HeroSection.tsx` | Painel em tela cheia (`82vh`), título de impacto, chips rápidos e busca semântica registrando `console.log('[SIP-MA Busca Cultural]:', valor)`. | ✅ Homologado |
| **3. Destaques & Exposições** | `Destaques.tsx`, `culturalMedia.ts` | Consumo dinâmico de `GET /api/v1/bens-culturais/publicos`, cards em CSS Grid responsivo e 3 exposições temáticas. | ✅ Homologado |
| **4. Navegação por Natureza** | `CategoriaNav.tsx` | 4 blocos elegantes atualizando a URL (`/?natureza=MATERIAL`, `IMATERIAL`, `ARQUEOLOGICO`) e filtrando vitrine/mapa. | ✅ Homologado |
| **5. Mapa Cultural** | `MapaPublico.tsx`, `MapContainer.tsx`, `LeafletClusters.tsx` | Tema limpo CartoDB Positron (`cultural`), rotas sugeridas, clusters espaciais e Hover Cards estilizados (`<Tooltip>`). | ✅ Homologado |
| **6. Ouvidoria CTA & Tour 360º** | `OuvidoriaCta.tsx`, `VisitaVirtual360.tsx`, `FichaPublicaPage.tsx` | Faixa CTA acima do rodapé + Ficha Pública com Tour 360º interativo, hotspots, áudio Web Audio API e galeria Masonry. | ✅ Homologado |
| **7. Iconografia Exclusiva & Páginas Internas** | `SipmaIcons.tsx`, `AcervoPublicoPage.tsx`, `CategoriaPublicaPage.tsx`, `ReportarInconsistenciaPage.tsx`, `LoginPage.tsx` | Logotipo oficial, brasões do Footer, ícones autorais (azulejo, tambor, urna sambaqui, lupa, setas) e páginas internas com design unificado à Vitrine Cultural. | ✅ Homologado |
| **8. Validação Multimídia e Resiliência 3G** | `public/mock-media/`, `MultimidiaPatrimonial.tsx`, `VisitaVirtual360.tsx`, `multimediaValidation.test.ts` | Mock assets fora de `src/`, fallback `onError` (`LogoGovernoPlaceholder`), player de áudio condicional (`audioReferencia`) com exclusão mútua, `<video>` vs `<iframe>`, captura `touch-action: none` no 360º e Skeletons para rede lenta 3G. | ✅ Homologado |


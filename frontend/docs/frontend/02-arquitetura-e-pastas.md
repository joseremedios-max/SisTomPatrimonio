# 02 - Arquitetura e Estrutura de Pastas (SisTomPatrimonio-web)

## 📂 Árvore de Diretórios do Projeto (`src/`)

```text
src/
├── assets/                  # Recursos visuais (imagens, ícones GIS, brasões e estilos globais)
├── components/              # Componentes de interface reutilizáveis
│   ├── ui/                  # Componentes atômicos (Button, Input, Modal, DataTable, Toast)
│   ├── forms/               # Componentes de formulário (FileUploadZone.tsx, Select)
│   ├── map/                 # Visualização cartográfica (MapContainer, LeafletClusters, GeoJsonLayer)
│   ├── public/              # Portal Público Imersivo (HeroSection, Destaques, CategoriaNav, MapaPublico, OuvidoriaCta, VisitaVirtual360, culturalMedia)
│   ├── timeline/            # Visualizações de histórico (EventoBemTimeline.tsx)
│   └── layout/              # Elementos visuais (Header, Sidebar, Footer)
├── context/                 # Provedores de estado global (AuthContext.tsx)
├── hooks/                   # Custom Hooks reativos (useBemCultural.ts, useVistoria.ts)
├── layout/                  # Molduras visuais (PublicLayout.tsx, AdminLayout.tsx)
├── pages/                   # Telas da aplicação organizadas por domínio
│   ├── public/              # Portal Público do Cidadão (Acesso anônimo)
│   └── admin/               # Painel Administrativo (Acesso restrito RBAC)
├── routes/                  # Gerenciamento de navegação (AppRoutes.tsx, ProtectedRoute.tsx)
├── services/                # Camada de comunicação HTTP (api.ts, serviços de domínio)
├── types/                   # Tipagem estática TypeScript (dtos.ts, enums.ts, jsonb.ts)
└── utils/                   # Utilitários puros (formatters.ts, cnjValidator.ts, geojsonUtils.ts)
```

---

## 🏛️ Dual-Face Architecture (Dupla Interface)

O sistema adota uma separação estrita em dois grandes módulos funcionais:

1. **Portal Público Cidadão (`PublicLayout.tsx`):**
   - **Público-alvo:** Cidadãos, estudantes, pesquisadores e turistas.
   - **Características:** Plataforma de Descoberta Cultural e Engajamento inspirada em *Google Arts & Culture*, *Europeana*, *Era Virtual / Visite Museu*, *UBS* e *IPHAN*. Inclui *Hero Section* com busca semântica (`HeroSection.tsx`), Coleções em Destaque e Exposições Virtuais (`Destaques.tsx`), Navegação pelas 4 Naturezas via URL (`CategoriaNav.tsx`), Mapa Cultural com tema CartoDB Positron e *Hover Cards* (`MapaPublico.tsx`), Ouvidoria Cidadã (`OuvidoriaCta.tsx`) e Ficha Pública Imersiva com **Visita Virtual 360º**, paisagem sonora Web Audio API e galeria Masonry (`FichaPublicaPage.tsx`, `VisitaVirtual360.tsx`). Coordenadas arqueológicas exatas são omitidas/generalizadas por lei (`RN03`).

2. **Painel Administrativo (`AdminLayout.tsx`):**
   - **Público-alvo:** Peritos da SECMA, técnicos do IPHAN, consultores e procuradores jurídicos.
   - **Características:** Exige autenticação por JWT/2FA, roteamento protegido por perfil (RBAC), formulários de edição com salvamento em `JSONB`, emissão de laudos de vistoria e trilha de auditoria.

---

## 🛡️ Roteamento e Controle de Acesso (RBAC)

O arquivo `AppRoutes.tsx` gerencia as rotas utilizando o `React Router DOM v6`. A segurança é exercida pelo componente `<ProtectedRoute />`:

```tsx
// Exemplo de rota protegida por perfil no AppRoutes.tsx
<Route
  path="/admin/vistorias"
  element={
    <ProtectedRoute perfisPermitidos={['ADMIN', 'TECNICO']}>
      <VistoriasPage />
    </ProtectedRoute>
  }
/>
```

### Perfis de Acesso Mapeados:
- `ADMIN`: Gestão total do sistema, usuários e auditoria imutável.
- `TECNICO`: Vistorias periciais, cadastro de bens e emissão de laudos.
- `CONSULTOR`: Peritos externos com permissão de leitura e pareceres.
- `JURIDICO`: Acompanhamento de ações civis e embargos (padrão CNJ).
- `LEITOR`: Visualização de dados internos restritos sem poder de edição.
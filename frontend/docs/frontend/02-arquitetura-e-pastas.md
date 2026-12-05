# 02 — Arquitetura e Estrutura de Pastas (`frontend/`)

> Para o inventário dinâmico atualizado com todos os arquivos e linhas de `frontend/src/`, consulte [`docs/generated/FRONTEND_INDEX.md`](../../../docs/generated/FRONTEND_INDEX.md) e [`docs/generated/REPO_CONTEXT.md`](../../../docs/generated/REPO_CONTEXT.md).

## Estrutura Principal (`frontend/src/`)

```text
src/
├── assets/         # Recursos visuais, ícones e estilos globais (Tailwind v4 em @layer base)
├── components/     # Componentes reutilizáveis (icons, layout, map, public, ui, upload)
├── context/        # Estado de autenticação (AuthContext.tsx) e mapa (MapContext.tsx)
├── hooks/          # Custom hooks globais (useAuth.ts)
├── layout/         # PublicLayout.tsx, AdminLayout.tsx e AdminSidebarContent.tsx
├── mocks/          # Dados de demonstração para fallback controlado em ambiente DEV
├── pages/
│   ├── public/     # Portal Público do Cidadão (Home, Acervo, Categorias, Ficha, Ouvidoria)
│   └── admin/      # Painel Técnico-Administrativo por módulos (vistorias, juridico, protecao, etc.)
├── routes/         # AppRoutes.tsx (lazy-loading de páginas) e ProtectedRoute.tsx (RBAC)
├── services/       # Cliente Axios (api.ts com refresh via HttpOnly) e serviços de domínio
├── types/          # Contratos TypeScript (dtos.ts, enums.ts)
└── utils/          # offlineDb.ts (IndexedDB), geojsonUtils.ts, formatters.ts, multimediaValidation.ts
```

---

## Dual-Face Architecture (Dupla Interface)

1. **Portal Público Cidadão (`PublicLayout.tsx`):**
   - Acesso anônimo e responsivo para cidadãos, pesquisadores e turistas.
   - Reúne *Hero Section* com busca semântica (`HeroSection.tsx`), Coleções e Exposições (`Destaques.tsx`), Navegação por Naturezas (`CategoriaNav.tsx`), Mapa Cultural com obfuscação arqueológica (`MapaPublico.tsx`), Ouvidoria (`OuvidoriaCta.tsx`, `ReportarInconsistenciaPage.tsx`) e Ficha Pública com **Visita Virtual 360º** carregada via `React.lazy` (`FichaPublicaPage.tsx`, `VisitaVirtual360.tsx`), áudio imaterial e vídeo.
2. **Painel Técnico-Administrativo (`AdminLayout.tsx`):**
   - Exige sessão JWT autenticada (access token em memória + cookie `HttpOnly`) e verificação por perfil via `<ProtectedRoute />`.
   - Menu lateral responsivo (desktop fixo e gaveta mobile/tablet via `AdminSidebarContent.tsx`) cobrindo os módulos de Acervo, Vistorias PWA, Proteção/Tombamento, Salvaguarda, Jurídico CNJ, Cofre Digital, Risco, Georreferenciamento, Relatórios BI, Auditoria, Usuários e Configurações.

---

## Roteamento e Controle de Acesso (RBAC)

O arquivo [`src/routes/AppRoutes.tsx`](../../src/routes/AppRoutes.tsx) utiliza **React Router DOM v7** com *code splitting* (`React.lazy` + `Suspense`) e o wrapper `<ProtectedRoute />`:

```tsx
<Route element={<ProtectedRoute perfisPermitidos={['ADMIN', 'TECNICO', 'CONSULTOR']} />}>
  <Route path="/admin/vistorias" element={<VistoriasPage />} />
</Route>
```

### Perfis de Acesso RBAC
- `ADMIN`: gestão integral, governança de usuários, configurações globais e homologações finais.
- `TECNICO`: cadastro e publicação de bens, vistorias, processos de proteção, salvaguarda, GIS e leitura técnica de auditoria.
- `CONSULTOR`: operação de vistorias (incluindo offline em campo) e rascunhos próprios.
- `JURIDICO`: autuação, movimentação e controle de sigilo de processos judiciais (padrão CNJ).
- `LEITOR`: visualização institucional em modo somente leitura.

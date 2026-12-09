# SIP-MA Frontend — Portal Cidadão, Painel RBAC & PWA Offline-First

Aplicação Web e Progressive Web App (PWA) do **Sistema de Informação do Patrimônio Cultural do Maranhão (SIP-MA)**.

Para a visão Full-Stack e os guardrails globais, consulte o [README raiz](../README.md) e [AGENTS.md](../AGENTS.md).

> [!NOTE]
> As métricas, tabela de rotas e índice de documentação abaixo são sincronizados automaticamente a partir do código-fonte por [`../scripts/generate-context.mjs`](../scripts/generate-context.mjs).

---

## Stack & Inventário Vivo (Auto-Gerado)

<!-- SIPMA:FRONTEND_METRICS:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
- **Stack Detectada:** React **19.2.8** · TypeScript **6.0.2** · Vite **8.3.0** · Tailwind CSS **4.3.3** · React Router DOM **7.18.4**
- **UI, Mapas & Dados:** TanStack React Query **5.104.2** · Leaflet **1.9.4** · Photo Sphere Viewer **6.2.3** · IndexedDB nativo (`src/utils/offlineDb.ts`)
- **Qualidade & Código:** **238** arquivos em `src/` · **31** rotas · **6** suítes Vitest (**5.0.4**) · Oxlint (**1.81.0**)
- **Inventário completo:** [docs/generated/FRONTEND_INDEX.md](../docs/generated/FRONTEND_INDEX.md)
<!-- SIPMA:FRONTEND_METRICS:END -->

### Arquitetura e Diferenciais Principais
- **Identidade Visual (*Herança Azulejar Contemporânea*):** Tailwind CSS v4 em [`src/assets/styles/globals.css`](src/assets/styles/globals.css) com `@layer base` protegendo a cascata de links e botões.
- **Iconografia Autoral SVG:** brasões institucionais e ícones próprios reunidos via barrel [`src/components/icons/SipmaIcons.tsx`](src/components/icons/SipmaIcons.tsx) (`LogoIcons`, `HeritageIcons`, `AdminIcons`).
- **Cartografia Web (GIS):** Leaflet + React-Leaflet com *Esri World Imagery*, desenho de poligonais em SIRGAS 2000 (`EPSG:4326`), edição de vértices e mascaramento arqueológico público (Lei Federal nº 3.924/1961).
- **Experiência Imersiva 360º & Multimídia:** visualizador WebGL `VisitaVirtual360` carregado sob demanda com `React.lazy`, player de áudio imaterial e vídeo curatorial com skeletons de carregamento.
- **Autenticação OWASP & Offline-First:** sessão gerenciada por [`AuthContext`](src/context/AuthContext.tsx) com access token em memória + refresh via cookie `HttpOnly` ([`src/services/api.ts`](src/services/api.ts)), e persistência offline em IndexedDB ([`src/utils/offlineDb.ts`](src/utils/offlineDb.ts)).

---

## Rotas e Módulos (Auto-Gerado de `AppRoutes.tsx`)

<!-- SIPMA:FRONTEND_ROUTES:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
| Rota | Componente | Acesso / Perfis |
| :--- | :--- | :--- |
| `/` | `HomeMapPage` | Publico |
| `/mapa` | `MapaPublicoPage` | Publico |
| `/mapa/sao-luis` | `SaoLuisPage` | Publico |
| `/sobre` | `SobrePage` | Publico |
| `/acervo` | `AcervoPublicoPage` | Publico |
| `/acervo/material` | `CategoriaPublicaPage` | Publico |
| `/acervo/imaterial` | `CategoriaPublicaPage` | Publico |
| `/acervo/arqueologico` | `CategoriaPublicaPage` | Publico |
| `/acervo/:id` | `FichaPublicaPage` | Publico |
| `/ficha/:id` | `FichaPublicaPage` | Publico |
| `/relatar-inconsistencia` | `ReportarInconsistenciaPage` | Publico |
| `/reportar-inconsistencia` | `ReportarInconsistenciaPage` | Publico |
| `/admin/login` | `LoginPage` | Publico |
| `/admin/2fa` | `TwoFactorPage` | Publico |
| `/admin/recuperar-credenciais` | `RecoverCredentialsPage` | Publico |
| `/admin` | `DashboardPage` | Autenticado (todos) |
| `/admin/dashboard` | `DashboardPage` | Autenticado (todos) |
| `/admin/bens` | `BensPage` | Autenticado (todos) |
| `/admin/protecao` | `ProtecaoPage` | Autenticado (todos) |
| `/admin/processos` | `ModuloJuridicoPage` | Autenticado (todos) |
| `/admin/documentos` | `DocumentosPage` | Autenticado (todos) |
| `/admin/risco` | `RiscoPage` | Autenticado (todos) |
| `/admin/georreferenciamento` | `GeorreferenciamentoPage` | Autenticado (todos) |
| `/admin/relatorios` | `RelatoriosPage` | Autenticado (todos) |
| `/admin/vistorias` | `VistoriasPage` | ADMIN, TECNICO, CONSULTOR |
| `/admin/bens/novo` | `BemCulturalWizardPage` | ADMIN, TECNICO |
| `/admin/bens/:id/editar` | `BemCulturalWizardPage` | ADMIN, TECNICO |
| `/admin/salvaguarda` | `SalvaguardaPage` | ADMIN, TECNICO |
| `/admin/auditoria` | `AuditoriaPage` | ADMIN, TECNICO |
| `/admin/usuarios` | `UsuariosPage` | ADMIN |
| `/admin/configuracoes` | `ConfiguracoesPage` | ADMIN |
<!-- SIPMA:FRONTEND_ROUTES:END -->

---

## Comandos Principais

```bash
# Instalar dependências
npm install

# Rodar ambiente de desenvolvimento (http://localhost:5173)
npm run dev

# Análise estática (Oxlint)
npm run lint

# Testes unitários (Vitest)
npm test

# Verificação estrita TypeScript + build de produção (gera dist/)
npm run build

# Pré-visualizar o build de produção localmente
npm run preview
```

### Variáveis de Ambiente (`frontend/.env`)
- `VITE_API_URL`: URL base da API REST (padrão: `http://localhost:8080/api`). Em implantação com proxy reverso Nginx no mesmo domínio, recomenda-se `VITE_API_URL=/api`.
- `VITE_ENABLE_MOCK_FALLBACK`: em modo `dev`, é `true` por padrão para fallback de demonstração se a API estiver fora; em produção (`npm run build`), é `false` por padrão.

Na raiz do monorepo, prefira `./scripts/verify.sh fast` ou `./scripts/verify.sh full` para validar também o limite de 450 linhas por arquivo e a sincronia da documentação.

---

## Documentação Complementar (Auto-Gerado)

<!-- SIPMA:FRONTEND_DOCS:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
- [01 setup e visao geral](docs/frontend/01-setup-e-visao-geral.md)
- [02 arquitetura e pastas](docs/frontend/02-arquitetura-e-pastas.md)
- [03 design system](docs/frontend/03-design-system.md)
- [04 integracao api](docs/frontend/04-integracao-api.md)
- [05 geoprocessamento leaflet](docs/frontend/05-geoprocessamento-leaflet.md)
- [05 modulo juridico e vistorias](docs/frontend/05-modulo-juridico-e-vistorias.md)
- [05 upload e documentos](docs/frontend/05-upload-e-documentos.md)
- [05 wizard cadastro bens](docs/frontend/05-wizard-cadastro-bens.md)
- [06 qualidade e testes](docs/frontend/06-qualidade-e-testes.md)
- [07 arquitetura de seguranca](docs/frontend/07-arquitetura-de-seguranca.md)
- [08 relatorio implementacao roadmap](docs/frontend/08-relatorio-implementacao-roadmap.md)
- [09 manual homologacao modulos e rbac](docs/frontend/09-manual-homologacao-modulos-e-rbac.md)
- [10 portal publico cidadao imersivo](docs/frontend/10-portal-publico-cidadao-imersivo.md)
- [11 governanca acervo vistorias rbac e 360](docs/frontend/11-governanca-acervo-vistorias-rbac-e-360.md)
<!-- SIPMA:FRONTEND_DOCS:END -->

<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
# Contexto Vivo do Repositorio — SisTomPatrimonio (SIP-MA)

## 1. Estrutura e Stack
- **Backend (`backend/`):** Java 17 + Spring Boot 3.5 + JPA/Hibernate Spatial + PostGIS + Flyway + JWT
- **Frontend (`frontend/`):** React 19 + TypeScript + Vite + Tailwind + Leaflet + Photo Sphere Viewer 360
- **Automacao (`scripts/`):** `check-file-lines.mjs`, `generate-context.mjs`, `verify.sh`

## 2. Comandos Padrao (Rodar Sempre)
- `./scripts/verify.sh fast` — Checa limite de 450 linhas, contexto dinamico, `oxlint`, `tsc -b` e `./mvnw test-compile`
- `./scripts/verify.sh full` — Checa tudo do `fast` + `vitest run`, `vite build` e `./mvnw test`
- `node scripts/generate-context.mjs` — Regenera os arquivos de `docs/generated/` apos alterar rotas, endpoints ou modulos

## 3. Saude de Tamanho de Arquivos (Teto: 450 linhas)
- Total de arquivos monitorados: **425**
- Maior arquivo atual: `frontend/src/pages/admin/BemCulturalWizardPage.tsx` (**450** linhas)
- Violacoes (> 450 linhas): **0**
  - Todos os arquivos estao dentro do teto de 450 linhas.

## 4. Rotas do Frontend (`frontend/src/routes/AppRoutes.tsx`)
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

## 5. Migrations Flyway (`backend/src/main/resources/db/migration/`)
- `V1__estrutura_inicial_patrimonio_cultural.sql (346 linhas)`
- `V2__relatos_inconsistencia.sql (10 linhas)`
- `V3__tabelas_complementares_e_templates.sql (36 linhas)`

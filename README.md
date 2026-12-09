# SIP-MA — Sistema de Informação do Patrimônio Cultural do Maranhão (`SisTomPatrimonio`)

O **SIP-MA (`SisTomPatrimonio`)** é uma plataforma web para **inventário georreferenciado, preservação e divulgação do patrimônio cultural do Maranhão** nas suas três dimensões: **material edificada**, **imaterial (intangível)** e **arqueológica**.

Projetado para apoiar a gestão técnica da **SECMA** em alinhamento com os padrões do **IPHAN**, conectando o cadastro oficial, vistorias de conservação e acautelamento ao portal público de transparência, educação patrimonial e ouvidoria cidadã.

> [!NOTE]
> As métricas, versões de stack, catálogo resumido de APIs e índice de documentos deste README são sincronizados automaticamente a partir do código-fonte por [`scripts/generate-context.mjs`](scripts/generate-context.mjs) e verificados por [`./scripts/verify.sh`](scripts/verify.sh) (pre-commit e CI). Para inventários detalhados linha a linha, consulte [`docs/generated/`](docs/generated/REPO_CONTEXT.md).

---

## Sumário

1. [Estado Vivo do Repositório e Stack (Auto-Gerado)](#1-estado-vivo-do-repositório-e-stack-auto-gerado)
2. [Visão Geral e Escopo Patrimonial](#2-visão-geral-e-escopo-patrimonial)
3. [Arquitetura Full-Stack e Diferenciais de Engenharia](#3-arquitetura-full-stack-e-diferenciais-de-engenharia)
4. [Estrutura do Monorepo](#4-estrutura-do-monorepo)
5. [Matriz de Governança RBAC e Módulos](#5-matriz-de-governança-rbac-e-módulos)
6. [Modelo de Dados Espacial (PostGIS) e Híbrido (JSONB)](#6-modelo-de-dados-espacial-postgis-e-híbrido-jsonb)
7. [Catálogo de APIs RESTful (Auto-Gerado)](#7-catálogo-de-apis-restful-auto-gerado)
8. [Guardrails de Qualidade, Verificação e Testes](#8-guardrails-de-qualidade-verificação-e-testes)
9. [Guia Passo a Passo de Execução Local (Full-Stack)](#9-guia-passo-a-passo-de-execução-local-full-stack)
10. [Implantação em Produção (Deploy)](#10-implantação-em-produção-deploy)
11. [Índice Vivo da Documentação Técnica e ADRs (Auto-Gerado)](#11-índice-vivo-da-documentação-técnica-e-adrs-auto-gerado)

---

## 1. Estado Vivo do Repositório e Stack (Auto-Gerado)

<!-- SIPMA:METRICS:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
### Stack Detectada (`backend/pom.xml` & `frontend/package.json`)
| Camada | Tecnologias e Versões |
| :--- | :--- |
| **Backend** | Java **17** · Spring Boot **3.5.16** · JPA/Hibernate Spatial · PostGIS · Flyway · JJWT |
| **Frontend** | React **19.2.8** · TypeScript **6.0.2** · Vite **8.3.0** · Tailwind CSS **4.3.3** |
| **Mapas, 360º & Qualidade** | Leaflet **1.9.4** · Photo Sphere Viewer **6.2.3** · Vitest **5.0.4** · Oxlint **1.81.0** |

### Inventário Vivo & Guardrails
| Indicador | Valor Atual | Referência |
| :--- | :--- | :--- |
| **Arquivos monitorados (teto 450L)** | **425** arquivos · **0** violações (maior: `frontend/src/pages/admin/BemCulturalWizardPage.tsx` com 450L) | [REPO_CONTEXT.md](docs/generated/REPO_CONTEXT.md) |
| **Controllers & Endpoints REST** | **19** controllers · **124** mapeamentos | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| **Services, Repositórios & Entidades** | **26** services · **17** repositórios · **19** entidades JPA | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| **Migrations Flyway** | **3** scripts (`V1__estrutura_inicial_patrimonio_cultural.sql`, `V2__relatos_inconsistencia.sql`, `V3__tabelas_complementares_e_templates.sql`) | [REPO_CONTEXT.md](docs/generated/REPO_CONTEXT.md) |
| **Frontend (`frontend/src/`)** | **238** arquivos · **31** rotas · 21 páginas públicas · 74 arquivos em `pages/admin/` | [FRONTEND_INDEX.md](docs/generated/FRONTEND_INDEX.md) |
| **Suítes de Teste** | **33** arquivos de teste no backend · **6** suítes Vitest no frontend | `./scripts/verify.sh full` |
<!-- SIPMA:METRICS:END -->

---

## 2. Visão Geral e Escopo Patrimonial

O **SIP-MA** unifica o portal público para o cidadão e o ambiente administrativo técnico-jurídico para servidores, peritos e procuradores estaduais, cobrindo as **3 Naturezas do Patrimônio Cultural**:

1. **Material Edificado (`MATERIAL`):** casarões coloniais, sobrados com azulejaria, igrejas seculares, fortes, monumentos e conjuntos arquitetônicos tombados em São Luís, Alcântara e demais municípios maranhenses.
2. **Imaterial / Intangível (`IMATERIAL`):** saberes, celebrações, formas de expressão e lugares de memória (como Bumba-meu-Boi, Tambor de Crioula e Festa do Divino), regidos por Planos de Salvaguarda (**RN02**).
3. **Arqueológico (`ARQUEOLOGICO`):** sítios pré-coloniais, sambaquis, estearias da Baixada Maranhense e ruínas históricas, com **mascaramento espacial público obrigatório** conforme a **Lei Federal nº 3.924/1961**.

---

## 3. Arquitetura Full-Stack e Diferenciais de Engenharia

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend (React 19 + TypeScript + Vite + Tailwind v4)"]
        PublicPortal["Portal Público do Cidadão<br/>Mapa Interativo (Obfuscação Arqueológica)<br/>Acervo, Ficha 360º WebGL, Áudio/Vídeo e Ouvidoria"]
        AdminSPA["Painel Técnico-Administrativo (/admin/*)<br/>RBAC (5 Perfis) + Dossiê 360º<br/>GIS SIRGAS 2000 + BI + Cofre Digital"]
        OfflinePWA["Coleta Offline-First em Campo (PWA)<br/>Persistência Local em IndexedDB (offlineDb)<br/>Fila de Sincronização e Resolução de Conflitos"]
    end

    subgraph SecurityLayer["Segurança & Governança (Spring Security 6 + JWT)"]
        JWTFilter["JwtAuthenticationFilter<br/>Access Token em Memória + Refresh Cookie HttpOnly<br/>Bloqueio de Refresh como Bearer & Usuário Ativo"]
        RBAC["Motor RBAC Granular<br/>ADMIN | TECNICO | JURIDICO | CONSULTOR | LEITOR"]
    end

    subgraph BackendLayer["Backend (Java 17 + Spring Boot 3.5 + Flyway)"]
        Controllers["Controllers REST (/api/v1/* e legados protegidos)<br/>DTOs Imutáveis & ProblemDetail (RFC 7807)"]
        Services["Services Transacionais (@Transactional)<br/>Regras de Domínio, CNJ & RN02"]
        AuditListener["AuditoriaEventListener (@TransactionalEventListener)<br/>Trilha Forense Append-Only com CorrelationId"]
        Storage["StorageService (Strategy Pattern)<br/>Local / S3 + Checksum SHA-256 + Quarentena ClamAV"]
    end

    subgraph DataLayer["Dados — PostgreSQL 14 + PostGIS 3.3"]
        PostGIS[("Geometrias SIRGAS 2000 / EPSG:4326<br/>Point, Polygon, MultiPolygon & Buffer Arqueológico")]
        JSONB[("Colunas Híbridas JSONB<br/>Patologias, Equipes, Metas e Snapshots Antes/Depois")]
    end

    PublicPortal -->|REST / JSON| JWTFilter
    AdminSPA -->|REST / Bearer JWT| JWTFilter
    OfflinePWA -->|Sync / REST| JWTFilter
    JWTFilter --> RBAC --> Controllers --> Services
    Services --> Storage
    Services --> AuditListener
    Services --> PostGIS
    Services --> JSONB
    AuditListener --> JSONB
```

### Principais Diferenciais Técnicos
- **Governança RBAC em Dupla Camada (Frontend + Backend):** proteção de rotas no React (`ProtectedRoute`) combinada com `@PreAuthorize`, `SecurityConfig` e validação de escopo nos `@Service`s, retornando **RFC 7807 `ProblemDetail`**.
- **Geoprocessamento em SIRGAS 2000 (`EPSG:4326`):** separação física entre coordenadas públicas (`localizacao_bem`) e coordenadas arqueológicas sigilosas (`localizacao_arqueologica_restrita` com `geom_exata` e `buffer_protecao`).
- **Cofre Digital Zero Bytea (`RNF05`) com SHA-256 e ClamAV:** os arquivos ficam em `StorageService` (Local ou S3), com chave lógica (`storageKey`), cálculo de hash **SHA-256** e fluxo de quarentena ClamAV com liberação auditada pelo `ADMIN`.
- **Trilha de Auditoria Forense *Append-Only*:** entidade `Auditoria` blindada contra `UPDATE` e `DELETE` (`@PreUpdate`/`@PreRemove`), gravando snapshots `JSONB` antes/depois, IP, método HTTP e `correlationId`.
- **Operação *Offline-First* + Experiência Imersiva 360º:** fila local em IndexedDB ([`offlineDb.ts`](frontend/src/utils/offlineDb.ts)) para vistorias em campo e tour interativo 360º ([`VisitaVirtual360.tsx`](frontend/src/components/public/VisitaVirtual360.tsx)) carregado sob demanda com `React.lazy`.
- **Iconografia Autoral SVG:** ícones e brasões próprios reunidos via barrel [`SipmaIcons.tsx`](frontend/src/components/icons/SipmaIcons.tsx) (`LogoIcons`, `HeritageIcons`, `AdminIcons`).

---

## 4. Estrutura do Monorepo

```text
SisTomPatrimonio/
├── AGENTS.md                                       # Guardrails obrigatórios para devs e LLMs (teto 450L, contexto dinâmico)
├── README.md                                       # Documentação raiz (blocos dinâmicos sincronizados automaticamente)
├── docs/generated/                                 # Índices gerados a partir do código (REPO_CONTEXT, BACKEND_INDEX, FRONTEND_INDEX)
├── scripts/                                        # check-file-lines.mjs, generate-context.mjs, verify.sh, install-hooks.sh
├── .githooks/ & .github/workflows/                 # Hook pre-commit e pipeline CI (guardrails + backend + frontend)
├── backend/                                        # API REST Java 17 + Spring Boot 3.5 + JPA/PostGIS + Flyway
│   ├── pom.xml                                     # Dependências Maven (Hibernate Spatial, JTS, JWT, Flyway, H2)
│   ├── docker-compose.yaml                         # PostgreSQL 14 + PostGIS 3.3
│   ├── insomnia-SisTomPatrimonio-collection.json   # Coleção de requisições REST
│   ├── docs/                                       # Concepção, requisitos, modelagem e ADRs
│   └── src/
│       ├── main/java/.../SisTomPatrimonio/         # config, controllers, dtos, events, exceptions, listeners, models, repositories, services, storage
│       ├── main/resources/db/migration/            # Migrations Flyway (V1, V2, V3...)
│       └── test/java/...                           # Testes unitários, integração MockMvc, segurança e repositórios
└── frontend/                                       # Aplicação Web & PWA React 19 + TypeScript + Vite 8 + Tailwind v4
    ├── package.json                                # Scripts e dependências
    ├── docs/frontend/                              # Manuais de arquitetura, Design System, GIS, segurança e homologação
    └── src/
        ├── components/                             # icons, layout, map, public, ui, upload
        ├── context/ & hooks/                       # AuthContext (access token em memória), MapContext, hooks RBAC
        ├── layout/                                 # PublicLayout e AdminLayout (drawer responsivo)
        ├── pages/public/ & pages/admin/            # Portal público do cidadão e módulos técnicos/administrativos
        ├── routes/AppRoutes.tsx                    # Roteamento completo (lazy-loaded) e perfis RBAC
        ├── services/ & types/                      # Clientes HTTP Axios com refresh via cookie HttpOnly e DTOs TypeScript
        └── utils/                                  # offlineDb (IndexedDB), geojsonUtils, formatters e validação multimídia
```

---

## 5. Matriz de Governança RBAC e Módulos

O sistema concentra seu fluxo principal no **Inventário, Conservação, Tombamento e Portal Público**, complementado por módulos de apoio e transparência sob **5 Perfis Institucionais (`ADMIN`, `TECNICO`, `CONSULTOR`, `JURIDICO`, `LEITOR`)**:

| Camada / Módulo | `ADMIN` | `TECNICO` | `CONSULTOR` | `JURIDICO` | `LEITOR` | Foco no Sistema |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Portal do Cidadão** (`/`, `/acervo`, `/acervo/material`, `/acervo/imaterial`, `/acervo/arqueologico`, `/ficha/:id`, `/relatar-inconsistencia`) | Público | Público | Público | Público | Público | Histórias no padrão IPHAN, Livro do Tombo, Tour 360º, áudio/vídeo, sigilo arqueológico (Lei 3.924/1961) e Ouvidoria. |
| **Núcleo · Acervo Cultural** (`/admin/bens`, `/admin/bens/novo`) | CRUD + Soft Delete | Criar, Editar, Publicar | Rascunho próprio | Leitura | Leitura | Fluxo `RASCUNHO` -> `EM_ANALISE` -> `PUBLICADO` -> `ARQUIVADO`. |
| **Núcleo · Vistorias & Conservação** (`/admin/vistorias`) | CRUD + Homologação | Criar, Editar, Homologar | Criar/Editar próprias (Offline) | Leitura técnica | Leitura | Patologias JSONB, captura GPS, fila offline IndexedDB e lacre pós-homologação. |
| **Núcleo · Tombamento & Salvaguarda** (`/admin/protecao`, `/admin/salvaguarda`) | CRUD + Revogar | Instruir e gerir planos | Leitura | Parecer | Leitura | Rito legal de tombamento e Planos de Salvaguarda imaterial (**RN02**). |
| **Núcleo · GIS & Documentos** (`/admin/georreferenciamento`, `/admin/documentos`) | Validar + GeoJSON + Upload | Desenhar poligonais + Upload | Ponto GPS + Upload | Autos/sigilo | Leitura | Coordenadas exatas (`EPSG:4326`), Storage SHA-256 e gestão documental. |
| **Apoio · Conservação, Relatórios & Ações Judiciais** (`/admin/risco`, `/admin/relatorios`, `/admin/processos`) | Gestão e CSV completo/aberto | Triagem Ouvidoria e indicadores | Produção própria | Apoio CNJ | Consulta institucional | Apoio interno para priorização de conservação, exportações CSV e registros judiciais. |
| **Administração · Usuários, Config e Auditoria** (`/admin/usuarios`, `/admin/configuracoes`, `/admin/auditoria`) | **Exclusivo `ADMIN`** | Auditoria (leitura) | Bloqueado (`403`) | Bloqueado (`403`) | Bloqueado (`403`) | Governança RBAC, parâmetros do sistema e registro *Append-Only*. |

> As permissões exatas por rota no frontend e por endpoint no backend ficam sempre atualizadas em [`docs/generated/REPO_CONTEXT.md`](docs/generated/REPO_CONTEXT.md) e [`docs/generated/BACKEND_INDEX.md`](docs/generated/BACKEND_INDEX.md).

---

## 6. Modelo de Dados Espacial (PostGIS) e Híbrido (JSONB)

Principais tabelas gerenciadas por migrations Flyway em [`backend/src/main/resources/db/migration/`](backend/src/main/resources/db/migration/):

| Tabela | Papel no Sistema | Destaque Arquitetural |
| :--- | :--- | :--- |
| **`usuario`** | Servidores, peritos, procuradores e consultores | UUID [PK], `perfil` RBAC, `ativo`, `dois_fatores`, matrícula e vínculo organizacional. |
| **`organizacao`** | Órgãos governamentais e parceiros (SECMA, IPHAN) | UUID [PK], CNPJ único formatado. |
| **`municipio`** | Base cartográfica municipal do Maranhão | UUID [PK], `codigo_ibge`, `uf` e geometria `MultiPolygon` (`EPSG:4326`). |
| **`bem_cultural`** | Centralizador de bens materiais, imateriais e arqueológicos | UUID [PK], `natureza`, `status`, `regime_acesso` e coluna `dados_especificos` (`JSONB`). |
| **`localizacao_bem`** | Localização pública de bens culturais | Geometria `Point` / `Polygon` (`EPSG:4326`). |
| **`localizacao_arqueologica_restrita`** | Isolamento 1:1 de sítios arqueológicos | `geom_exata` e `buffer_protecao` protegidos de exposição pública. |
| **`protecao`** | Processo de tombamento e Livro do Tombo | Fases legais, número de ato/decreto e controle de homologação. |
| **`vistoria`** | Laudos e inspeções técnicas em campo | Colunas `equipe` (`JSONB`) e `patologias` (`JSONB`), homologação com hash. |
| **`processo_judicial`** / **`processo_bem`** / **`movimentacao_judicial`** | Ações civis públicas e andamentos CNJ | Máscara CNJ única, sigilo processual e associação N:N com bens. |
| **`documento`** | Cofre Digital polimórfico | `storage_key` (**Zero Bytea**), hash `sha256` e status ClamAV. |
| **`evento_bem`** | Linha do tempo histórica de intervenções | Marcos cronológicos de restauros, sinistros e ocorrências. |
| **`salvaguarda`** | Planos de fomento ao patrimônio imaterial (**RN02**) | Metas, orçamento e ações em `JSONB`. |
| **`relato_inconsistencia`** | Ouvidoria Cidadã e denúncias georreferenciadas | Protocolo público, coordenadas e fluxo de triagem. |
| **`auditoria`** | Trilha forense imutável (*Append-Only*) | `correlation_id`, `ip_origem`, `metodo_http`, `dados_anteriores` / `dados_novos` (`JSONB`). |
| **`configuracao_administrativa`** | Parâmetros globais do sistema | Política JWT, upload, ClamAV, 2FA, e-mail institucional e manutenção. |
| **`template_relatorio`** | Templates persistidos do módulo de BI | Consultas oficiais e customizadas criadas pelo `ADMIN`. |

---

## 7. Catálogo de APIs RESTful (Auto-Gerado)

As rotas de autenticação operam em `/api/usuarios` (`/autenticar`, `/refresh`, `/logout`, além do cadastro administrativo em `/api/v1/administracao/usuarios`), e todos os controllers de negócio ficam listados abaixo diretamente a partir do código:

<!-- SIPMA:API_INDEX:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
| Controller | Endpoints | Prefixos de Rota | Índice Completo |
| :--- | :---: | :--- | :--- |
| `AdministracaoController` | 8 | `/api/v1/administracao` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `AuditoriaController` | 4 | `/api/v1/auditorias` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `BemCulturalController` | 11 | `/api/v1/bens-culturais` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `ConfiguracaoController` | 3 | `/api/v1/configuracoes`, `/api/v1/public` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `DashboardController` | 2 | `/api/v1/dashboard` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `DocumentoController` | 12 | `/api/v1/documentos` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `EventoBemController` | 6 | `/api/eventos`, `/api/v1/eventos` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `GisController` | 6 | `/api/v1/gis` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `LegacyBemCulturalController` | 1 | `/api/bens` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `LegacyDocumentoController` | 1 | `/api/documentos` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `ProcessoJudicialController` | 22 | `/api/processos-judiciais`, `/api/v1/processos-judiciais` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `ProtecaoController` | 5 | `/api/v1/protecoes` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `PublicoController` | 5 | `/api/v1/bens-culturais`, `/api/v1/public`, `/api/v1/territorial` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `RelatoInconsistenciaController` | 3 | `/api/v1/cadastros` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `RelatorioController` | 8 | `/api/v1/relatorios` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `RiscoController` | 5 | `/api/v1/risco` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `SalvaguardaController` | 10 | `/api/salvaguardas`, `/api/v1/salvaguardas` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `UsuarioController` | 4 | `/api/usuarios` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
| `VistoriaController` | 8 | `/api/v1/vistorias` | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |
<!-- SIPMA:API_INDEX:END -->

---

## 8. Guardrails de Qualidade, Verificação e Testes

Para manter o código legível para humanos e LLMs e evitar regressões, o repositório impõe:
1. **Regra estrita de 450 linhas:** todo arquivo em `backend/src/`, `frontend/src/` e `scripts/` deve ter no máximo `450` linhas ([`AGENTS.md`](AGENTS.md)).
2. **Contexto dinâmico sincronizado:** [`scripts/generate-context.mjs`](scripts/generate-context.mjs) mantém atualizados os índices em `docs/generated/` e as seções automáticas deste `README.md`.
3. **Verificação automatizada única ([`scripts/verify.sh`](scripts/verify.sh)):**
   - `./scripts/verify.sh fast` — valida limite de 450 linhas, sincronia do contexto dinâmico + `README.md`, `oxlint`, `tsc -b` e `./mvnw test-compile`.
   - `./scripts/verify.sh full` — executa todo o `fast` + suíte `vitest run` + `vite build` (com chunking e PWA) + suíte completa `./mvnw test` (JUnit 5 + MockMvc + Segurança + H2 Spatial).
4. **Automação local e na CI:** `.githooks/pre-commit` (ativável via `./scripts/install-hooks.sh`) e `.github/workflows/ci.yml` executam esses checks automaticamente.

---

## 9. Guia Passo a Passo de Execução Local (Full-Stack)

### Pré-requisitos
- **Java JDK 17 LTS** (`java -version` deve apontar para a versão 17; wrapper `./mvnw` / `.\mvnw.cmd` incluído em `backend/`)
- **Node.js 20+ LTS** e **npm 10+**
- **Docker** com **Docker Compose** (para subir PostgreSQL 14 + PostGIS 3.3 em runtime; os testes `./mvnw test` rodam autonomamente em H2 Spatial)

### 1. Subir o Banco de Dados PostgreSQL + PostGIS (Docker)

O serviço `postgres-spatial` definido em [`backend/docker-compose.yaml`](backend/docker-compose.yaml) sobe a imagem `postgis/postgis:14-3.3-alpine` na porta `5432`, com banco `sipma_db`, usuário `postgres` e senha `postgrespassword`.

```bash
cd backend
docker compose up -d postgres-spatial
docker compose ps
```

Aguarde o status `healthy` antes de iniciar o backend. Caso queira customizar credenciais ou porta, copie [`backend/.env.example`](backend/.env.example) para `backend/.env` e exporte as variáveis (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`).

### 2. Executar o Backend (Spring Boot — Porta `8080`)

> [!IMPORTANT]
> Para rodar localmente com **usuários prontos para login e acervo inicial no mapa**, ative o perfil `dev` (`SPRING_PROFILES_ACTIVE=dev`). Ele executa [`DevAdminInitializer`](backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/DevAdminInitializer.java) e [`DevPatrimonyDataInitializer`](backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/DevPatrimonyDataInitializer.java), criando os 5 perfis RBAC e bens culturais de demonstração com coordenadas PostGIS. Sem o perfil `dev`, o Flyway cria apenas as tabelas vazias.

**Linux / macOS (Bash):**
```bash
cd backend

# Opcional: rodar a suíte de testes automatizados (H2 Spatial + MockMvc + Segurança)
./mvnw test

# Iniciar API REST na porta 8080 com massa inicial e usuários de homologação
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```

**Windows (PowerShell):**
```powershell
cd backend

# Opcional: rodar a suíte de testes automatizados
.\mvnw.cmd test

# Iniciar API REST na porta 8080 com massa inicial e usuários de homologação
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```

Validação rápida da API:
- Healthcheck: `http://localhost:8080/actuator/health` (esperado: `{"status":"UP"}`)
- Endpoint público do mapa: `http://localhost:8080/api/v1/public/mapa-bens`

### 3. Executar o Frontend (React + Vite — Porta `5173`)

Em um segundo terminal, a partir da raiz do repositório:

```bash
cd frontend

# Instalar dependências
npm install

# Opcional: checagens de qualidade e build
npm run lint
npm test
npm run build

# Subir servidor de desenvolvimento na porta 5173
npm run dev
```

O frontend aponta por padrão para `http://localhost:8080/api` (`VITE_API_URL` em [`frontend/src/services/api.ts`](frontend/src/services/api.ts)) e [`frontend/vite.config.ts`](frontend/vite.config.ts) também faz proxy de `/api` para `http://localhost:8080`. Para sobrescrever em desenvolvimento, crie `frontend/.env`:

```env
VITE_API_URL=http://localhost:8080/api
# Em dev é true por padrão; defina false para testar erros reais com a API desligada
VITE_ENABLE_MOCK_FALLBACK=false
```

### 4. URLs e Credenciais de Homologação (Perfil `dev`)

Após subir banco, backend (`dev`) e frontend:
- **Portal Público do Cidadão:** `http://localhost:5173/`
- **Acervo e Ficha 360º:** `http://localhost:5173/acervo`
- **Ouvidoria Cidadã:** `http://localhost:5173/reportar-inconsistencia`
- **Login Administrativo:** `http://localhost:5173/admin/login`

| Perfil | E-mail | Senha | Escopo Principal |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | `admin@local.test` | `Admin@12345` | Gestão completa, usuários, configurações, auditoria e publicações |
| **`TECNICO`** | `tecnico@local.test` | `Tecnico@12345` | Cadastro (Wizard), proteções, salvaguarda, vistorias, GIS e auditoria |
| **`JURIDICO`** | `juridico@local.test` | `Juridico@12345` | Processos judiciais (CNJ), movimentações, sigilo e documentos |
| **`CONSULTOR`** | `consultor@local.test` | `Consultor@12345` | Vistorias em campo (incluindo fila offline PWA) e leitura de bens |
| **`LEITOR`** | `leitor@local.test` | `Leitor@12345` | Consulta interna ao painel, acervo, risco, GIS e relatórios |

### 5. Verificação Completa do Monorepo e Hooks Locais (Bash / Git Bash)
```bash
# Instalar hook pre-commit (opcional, recomendado)
./scripts/install-hooks.sh

# Verificação rápida após edições (450L, contexto dinâmico, oxlint, tsc, test-compile)
./scripts/verify.sh fast

# Verificação completa (inclui vitest, vite build e ./mvnw test)
./scripts/verify.sh full
```

---

## 10. Implantação em Produção (Deploy)

Em produção, **não** ative o perfil `dev`: o perfil padrão em [`application.yml`](backend/src/main/resources/application.yml) habilita **Flyway** (`V1`, `V2`, `V3`) com `ddl-auto: validate` e impede a criação de usuários de demonstração.

### 1. Provisionamento do PostgreSQL + PostGIS
- Utilize **PostgreSQL 14+** com a extensão **PostGIS 3.3+** disponível (ex.: imagem `postgis/postgis:14-3.3-alpine` ou instância gerenciada com PostGIS).
- Crie o banco (`sipma_db`) e garanta que o usuário da aplicação tenha permissão para executar `V1` (que cria `uuid-ossp` e `postgis`), ou habilite as extensões previamente como superusuário:
  ```sql
  CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
  CREATE EXTENSION IF NOT EXISTS postgis;
  ```

### 2. Variáveis de Ambiente do Backend
Defina estas variáveis no ambiente do servidor/container (referência em [`backend/.env.example`](backend/.env.example) e [`application.yml`](backend/src/main/resources/application.yml)):

| Variável / Propriedade | Obrigatória | Exemplo em Produção | Observação |
| :--- | :---: | :--- | :--- |
| `DB_URL` | Sim | `jdbc:postgresql://db-host:5432/sipma_db` | String JDBC PostgreSQL + PostGIS |
| `DB_USERNAME` | Sim | `sipma_app` | Usuário do banco |
| `DB_PASSWORD` | Sim | *(segredo forte)* | Senha do banco |
| `JWT_SECRET` | Sim | *(chave aleatória >= 32 chars)* | [`JwtService`](backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/JwtService.java) rejeita segredos menores que 32 caracteres |
| `CORS_ALLOWED_ORIGINS` | Sim | `https://sipma.seudominio.gov.br` | Origens permitidas separadas por vírgula |
| `COOKIE_SECURE` | Sim | `true` | Obrigatório `true` em HTTPS para o cookie `HttpOnly` de refresh |
| `SIPMA_STORAGE_TYPE` (`sipma.storage.type`) | Não | `local` (padrão) | Use `local` com volume persistente em `sipma.storage.local-dir` (padrão `./storage/uploads`) |
| `SECURITY_CLAMAV_ENABLED` (`security.clamav.enabled`) | Não | `false` (padrão) | Defina `true` + `security.clamav.host`/`port` se houver daemon ClamAV |

### 3. Build e Execução do Backend (JAR)
```bash
cd backend
./mvnw clean package -DskipTests
java -jar target/SisTomPatrimonio-0.0.1-SNAPSHOT.jar
```
Na primeira inicialização, o Flyway aplicará automaticamente os scripts de [`backend/src/main/resources/db/migration/`](backend/src/main/resources/db/migration/) e o Spring Boot validará todas as entidades JPA.

### 4. Cadastro do Primeiro Usuário `ADMIN` em Produção
Como `POST /api/usuarios` exige autenticação `ADMIN` e o perfil padrão não cria usuários iniciais, cadastre o primeiro administrador diretamente no PostgreSQL após o Flyway criar as tabelas (usando hash BCrypt via `pgcrypto`):

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO usuario (id, nome, email, senha, perfil, ativo, dois_fatores)
VALUES (
    uuid_generate_v4(),
    'Administrador SECMA',
    'admin@seudominio.gov.br',
    crypt('TroquePorSenhaForte@2026', gen_salt('bf', 10)),
    'ADMIN',
    TRUE,
    FALSE
);
```
Após autenticar em `/admin/login` com essa conta, os demais usuários (`TECNICO`, `JURIDICO`, `CONSULTOR`, `LEITOR`) podem ser gerenciados diretamente pela tela `/admin/usuarios`.

### 5. Build do Frontend e Proxy Reverso (Nginx)
O cookie de refresh utiliza `HttpOnly`, `SameSite=Strict` e `Path=/api/usuarios`. Para evitar bloqueios de cookie entre domínios e simplificar o CORS, recomenda-se servir o frontend estático e encaminhar `/api` sob o **mesmo domínio HTTPS**:

```bash
cd frontend
npm ci
VITE_API_URL=/api VITE_ENABLE_MOCK_FALLBACK=false npm run build
```

Publique o conteúdo gerado em `frontend/dist/` em um servidor web (ex.: Nginx) com fallback para rotas SPA e proxy para o backend na porta `8080`:

```nginx
server {
    listen 80;
    server_name sipma.seudominio.gov.br;

    root /var/www/sipma/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /actuator/health {
        proxy_pass http://127.0.0.1:8080;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 6. Verificação Pós-Implantação e Solução de Problemas
- **Saúde da API:** `curl -f https://sipma.seudominio.gov.br/actuator/health` -> `{"status":"UP"}`
- **Portal público:** abra `/` e confira o carregamento de `/api/v1/public/mapa-bens` (HTTP `200`)
- **Login administrativo:** acesse `/admin/login` e autentique com o usuário `ADMIN`
- **Erros comuns:**
  - *Login retorna "Usuário não encontrado ou inativo" em ambiente local:* o backend foi iniciado sem `SPRING_PROFILES_ACTIVE=dev`.
  - *Erro na inicialização do `JwtService`:* `JWT_SECRET` possui menos de 32 caracteres.
  - *Falha no refresh de sessão em HTTPS / localhost:* confira se `COOKIE_SECURE=true` (apenas HTTPS) ou `false` (HTTP local) e se `CORS_ALLOWED_ORIGINS` inclui exatamente a URL acessada pelo navegador.

---

## 11. Índice Vivo da Documentação Técnica e ADRs (Auto-Gerado)

<!-- SIPMA:DOCS_INDEX:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
### Contexto Dinâmico e Guardrails
- [Guia de Trabalho e Guardrails (`AGENTS.md`)](AGENTS.md)
- [BACKEND_INDEX](docs/generated/BACKEND_INDEX.md)
- [FRONTEND_INDEX](docs/generated/FRONTEND_INDEX.md)
- [REPO_CONTEXT](docs/generated/REPO_CONTEXT.md)

### Documentação Frontend (`frontend/docs/frontend/`)
- [01 setup e visao geral](frontend/docs/frontend/01-setup-e-visao-geral.md)
- [02 arquitetura e pastas](frontend/docs/frontend/02-arquitetura-e-pastas.md)
- [03 design system](frontend/docs/frontend/03-design-system.md)
- [04 integracao api](frontend/docs/frontend/04-integracao-api.md)
- [05 geoprocessamento leaflet](frontend/docs/frontend/05-geoprocessamento-leaflet.md)
- [05 modulo juridico e vistorias](frontend/docs/frontend/05-modulo-juridico-e-vistorias.md)
- [05 upload e documentos](frontend/docs/frontend/05-upload-e-documentos.md)
- [05 wizard cadastro bens](frontend/docs/frontend/05-wizard-cadastro-bens.md)
- [06 qualidade e testes](frontend/docs/frontend/06-qualidade-e-testes.md)
- [07 arquitetura de seguranca](frontend/docs/frontend/07-arquitetura-de-seguranca.md)
- [08 relatorio implementacao roadmap](frontend/docs/frontend/08-relatorio-implementacao-roadmap.md)
- [09 manual homologacao modulos e rbac](frontend/docs/frontend/09-manual-homologacao-modulos-e-rbac.md)
- [10 portal publico cidadao imersivo](frontend/docs/frontend/10-portal-publico-cidadao-imersivo.md)
- [11 governanca acervo vistorias rbac e 360](frontend/docs/frontend/11-governanca-acervo-vistorias-rbac-e-360.md)

### Documentação Backend & ADRs (`backend/docs/`)
- [01-concepcao/visao-do-produto.md](backend/docs/01-concepcao/visao-do-produto.md)
- [02-requisitos/regras-de-negocio.md](backend/docs/02-requisitos/regras-de-negocio.md)
- [02-requisitos/requisitos-funcionais.md](backend/docs/02-requisitos/requisitos-funcionais.md)
- [02-requisitos/requisitos-nao-funcionais.md](backend/docs/02-requisitos/requisitos-nao-funcionais.md)
- [03-modelagem/arquitetura-e-padroes.md](backend/docs/03-modelagem/arquitetura-e-padroes.md)
- [03-modelagem/casos-de-uso.md](backend/docs/03-modelagem/casos-de-uso.md)
- [03-modelagem/contrato-dtos-polimorficos.md](backend/docs/03-modelagem/contrato-dtos-polimorficos.md)
- [03-modelagem/fluxos-e-sequencia.md](backend/docs/03-modelagem/fluxos-e-sequencia.md)
- [03-modelagem/modelo-dados-der.md](backend/docs/03-modelagem/modelo-dados-der.md)
- [03-modelagem/modelo-dominio.md](backend/docs/03-modelagem/modelo-dominio.md)
- [04-adr/0001-adocao-de-adrs.md](backend/docs/04-adr/0001-adocao-de-adrs.md)
- [04-adr/0002-definicao-escopo-patrimonio.md](backend/docs/04-adr/0002-definicao-escopo-patrimonio.md)
- [04-adr/0003-geoprocessamento-postgis.md](backend/docs/04-adr/0003-geoprocessamento-postgis.md)
- [04-adr/0004-modelagem-hibrida-jsonb.md](backend/docs/04-adr/0004-modelagem-hibrida-jsonb.md)
- [04-adr/0005-estrategia-zero-bytea-midias.md](backend/docs/04-adr/0005-estrategia-zero-bytea-midias.md)
- [04-adr/0006-alinhamento-schema-dbdiagram.md](backend/docs/04-adr/0006-alinhamento-schema-dbdiagram.md)
- [04-adr/0007-desacoplamento-auditoria.md](backend/docs/04-adr/0007-desacoplamento-auditoria.md)
- [04-adr/0008-estrategia-storage-strategy-pattern.md](backend/docs/04-adr/0008-estrategia-storage-strategy-pattern.md)
- [04-adr/0009-isolamento-dto-seguranca-senhas.md](backend/docs/04-adr/0009-isolamento-dto-seguranca-senhas.md)
- [04-adr/0010-modelo-dominio-rico-invariantes.md](backend/docs/04-adr/0010-modelo-dominio-rico-invariantes.md)
- [04-adr/0011-adocao-monolito-modular.md](backend/docs/04-adr/0011-adocao-monolito-modular.md)
- [04-adr/template-adr.md](backend/docs/04-adr/template-adr.md)
- [README.md](backend/docs/README.md)
- [Coleção REST para Insomnia (`insomnia-SisTomPatrimonio-collection.json`)](backend/insomnia-SisTomPatrimonio-collection.json)
<!-- SIPMA:DOCS_INDEX:END -->

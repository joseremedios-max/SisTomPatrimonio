# SIP-MA — Sistema de Informação do Patrimônio Cultural do Maranhão (`SisTomPatrimonio`)

O **SIP-MA (`SisTomPatrimonio`)** é a plataforma corporativa e estadual **Full-Stack** de geoprocessamento cartográfico (GIS), salvaguarda patrimonial, fiscalização técnica *Offline-First* (PWA), controle jurídico-documental e inteligência de negócios (BI) projetada para mapear, proteger e fiscalizar a herança cultural **material edificada**, **imaterial (intangível)** e **arqueológica** do Estado do Maranhão.

Desenvolvido para operar como infraestrutura centralizada da **SECMA** (Secretaria de Estado da Cultura do Maranhão) em cooperação técnica com o **IPHAN**, **Prefeituras Municipais**, **Ministério Público Estadual (MP-MA)**, **Defesa Civil** e **Tribunal de Contas do Estado (TCE-MA)**.

---

## Sumário

1. [Visão Geral e Escopo Patrimonial](#1-visão-geral-e-escopo-patrimonial)
2. [Arquitetura Full-Stack e Diferenciais de Engenharia](#2-arquitetura-full-stack-e-diferenciais-de-engenharia)
3. [Estrutura Completa do Monorepo (Backend + Frontend)](#3-estrutura-completa-do-monorepo-backend--frontend)
4. [Arquitetura Frontend, Design System e Iconografia Autoral](#4-arquitetura-frontend-design-system-e-iconografia-autoral)
5. [Matriz Integral de Governança RBAC e Módulos do Sistema](#5-matriz-integral-de-governança-rbac-e-módulos-do-sistema)
6. [Modelo de Dados Físico, Espacial (PostGIS) e Híbrido (JSONB)](#6-modelo-de-dados-físico-espacial-postgis-e-híbrido-jsonb)
7. [Catálogo Completo de APIs RESTful (Backend)](#7-catálogo-completo-de-apis-restful-backend)
8. [Homologação e Suíte de Testes Automatizados (Backend & Frontend)](#8-homologação-e-suíte-de-testes-automatizados-backend--frontend)
9. [Guia Passo a Passo de Execução Full-Stack](#9-guia-passo-a-passo-de-execução-full-stack)
10. [Índice da Documentação Técnica e ADRs](#10-índice-da-documentação-técnica-e-adrs)

---

## 1. Visão Geral e Escopo Patrimonial

O **SIP-MA** unifica a transparência pública para o cidadão maranhense e o rigor técnico-jurídico para servidores, peritos e procuradores estaduais, abrangendo as **3 Naturezas do Patrimônio Cultural**:

1. **Material Edificado (`MATERIAL`):** Casarões coloniais, sobrados revestidos de azulejaria, igrejas seculares, fortes, monumentos e conjuntos arquitetônicos tombados em São Luís, Alcântara, Caxias, Viana e demais municípios.
2. **Imaterial / Intangível (`IMATERIAL`):** Saberes, celebrações, formas de expressão e lugares de memória (ex.: Complexo Cultural do Bumba-meu-Boi do Maranhão, Tambor de Crioula, Festa do Divino Espírito Santo), regidos por Planos de Salvaguarda (**RN02**).
3. **Arqueológico (`ARQUEOLOGICO`):** Sítios pré-coloniais, sambaquis, estearias da Baixada Maranhense, inscrições rupestres e ruínas históricas, protegidos por **mascaramento espacial público obrigatório** conforme a **Lei Federal nº 3.924/1961**.

---

## 2. Arquitetura Full-Stack e Diferenciais de Engenharia

```mermaid
flowchart TD
    subgraph ClientLayer["Camada de Apresentação — Frontend (React 19 + TypeScript + Vite + PWA)"]
        PublicPortal["Portal Público do Cidadão<br/>Mapa Interativo (Obfuscação Arqueológica)<br/>Consulta ao Acervo & Ouvidoria Cidadã"]
        AdminSPA["Painel Administrativo Governamental (/admin/*)<br/>Governança RBAC (5 Perfis) + Dossiê 360°<br/>GIS Cartográfico Exato + BI + Cofre Digital"]
        OfflinePWA["Motor PWA Offline-First (Dexie / IndexedDB)<br/>Coleta de Vistorias e Patologias em Campo<br/>Sincronização com Detecção de Conflitos"]
    end

    subgraph SecurityLayer["Camada de Segurança & Governança (Spring Security 6 + OWASP)"]
        JWTFilter["JwtAuthenticationFilter<br/>Access Token em Memória + Refresh Cookie HttpOnly<br/>Validação Dinâmica de Usuário Ativo + 2FA"]
        RBAC["Motor RBAC Granular<br/>ADMIN | TECNICO | JURIDICO | CONSULTOR | LEITOR"]
    end

    subgraph BackendLayer["Camada de Aplicação — Backend (Java 17 LTS + Spring Boot 3.5)"]
        Controllers["Controllers REST (/api/v1/*)<br/>DTOs Imutáveis & ProblemDetail (RFC 7807)"]
        Services["Services Transacionais (@Transactional)<br/>Regras de Negócio, Invariantes, CNJ & RN02"]
        AuditListener["AuditoriaEventListener (@TransactionalEventListener)<br/>Trilha Forense Append-Only com CorrelationId"]
        Storage["StorageService (Strategy Pattern)<br/>Local / S3 + Checksum SHA-256 + Quarentena ClamAV"]
    end

    subgraph DataLayer["Camada de Dados — PostgreSQL 14 + PostGIS 3.3"]
        PostGIS[("Geometrias Espaciais SIRGAS 2000 / EPSG:4326<br/>Point, Polygon, MultiPolygon & Buffer Arqueológico")]
        JSONB[("Modelagem Híbrida JSONB<br/>Patologias, Equipes, Metas e Snapshots Antes/Depois")]
    end

    PublicPortal -->|REST / JSON| JWTFilter
    AdminSPA -->|REST / Bearer JWT| JWTFilter
    OfflinePWA -->|Sync Queue / REST| JWTFilter
    JWTFilter --> RBAC --> Controllers --> Services
    Services --> Storage
    Services --> AuditListener
    Services --> PostGIS
    Services --> JSONB
    AuditListener --> JSONB
```

### Principais Diferenciais Técnicos
- **Governança RBAC em Dupla Camada (Frontend + Backend):** Restrições aplicadas visualmente nos componentes React e blindadas na camada `@Service`/`@RestController` do Spring Boot com respostas padronizadas `403 Forbidden` e `422 Unprocessable Entity` (**RFC 7807 `ProblemDetail`**).
- **Geoprocessamento Oficial em SIRGAS 2000 (`EPSG:4326`):** Separação física e lógica entre coordenadas públicas generalizadas (`localizacao_bem`) e coordenadas arqueológicas restritas (`localizacao_arqueologica_restrita` com `geom_exata` e `buffer_protecao`).
- **Cofre Digital Zero Bytea (`RNF05`) com SHA-256 e ClamAV:** Nenhum binário é gravado no banco relacional; o sistema armazena a chave lógica (`storageKey`), calcula a impressão digital criptográfica **SHA-256** e submete os ficheiros à triagem antivírus **ClamAV** com quarentena gerenciável pelo `ADMIN`.
- **Trilha de Auditoria Forense *Append-Only*:** Tabela e entidade blindadas contra `UPDATE` e `DELETE` (`@PreUpdate` e `@PreRemove` lançam `UnsupportedOperationException`), gravando *snapshots* `dados_anteriores` e `dados_novos` em `JSONB`, endereço IP, método HTTP e `correlationId`.
- **Operação *Offline-First* em Campo (PWA):** Persistência local em **IndexedDB (`Dexie.js`)** para vistorias técnicas em áreas sem conectividade, com fila de sincronização automática e modal de resolução de conflitos.

---

## 3. Estrutura Completa do Monorepo (Backend + Frontend)

```text
SisTomPatrimonio/
├── README.md                                       # Documentação integral Full-Stack do projeto
├── backend/                                        # API RESTful Corporativa (Java 17 + Spring Boot 3.5)
│   ├── pom.xml                                     # Dependências Maven (Hibernate Spatial, JTS, JWT, Flyway, H2)
│   ├── docker-compose.yaml                         # Container PostgreSQL 14 + PostGIS 3.3
│   ├── insomnia-SisTomPatrimonio-collection.json   # Coleção completa de requisições REST
│   ├── docs/                                       # Documentação de arquitetura backend e ADRs (01 a 05)
│   └── src/
│       ├── main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/
│       │   ├── config/                             # SecurityConfig, JwtService, JwtAuthenticationFilter, CorsConfig
│       │   ├── controllers/                        # 19 Controllers REST (/api/v1/* e /api/*)
│       │   ├── dtos/                               # DTOs de entrada/saída por módulo
│       │   ├── events/ & listeners/                # AuditoriaEvent e AuditoriaEventListener (AFTER_COMMIT)
│       │   ├── exceptions/                         # GlobalExceptionHandler (RFC 7807 ProblemDetail)
│       │   ├── models/entities/ & enums/           # 16 Entidades JPA/PostGIS e Enums de domínio
│       │   ├── repositories/                       # 16 Repositórios Spring Data JPA / Spatial
│       │   ├── services/                           # 15 Services com regras de negócio e RBAC
│       │   └── storage/                            # Strategy Pattern (LocalStorageService / S3StorageService)
│       ├── main/resources/
│       │   ├── application.yml                     # Configuração principal
│       │   └── db/migration/V1__*.sql              # Migration Flyway com schema PostGIS e JSONB
│       └── test/java/...                           # 31 Classes de Teste (115 testes JUnit 5 + Mockito + MockMvc)
│
└── frontend/                                       # Aplicação Web & PWA (React 19 + TypeScript + Vite)
    ├── package.json                                # Scripts e dependências (Tailwind v4, Leaflet, Dexie, Vitest)
    ├── docs/frontend/                              # 11 Guias técnicos, Design System, Homologação e RBAC
    └── src/
        ├── components/
        │   ├── icons/SipmaIcons.tsx                # Biblioteca 100% autoral de ícones SVG e brasões institucionais
        │   ├── layout/                             # PublicLayout (Banner de Manutenção) e AdminLayout (Sidebar RBAC)
        │   ├── map/                                # MapContainer, GeoJsonLayer, ArchaeologicalBufferLayer
        │   ├── upload/                             # FileUploadZone (Validação MIME, SHA-256 e Quarentena ClamAV)
        │   └── ui/                                 # Componentes base, modais, badges e timelines
        ├── pages/
        │   ├── public/                             # Portal do Cidadão, Mapa Público, Acervo, Ouvidoria e Protocolo
        │   └── admin/                              # 13 Módulos Administrativos com Governança RBAC
        ├── services/                               # Clientes HTTP Axios, interceptors JWT e offlineDb (Dexie)
        ├── stores/                                 # Estado global de autenticação e sessão (Zustand)
        └── utils/                                  # Utilitários GeoJSON, validação multimídia, formatadores e testes
```

---

## 4. Arquitetura Frontend, Design System e Iconografia Autoral

### Stack Tecnológica Frontend
- **Core:** React 19 + TypeScript 5.8 + Vite 6.
- **Estilização & Identidade Visual:** Tailwind CSS v4 com a identidade **"Herança Azulejar Contemporânea"** (Azul Azulejo Colonial `#1B4965`, Terracota Alcântara `#C85A32`, Ouro Barroco `#D99B26`, Calcário `#F8F6F0`) e tipografia institucional (`Fraunces`, `Plus Jakarta Sans` e `JetBrains Mono`).
- **Cartografia Web:** Leaflet + React-Leaflet com suporte a camadas WMS/ Satélite (*Esri World Imagery*), desenho vetorial de poligonais de tombamento, edição de vértices e mascaramento arqueológico.
- **Estado, Cache & PWA:** Zustand (sessão RBAC e token JWT em memória), TanStack React Query v5 e Dexie.js (IndexedDB para operação *Offline-First* em campo).
- **Qualidade:** Vitest (testes unitários) + Oxlint (análise estática ultrarrápida).

### Iconografia 100% Autoral ([SipmaIcons.tsx](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx))
Todo o frontend utiliza **exclusivamente ícones vetoriais SVG autorais e únicos do projeto**, sem repetição de símbolos entre ações distintas e sem dependência genérica em elementos de identidade:
- **Logo Principal e Logos do Footer:** `SipmaSealLogo` (Brasão Azulejar SIP-MA), `MaranhaoCoatLogo` (Governo do Maranhão), `SecmaColumnLogo` (SECMA), `IphanMonumentLogo` (IPHAN) e `UemaCompassLogo` (LabGeo/UEMA).
- **Ícones de Navegação e Sistema:** `NavSearchMagnifierIcon` (Lupa), `NavArrowLeftIcon`, `NavArrowRightIcon`, `NavChevronDownIcon`, `NavDoubleChevronLeftIcon`, `NavExternalPortalIcon`, `SystemFilterFunnelIcon`, `SystemEyeInspectIcon`, `SystemPlusCreateIcon`, `SystemDownloadTrayIcon`, `SystemCloseCrossIcon`, `SystemEditQuillIcon`, `SystemTrashArchiveIcon`, `SystemLayersStackIcon`, `SystemLocateCrosshairIcon`.
- **Ícones Únicos de Domínio Patrimonial e Forense:** `Azulejo Colonial` (Dashboard), `Frontão Colonial` (Acervo), ` Compasso Cartográfico` (GIS), `Prancheta Pericial` (Vistorias), `Selo de Tombamento` (Proteções), `Tambor Imaterial` (Salvaguarda), `Balança & Martelo` (Jurídico), `Cofre Digital` (Documentos), ` Sismógrafo Patrimonial` (Risco), `Gráfico Analítico` (Relatórios), `Lacre Forense` (Auditoria), `Insígnia Funcional` (Usuários), `Engrenagem Azulejar` (Configurações), além de ícones dedicados para **Segredo de Justiça**, **Hash SHA-256**, **Escudo ClamAV** e **Alerta da Defesa Civil**.

---

## 5. Matriz Integral de Governança RBAC e Módulos do Sistema

O sistema opera com **5 Perfis Institucionais (`ADMIN`, `TECNICO`, `JURIDICO`, `CONSULTOR`, `LEITOR`)** + **Acesso Público Cidadão**:

| Módulo / Rota | `ADMIN` | `TECNICO` | `JURIDICO` | `CONSULTOR` | `LEITOR` | Destaques de Governança e Regras de Negócio |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Portal do Cidadão** (`/`, `/mapa`, `/acervo`, `/relatar-inconsistencia`) | Público | Público | Público | Público | Público | Obfuscação arqueológica obrigatória (Lei 3.924/1961), Ouvidoria com protocolo e banner dinâmico de **Modo de Manutenção**. |
| **1. Acervo Cultural & Dossiê 360°** (`/admin/bens`, `/admin/bens/:id`) | CRUD + Soft Delete | Criar, Editar, Homologar | Leitura + Vínculo CNJ | Criar (`RASCUNHO`), Editar próprio | Leitura (sem `geom_exata`) | Fluxo `RASCUNHO` -> `EM_ANALISE` -> `PUBLICADO` -> `ARQUIVADO`. Descarte de rascunho próprio ou Soft Delete (`ADMIN`). |
| **2. Vistorias Técnicas & PWA** (`/admin/vistorias`) | CRUD + Desbloquear Laudo | Criar, Editar, Homologar Laudo | Leitura Pericial + Hash | Criar/Editar próprias (Offline) | Leitura de laudos homologados | Matriz de patologias JSONB, captura GPS e bloqueio de edição pós-homologação com hash **SHA-256**. |
| **3. Tombamento & Proteção** (`/admin/protecoes`) | CRUD + Revogar Decreto | Instruir Processo, Editar rito | Parecer de Legalidade | Leitura técnica | Leitura pública/oficial | Rito legal: `INSTRUCAO` -> `NOTIFICACAO` -> `HOMOLOGACAO` (Livro do Tombo) -> `REVOGADO`. |
| **4. Planos de Salvaguarda** (`/admin/salvaguarda`) | CRUD + Soft Delete | Criar, Editar metas e ações | Leitura normativa | Atualizar ações vinculadas | Leitura | **RN02:** Exclusivo para bens de natureza `IMATERIAL` (bloqueia vínculo com bens materiais/arqueológicos). |
| **5. Processos Judiciais (CNJ)** (`/admin/processos`) | Governança + Soft Delete | Leitura técnica (exceto sigilo) | **Dono:** Autuar, Peticionar, Sigilo | Sem acesso a sigilo | Apenas processos públicos | Validação estrita da máscara **CNJ** (`NNNNNNN-DD.AAAA.J.TR.OOOO`) e chave **Segredo de Justiça**. |
| **6. Cofre Digital & ClamAV** (`/admin/documentos`) | Upload irrestrito + **Override ClamAV** | Upload técnico + Editar metadados | Upload de autos + Marcar Sigilo | Upload restrito às suas vistorias | Download de docs públicos | Checksum **SHA-256** obrigatório, varredura antivírus **ClamAV**, quarentena administrativa e preservação forense do hash. |
| **7. Sala de Situação — Risco** (`/admin/risco`) | Alerta Manual + Intervenção + Arquivar | Validar gravidade + Triagem Ouvidoria | Acionar MP + Vincular Processo | Consultar risco dos seus bens | Visualização passiva (TV/Painel) | Agregador em tempo real de patologias de vistorias, protocolos da Ouvidoria Cidadã e alertas da Defesa Civil. |
| **8. Georreferenciamento GIS** (`/admin/georreferenciamento`) | Validar Camada + **Exportar GeoJSON** | **Cartógrafo:** Desenhar Poligonal/Vértices | Auditar invasão de poligonal | Plotar Ponto GPS de vistoria | Mapa técnico somente leitura | Coordenadas exatas (`geom_exata`) em **SIRGAS 2000 (`EPSG:4326`)** sem mascaramento no ambiente administrativo. |
| **9. Relatórios & BI** (`/admin/relatorios`) | Templates Globais + **CSV TCE & Dados Abertos** | Extrair relatórios técnicos/patologias | Relatórios de passivo + Sigilo | Relatório individual de entregas | PDF/Impressão de visões prontas | Exportação CSV bruta para o **TCE-MA** e exportação CSV sanitizada (sem dados pessoais/arqueológicos) para **Transparência**. |
| **10. Gestão de Usuários** (`/admin/usuarios`) | **Exclusivo `ADMIN`** | Bloqueado (`403`) | Bloqueado (`403`) | Bloqueado (`403`) | Bloqueado (`403`) | Onboarding RBAC, e-mail imutável, **Forçar Redefinição de Senha**, **Reset 2FA** e Inativação com revogação imediata de JWT. |
| **11. Configurações Globais** (`/admin/configuracoes`) | **Exclusivo `ADMIN`** | Bloqueado (`403`) | Bloqueado (`403`) | Bloqueado (`403`) | Bloqueado (`403`) | Expiração JWT/Refresh, 2FA obrigatório, limite de upload, timeout ClamAV, e-mail da Ouvidoria e **Modo de Manutenção**. |
| **12. Auditoria Forense** (`/admin/auditoria`) | Investigação Forense Global | Leitura restrita (auditoria técnica) | Leitura pericial | Bloqueado | Bloqueado | **Banco *Append-Only*** (ninguém edita ou apaga): *snapshots* JSONB Antes/Depois, IP, método HTTP e `correlationId`. |

---

## 6. Modelo de Dados Físico, Espacial (PostGIS) e Híbrido (JSONB)

O banco de dados relacional e geoespacial do SIP-MA é composto por **16 entidades/tabelas interdependentes**:

| Tabela / Entidade | Função no Sistema | Tipo de Dados / Destaque Arquitetural |
| :--- | :--- | :--- |
| **`usuario`** | Servidores, peritos, procuradores e consultores | UUID [PK], `perfil` ENUM RBAC, flags `ativo` e `dois_fatores`, matrícula e telefone. |
| **`organizacao`** | Instituições governamentais e parceiras (SECMA, IPHAN) | UUID [PK], CNPJ único formatado. |
| **`municipio`** | Base cartográfica oficial dos municípios do Maranhão | UUID [PK], código IBGE e Geometria `MultiPolygon` PostGIS (`EPSG:4326`). |
| **`bem_cultural`** | Centralizador de ativos materiais, imateriais e arqueológicos | UUID [PK], `natureza` ENUM, `status` de ciclo de vida e coluna dinâmica `dados_especificos` JSONB. |
| **`localizacao_bem`** | Coordenadas públicas e endereço postal de bens culturais | UUID [PK], Geometria `Point` ou `Polygon` PostGIS (`EPSG:4326`). |
| **`localizacao_arqueologica_restrita`** | Isolamento 1:1 de coordenadas exatas de sítios arqueológicos | UUID [PK], Geometria `geom_exata` (`Point`) e `buffer_protecao` (`Polygon`). |
| **`protecao`** | Processo legal de tombamento, decreto e Livro do Tombo | UUID [PK], `fase` ENUM, número do ato/decreto e controle de vigência. |
| **`vistoria`** | Inspeções técnicas preventivas e matriz de conservação | UUID [PK], colunas dinâmicas `equipe` JSONB e `patologias` JSONB, status de homologação. |
| **`processo_judicial`** | Ações civis públicas, embargos e tutela penal patrimonial | UUID [PK], número padronizado **CNJ** único, vara/comarca e flag de sigilo em metadados. |
| **`processo_bem`** | Tabela associativa N:N entre ações judiciais e bens culturais | Chave composta `ProcessoBemId` (`processo_id`, `bem_id`). |
| **`movimentacao_judicial`** | Histórico sequencial de andamentos e petições nos autos | UUID [PK], ordem sequencial e descrição probatória. |
| **`documento`** | Cofre Digital polimórfico de plantas, portarias, laudos e fotos | UUID [PK], `storageKey` (**Zero Bytea**) e hash criptográfico `sha256`. |
| **`evento_bem`** | Linha do tempo histórica de restauros, sinistros e intervenções | UUID [PK], `tipo` ENUM, datas e descrição histórica. |
| **`salvaguarda`** | Planos de ação e fomento ao patrimônio imaterial (**RN02**) | UUID [PK], metas, orçamento e plano detalhado na coluna `acoes` JSONB. |
| **`relato_inconsistencia`** | Protocolos da Ouvidoria Cidadã e denúncias georreferenciadas | UUID [PK], protocolo público, severidade, coordenadas e status de triagem. |
| **`auditoria`** | Trilha forense transacional imutável (*Append-Only*) | BIGINT [PK], `correlation_id`, `ip_origem`, `metodo_http`, `dados_anteriores` e `dados_novos` em JSONB. |

---

## 7. Catálogo Completo de APIs RESTful (Backend)

### Autenticação, Usuários & Segurança (`/api/v1/auth`, `/api/usuarios`, `/api/v1/administracao/usuarios`)
- `POST /api/v1/auth/login` & `POST /api/usuarios/autenticar`: Autenticação JWT stateless + verificação de conta ativa e 2FA.
- `GET/POST /api/v1/administracao/usuarios`: Listagem e onboarding institucional com delegação de Role RBAC (exclusivo `ADMIN`).
- `PUT /api/v1/administracao/usuarios/{id}`: Atualização de nome, matrícula, telefone e Role RBAC (e-mail imutável; bloqueia digitação direta de senha).
- `POST /api/v1/administracao/usuarios/{id}/forcar-redefinicao-senha` & `POST /api/v1/administracao/usuarios/{id}/reset-2fa`: Invalidação de senha com envio de token temporário e reset de segundo fator.
- `PATCH /api/v1/administracao/usuarios/{id}/ativo`: Inativação lógica (*Soft Delete*) com revogação imediata de sessão no `JwtAuthenticationFilter`.

### Acervo Cultural & Dossiê 360° (`/api/v1/bens-culturais`)
- `GET /api/v1/bens-culturais` & `GET /api/v1/bens-culturais/{id}`: Consulta paginada e Dossiê 360° (mascara `geom_exata` para perfis sem credencial).
- `POST /api/v1/bens-culturais` & `PUT /api/v1/bens-culturais/{id}`: Cadastro e edição governada por perfil e autoria.
- `GET /api/v1/bens-culturais/proximidade?latitude={lat}&longitude={lng}&raioMetros={raio}`: Busca espacial PostGIS por raio geodésico.
- `PATCH /api/v1/bens-culturais/{id}/publicar` & `PATCH /api/v1/bens-culturais/{id}/arquivar`: Transições oficiais de ciclo de vida.
- `DELETE /api/v1/bens-culturais/{id}`: Descarte de rascunho próprio (`TECNICO`/`CONSULTOR`) ou *Soft Delete* auditado (`ADMIN`).

### Vistorias Técnicas, Tombamento e Salvaguarda (`/api/v1/vistorias`, `/api/v1/protecoes`, `/api/v1/salvaguardas`)
- `GET/POST/PUT /api/v1/vistorias` & `POST /api/v1/vistorias/{id}/homologar`: Gestão de vistorias, patologias JSONB e homologação com lacre pericial.
- `GET/POST/PUT /api/v1/protecoes` & `PATCH /api/v1/protecoes/{id}/revogar`: Instrução de tombamento, inscrição em Livro do Tombo e revogação por decreto (`ADMIN`).
- `GET/POST/PUT/DELETE /api/v1/salvaguardas`: Planos de salvaguarda com validação estrita de natureza `IMATERIAL` (**RN02**).

### Processos Judiciais — Padrão CNJ (`/api/v1/processos-judiciais`)
- `GET/POST/PUT /api/v1/processos-judiciais`: Autuação e edição com validação de máscara **CNJ** (`JURIDICO`/`ADMIN`) e filtragem automática de processos sigilosos.
- `PATCH /api/v1/processos-judiciais/{id}/segredo-justica`: Ativação/desativação de **Segredo de Justiça**.
- `POST /api/v1/processos-judiciais/{id}/movimentacoes`: Juntada de andamentos e provas com hash **SHA-256**.
- `POST /api/v1/processos-judiciais/{id}/solicitar-exclusao` & `DELETE /api/v1/processos-judiciais/{id}`: Solicitação de exclusão e *Soft Delete* auditado.

### Cofre Digital de Documentos & ClamAV (`/api/v1/documentos`)
- `POST /api/v1/documentos` & `POST /api/v1/documentos/upload`: Upload com geração de hash **SHA-256** e varredura **ClamAV**.
- `GET /api/v1/documentos` & `PUT /api/v1/documentos/{id}`: Listagem filtrada por sigilo e edição de metadados/classificação.
- `GET /api/v1/documentos/quarentena-clamav` & `PATCH /api/v1/documentos/{id}/sobrepor-clamav`: Painel de quarentena e liberação auditada de falso-positivo (exclusivo `ADMIN`).
- `POST /api/v1/documentos/{id}/solicitar-remocao` & `DELETE /api/v1/documentos/{id}`: Solicitação e *Soft Delete* mantendo o registro do hash **SHA-256**.

### Sala de Situação de Risco, GIS e Relatórios BI (`/api/v1/risco`, `/api/v1/gis`, `/api/v1/relatorios`)
- `GET /api/v1/risco/painel`, `POST /api/v1/risco/alerta-manual`, `PATCH /api/v1/risco/bens/{bemId}/classificacao`, `PATCH /api/v1/risco/ouvidoria/{relatoId}/triagem`, `DELETE /api/v1/risco/ocorrencias/{origem}/{referenciaId}`: Operação completa da Sala de Situação.
- `GET /api/v1/gis/camadas`, `PUT/DELETE /api/v1/gis/camadas/{bemId}`, `PATCH /api/v1/gis/camadas/{bemId}/validar`, `GET /api/v1/gis/exportar-geojson`, `POST /api/v1/gis/ponto-vistoria`: Cartografia técnica em **SIRGAS 2000 (`EPSG:4326`)**.
- `GET/POST/PUT/DELETE /api/v1/relatorios/templates`, `POST /api/v1/relatorios/consultar`, `GET /api/v1/relatorios/exportar/tce`, `GET /api/v1/relatorios/exportar/transparencia`: Motor de BI e extrações governamentais em CSV.

### Configurações Globais, Portal Público e Auditoria Forense (`/api/v1/configuracoes`, `/api/v1/public`, `/api/v1/auditorias`)
- `GET /api/v1/configuracoes` & `PUT /api/v1/configuracoes/{chave}`: Parametrização OWASP, ClamAV, Upload, Ouvidoria e Modo de Manutenção (exclusivo `ADMIN`).
- `GET /api/v1/public/status-sistema` & `POST /api/v1/public/relatos-inconsistencia`: Status público de manutenção e abertura de protocolos da Ouvidoria Cidadã.
- `GET /api/v1/auditorias`, `GET /api/v1/auditorias/investigar`, `GET /api/v1/auditorias/correlacao/{correlationId}`, `GET /api/v1/auditorias/entidade/{entidade}/{entidadeId}`: Investigação forense *Append-Only*.

---

## 8. Homologação e Suíte de Testes Automatizados (Backend & Frontend)

O projeto encontra-se **100% homologado** com baterias automatizadas verificando todas as camadas:

### Backend (`115/115` Testes Aprovados — `0` Falhas, `0` Erros)
- **31 classes de teste** executadas via JUnit 5, Mockito, Spring Security Test e H2 Spatial em memória (`@ActiveProfiles("test")`):
  - **Testes Unitários de Serviços e Governança RBAC (`15` suítes):** `BemCulturalServiceTest`, `VistoriaServiceTest`, `ProtecaoServiceTest`, `SalvaguardaServiceTest`, `ProcessoJudicialServiceTest`, `DocumentoServiceTest`, `RiscoServiceTest`, `GisServiceTest`, `RelatorioServiceTest`, `UsuarioServiceTest`, `ConfiguracaoServiceTest`, `AuditoriaServiceTest`, `EventoBemServiceTest`, `RelatoInconsistenciaServiceTest`, `DashboardServiceTest`.
  - **Testes de Integração Web / Controllers (`9` suítes):** `BemCulturalControllerTest`, `VistoriaControllerTest`, `ProtecaoControllerTest`, `SalvaguardaControllerTest`, `ProcessoJudicialControllerTest`, `DocumentoControllerTest`, `EventoBemControllerTest`, `UsuarioControllerTest`, `AuditoriaControllerTest`.
  - **Testes de Invariantes de Entidades, Storage SHA-256, Listeners e Repositórios Espaciais (`7` suítes):** `BemCulturalTest`, `ProtecaoTest`, `SalvaguardaTest`, `LocalStorageServiceTest`, `AuditoriaEventListenerTest`, `BemCulturalRepositoryTest`, `SisTomPatrimonioApplicationTests`.

### Frontend (`10/10` Testes Vitest + `0` Erros Oxlint + Build de Produção)
- **Testes Unitários (`vitest run`):** `4` suítes e `10/10` testes aprovados (`geojsonUtils.test.ts`, `multimediaValidation.test.ts`, `offlineDb.test.ts`, `formatters.test.ts`).
- **Linter Estático (`oxlint`):** `0` erros em `86` arquivos TypeScript/TSX.
- **Compilação Estrita e Bundle (`tsc -b && vite build`):** Build de produção e Service Worker PWA gerados sem erros.

---

## 9. Guia Passo a Passo de Execução Full-Stack

### Pré-requisitos
- **Java JDK 17 LTS** e **Maven 3.8+** (ou wrapper `./mvnw` incluso em `backend/`).
- **Node.js 20+ LTS** e **npm 10+**.
- **Docker & Docker Compose** (opcional para rodar com PostgreSQL 14 + PostGIS 3.3 real; os testes rodam autonomamente em H2 Spatial).

### 1. Subir o Banco de Dados PostgreSQL + PostGIS (Docker)
```bash
cd backend
docker compose up -d postgres-spatial
```
*Inicializa o container `postgis/postgis:14-3.3-alpine` na porta `5432`.*

### 2. Executar e Testar o Backend (Spring Boot)
```bash
cd backend

# Rodar a suíte completa com 115 testes automatizados
./mvnw test

# Iniciar o servidor REST na porta 8080
./mvnw spring-boot:run
```

### 3. Executar e Testar o Frontend (React + Vite + PWA)
```bash
cd frontend

# Instalar dependências
npm install

# Rodar testes unitários (Vitest), linter (Oxlint) e build de produção
npm test
npm run lint
npm run build

# Iniciar o servidor de desenvolvimento na porta 5173
npm run dev
```

---

## 10. Índice da Documentação Técnica e ADRs

### Documentação Frontend & Governança RBAC (`frontend/docs/frontend/`)
- [01 — Setup e Visão Geral da Arquitetura Frontend](frontend/docs/frontend/01-setup-e-visao-geral.md)
- [02 — Arquitetura de Componentes e Layout](frontend/docs/frontend/02-arquitetura-e-componentes.md)
- [03 — Design System: Herança Azulejar Contemporânea & Iconografia SVG](frontend/docs/frontend/03-design-system-e-identidade-visual.md)
- [04 — Geoprocessamento GIS, Leaflet e Obfuscação Arqueológica](frontend/docs/frontend/04-geoprocessamento-e-mapas.md)
- [05 — Operação Offline-First, PWA e Sincronização IndexedDB](frontend/docs/frontend/05-offline-first-e-pwa.md)
- [06 — Segurança, Autenticação JWT Híbrida e Perfis RBAC](frontend/docs/frontend/06-seguranca-e-autenticacao-rbac.md)
- [07 — Testes, Qualidade e Acessibilidade e-MAG](frontend/docs/frontend/07-testes-qualidade-e-acessibilidade.md)
- [08 — Relatório Consolidado de Implementação do Roadmap](frontend/docs/frontend/08-relatorio-implementacao-roadmap.md)
- [09 — Manual de Homologação de Módulos e Governança RBAC](frontend/docs/frontend/09-manual-homologacao-modulos-e-rbac.md)
- [10 — Portal Público do Cidadão e Ouvidoria](frontend/docs/frontend/10-portal-publico-cidadao.md)
- [11 — Governança Integral: Todos os Módulos Administrativos, RBAC e Dossiê 360°](frontend/docs/frontend/11-governanca-acervo-vistorias-rbac-e-360.md)

### Documentação Backend & ADRs (`backend/docs/`)
- [README Técnico do Backend](backend/README.md)
- [01 — Visão e Escopo do Sistema](backend/docs/01-visao-e-escopo.md)
- [02 — Arquitetura e Modelagem Espacial/JSONB](backend/docs/02-arquitetura-e-modelagem.md)
- [03 — Guia de Execução e Testes](backend/docs/03-guia-de-execucao-e-testes.md)
- [04 — Architecture Decision Records (ADRs 001 a 005)](backend/docs/04-adr/)
- [05 — Relatório de Auditoria Técnica](backend/docs/05-relatorio-auditoria-tecnica.md)
- [Coleção REST para Insomnia (`insomnia-SisTomPatrimonio-collection.json`)](backend/insomnia-SisTomPatrimonio-collection.json)

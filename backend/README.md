# SIP-MA Backend — API RESTful, PostGIS & Governança Patrimonial

O backend do **SisTomPatrimonio (SIP-MA)** provê a API REST de inventário cultural, geoprocessamento PostGIS, vistorias de conservação, processos de tombamento/salvaguarda, controle documental e módulos de apoio institucional.

Para visão Full-Stack e regras do monorepo, consulte o [README raiz](../README.md) e [AGENTS.md](../AGENTS.md).

> [!NOTE]
> As métricas, tabelas e lista de controllers abaixo são sincronizadas automaticamente por [`../scripts/generate-context.mjs`](../scripts/generate-context.mjs) a partir do `pom.xml`, das entidades JPA, dos `@RestController`s e das migrations Flyway.

---

## Colaboração

Antes de contribuir, leia o [guia de contribuição](CONTRIBUTING.md). As pipelines e templates de PR ficam em [`../.github/`](../.github/).

---

## 1. Estado Vivo do Backend (Auto-Gerado)

<!-- SIPMA:BACKEND_METRICS:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
- **Runtime:** Java **17 LTS** · Spring Boot **3.5.16** · PostgreSQL 14 + PostGIS 3.3
- **Inventário Live:** **19** controllers · **124** mapeamentos REST · **26** services · **17** repositórios · **19** entidades JPA · **32** DTOs · **33** arquivos de teste
- **Migrations Flyway (3):** `V1__estrutura_inicial_patrimonio_cultural.sql (346 linhas)`, `V2__relatos_inconsistencia.sql (10 linhas)`, `V3__tabelas_complementares_e_templates.sql (36 linhas)`
- **Índice completo de endpoints e entidades:** [docs/generated/BACKEND_INDEX.md](../docs/generated/BACKEND_INDEX.md)
<!-- SIPMA:BACKEND_METRICS:END -->

---

## 2. Escolhas Arquiteturais e Segurança

- **Arquitetura Modular em Camadas:** `controllers` (DTOs e RFC 7807 `ProblemDetail`), `services` (`@Transactional`, regras de domínio e invariantes), `repositories` (Spring Data JPA / Hibernate Spatial), `events` / `listeners` (`AuditoriaEventListener` com `AFTER_COMMIT`) e `storage` (Strategy Pattern Local / S3).
- **Segurança Stateless JWT + RBAC (`Spring Security 6`):**
  - `JwtAuthenticationFilter` valida assinatura, tipo do token (bloqueando uso de `refresh` token como Bearer com `401`) e verifica usuário ativo em banco.
  - Perfis: `ADMIN`, `TECNICO`, `JURIDICO`, `CONSULTOR` e `LEITOR`, com políticas em `SecurityConfig` e `@PreAuthorize`.
  - Autenticação principal em `/api/usuarios` (`/autenticar`, `/refresh`, `/logout`), cookie `HttpOnly` com flag `security.cookie.secure` configurável e `CORS_ALLOWED_ORIGINS` parametrizável.
- **Geoprocessamento PostGIS (`EPSG:4326`):** separação entre localização pública (`localizacao_bem`) e dados arqueológicos sigilosos (`localizacao_arqueologica_restrita`).
- **Estratégia Zero Bytea (`RNF05`):** binários armazenados fora do banco via `StorageService`, mantendo `storageKey` + hash **SHA-256** e fluxo de quarentena ClamAV.
- **Migrations Flyway + Validação Estrita:** perfil padrão roda `ddl-auto: validate` com scripts versionados em [`src/main/resources/db/migration/`](src/main/resources/db/migration/).

---

## 3. Modelo de Dados JPA & PostGIS (Auto-Gerado)

<!-- SIPMA:BACKEND_ENTITIES:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
| Entidade JPA | Tabela PostgreSQL | Linhas |
| :--- | :--- | ---: |
| `Auditoria` | `auditoria` | 69 |
| `BemCultural` | `bem_cultural` | 118 |
| `ConfiguracaoAdministrativa` | `configuracao_administrativa` | 29 |
| `Documento` | `documento` | 96 |
| `EventoBem` | `evento_bem` | 108 |
| `LocalizacaoArqueologicaRestrita` | `localizacao_arqueologica_restrita` | 54 |
| `LocalizacaoBem` | `localizacao_bem` | 97 |
| `MovimentacaoJudicial` | `movimentacao_judicial` | 43 |
| `Municipio` | `municipio` | 46 |
| `Organizacao` | `organizacao` | 69 |
| `ProcessoBem` | `processo_bem` | 36 |
| `ProcessoBemId` | `(padrao)` | 40 |
| `ProcessoJudicial` | `processo_judicial` | 122 |
| `Protecao` | `protecao` | 98 |
| `RelatoInconsistencia` | `relato_inconsistencia` | 38 |
| `Salvaguarda` | `salvaguarda` | 138 |
| `TemplateRelatorio` | `template_relatorio` | 47 |
| `Usuario` | `usuario` | 73 |
| `Vistoria` | `vistoria` | 113 |
<!-- SIPMA:BACKEND_ENTITIES:END -->

---

## 4. Catálogo de Controllers REST (Auto-Gerado)

<!-- SIPMA:BACKEND_APIS:START -->
<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
| Controller | Mapeamentos | Prefixos |
| :--- | :---: | :--- |
| `AdministracaoController` | 8 | `/api/v1/administracao` |
| `AuditoriaController` | 4 | `/api/v1/auditorias` |
| `BemCulturalController` | 11 | `/api/v1/bens-culturais` |
| `ConfiguracaoController` | 3 | `/api/v1/configuracoes`, `/api/v1/public` |
| `DashboardController` | 2 | `/api/v1/dashboard` |
| `DocumentoController` | 12 | `/api/v1/documentos` |
| `EventoBemController` | 6 | `/api/eventos`, `/api/v1/eventos` |
| `GisController` | 6 | `/api/v1/gis` |
| `LegacyBemCulturalController` | 1 | `/api/bens` |
| `LegacyDocumentoController` | 1 | `/api/documentos` |
| `ProcessoJudicialController` | 22 | `/api/processos-judiciais`, `/api/v1/processos-judiciais` |
| `ProtecaoController` | 5 | `/api/v1/protecoes` |
| `PublicoController` | 5 | `/api/v1/bens-culturais`, `/api/v1/public`, `/api/v1/territorial` |
| `RelatoInconsistenciaController` | 3 | `/api/v1/cadastros` |
| `RelatorioController` | 8 | `/api/v1/relatorios` |
| `RiscoController` | 5 | `/api/v1/risco` |
| `SalvaguardaController` | 10 | `/api/salvaguardas`, `/api/v1/salvaguardas` |
| `UsuarioController` | 4 | `/api/usuarios` |
| `VistoriaController` | 8 | `/api/v1/vistorias` |
<!-- SIPMA:BACKEND_APIS:END -->

Consulte [docs/generated/BACKEND_INDEX.md](../docs/generated/BACKEND_INDEX.md) para a lista completa de métodos HTTP, paths e `@PreAuthorize`.

---

## 5. Estratégia de Testes e Qualidade

- **Testes Unitários de Services (JUnit 5 + Mockito):** validam regras de negócio, invariantes e exceções `RegraNegocioRunTime` isoladamente.
- **Testes de Integração Web (MockMvc + `@MockitoBean` + JWT):** validam status HTTP (`200`, `201`, `401`, `403`, `422`), contratos JSON e endurecimento de segurança (`SecurityHardeningControllerTest`, etc.).
- **Testes de Persistência Espacial (`@ActiveProfiles("test")`):** executam com **H2 Spatial** em memória sem depender de Docker no ciclo de testes.
- **Paridade PostGIS / Flyway:** em ambiente real ou validação de schema, sobe com `postgis/postgis:14-3.3-alpine`, Flyway habilitado e `ddl-auto: validate`.

---

## 6. Guia de Execução e Empacotamento

Consulte o [README raiz](../README.md) para o guia completo de implantação em produção e credenciais de homologação.

```bash
# Subir PostgreSQL + PostGIS (opcional para runtime real; testes usam H2)
docker compose up -d postgres-spatial

# Rodar toda a suíte de testes
./mvnw test

# Iniciar API REST na porta 8080 com massa inicial e usuários RBAC (perfil dev)
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run

# Windows PowerShell (perfil dev)
# $env:SPRING_PROFILES_ACTIVE="dev"; .\mvnw.cmd spring-boot:run

# Iniciar no perfil padrão/produção (aplica Flyway V1..V3 com ddl-auto: validate; sem seeds)
./mvnw spring-boot:run

# Empacotar JAR para implantação
./mvnw clean package -DskipTests
java -jar target/SisTomPatrimonio-0.0.1-SNAPSHOT.jar
```

Para variáveis de ambiente locais, copie [`.env.example`](.env.example) para `.env`. Para testar endpoints manualmente, importe [`insomnia-SisTomPatrimonio-collection.json`](insomnia-SisTomPatrimonio-collection.json) no Insomnia. Para a documentação detalhada de concepção, DER e ADRs, acesse [`docs/README.md`](docs/README.md).

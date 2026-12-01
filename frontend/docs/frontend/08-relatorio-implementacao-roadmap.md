# 08 - Relatório Técnico de Implementação do Roadmap (SIP-MA)

Este documento detalha todas as alterações arquiteturais, de segurança, resiliência offline, geoprocessamento e qualidade implementadas para concluir integralmente o Roadmap Técnico do **SIP-MA (Sistema de Informação do Patrimônio - Maranhão)**.

---

## 1️⃣ Etapa 1: Segurança e Hardening (Backend & Frontend)

### 1.1. Migração de Sessão para Cookie `HttpOnly` (`SameSite=Strict`) + Access Token em Memória
- **Problema Mitigado:** O armazenamento de tokens JWT no `localStorage` (`sipma_token`) expunha a sessão a riscos de leitura em cenários de Cross-Site Scripting (XSS).
- **Alterações no Backend (Spring Boot 3):**
  - **`JwtService.java`:** Adicionados suporte a *Access Token* de curta duração (`PT15M`, claim `type=access`) e *Refresh Token* de longa duração (`PT8H`, claim `type=refresh`), além dos métodos `gerarRefreshToken(Usuario)`, `isRefreshToken(Claims)` e `getRefreshExpirationSeconds()`.
  - **`UsuarioResponseDTO.java`:** Adicionados campos internos `@JsonIgnore refreshToken` e `@JsonIgnore refreshExpiresIn` para transporte entre camadas sem expor o Refresh Token no corpo JSON da resposta.
  - **`UsuarioService.java`:** Implementado o método `renovarSessao(String refreshToken)` que valida a assinatura e o tipo do Refresh Token, verifica se o usuário permanece ativo no banco e emite novos tokens.
  - **`UsuarioController.java`:**
    - `POST /api/usuarios/autenticar`: Emite o cabeçalho `Set-Cookie` com `sipma_refresh_token` configurado com `HttpOnly=true`, `SameSite=Strict`, `Path=/api/usuarios` e `Max-Age=28800`.
    - `POST /api/usuarios/refresh`: Lê o cookie `sipma_refresh_token` (`@CookieValue`), renova a sessão e rotaciona o cookie.
    - `POST /api/usuarios/logout`: Expira imediatamente o cookie `sipma_refresh_token` (`Max-Age=0`).
  - **`SecurityConfig.java`:** Liberadas as rotas `/api/usuarios/refresh` e `/api/usuarios/logout` no `SecurityFilterChain`.
- **Alterações no Frontend (React / TypeScript):**
  - **`src/services/api.ts`:** Substituída a leitura de `localStorage.getItem('sipma_token')` pela variável encapsulada em memória `inMemoryAccessToken` (`setAccessToken` / `getAccessToken`). Adicionado interceptor de resposta que realiza *silent refresh* automático via `POST /usuarios/refresh` ao receber `HTTP 401` e repete a requisição original.
  - **`src/context/AuthContext.tsx`:** Removida qualquer gravação de JWT no `localStorage`, mantendo o token estritamente em memória (React State + RAM) e restaurando a sessão silenciosamente ao recarregar a página.

### 1.2. Varredura Antivírus Assíncrona (ClamAV) na Esteira de Upload
- **Alterações no Backend:**
  - **`AsyncConfig.java`:** Habilitado o processamento assíncrono do Spring (`@EnableAsync`).
  - **`AntivirusScannerService.java`:** Serviço de inspeção antivírus que se comunica via socket TCP com o daemon **ClamAV (`clamd`)** utilizando o comando `zINSTREAM\0` em chunks de 2 KB, além de motor local determinístico para detecção imediata da assinatura padrão `EICAR-STANDARD-ANTIVIRUS-TEST-FILE`.
  - **`DocumentoService.java`:**
    - Integrada a chamada assíncrona `antivirusScannerService.escanearDocumentoAssincrono(salvo.getId(), conteudo)` em `salvarDocumento` e `armazenarEDocumentar`.
    - Caso uma ameaça seja detectada, o documento recebe `statusValidacao = REJEITADO`, `publicacaoAutorizada = false` e registro detalhado em `metadados` (`antivirusStatus: INFECTED`, `antivirusAssinatura`).
    - No método `baixarArquivo(UUID documentoId)`, adicionado bloqueio explícito (`RegraNegocioRunTime`) impedindo o download de documentos com status `REJEITADO`.

---

## 2️⃣ Etapa 2: Resiliência e Operação Offline (Frontend)

### 2.1. Persistência Local `IndexedDB` no Wizard de 10 Etapas
- **`src/utils/offlineDb.ts`:** Criada camada de persistência local no navegador sobre a API nativa `window.indexedDB` (banco `sipma_offline_db`, stores `wizard_drafts` e `offline_laudos`), com fallback em memória para ambientes de teste (Vitest/Node).
- **`src/pages/admin/BemCulturalWizardPage.tsx`:**
  - Restauração automática do rascunho em andamento (`carregarRascunhoWizard`) ao abrir o assistente.
  - Auto-save com *debounce* de `300ms` (`salvarRascunhoWizard`) em todas as 10 etapas, exibindo indicador visual de rascunho salvo e botão **"Limpar rascunho"**.
  - Limpeza automática do banco local (`limparRascunhoWizard`) após a conclusão do cadastro na API.

### 2.2. Configuração de PWA e Fila Offline para Vistorias em Campo
- **`public/manifest.webmanifest` & `index.html`:** Manifesto Web App institucional configurado com `display: standalone`, cores institucionais (`#123b2a`) e ícones vetoriais.
- **`public/sw.js` & `src/utils/pwaRegistration.ts`:** Service Worker com estratégia *Network-First com Cache Fallback* para rotas `/api/*` e *Stale-While-Revalidate* para a interface estática.
- **`src/pages/admin/VistoriasPage.tsx`:**
  - Monitoramento em tempo real do estado de rede (`online` / `offline`).
  - Gravação automática de laudos técnicos e matrizes de patologias na fila `IndexedDB` (`enfileirarLaudoOffline`) quando o perito está sem internet em campo.
  - Sincronização automática (`sincronizarLaudosPendentes`) assim que a conectividade é restabelecida ou por acionamento manual.

---

## 3️⃣ Etapa 3: Geoprocessamento Avançado (Frontend)

- **`src/utils/geojsonUtils.ts`:**
  - Implementado algoritmo de clusterização espacial adaptativa `clusterizarMarcadores(markers, zoom)` que agrupa bens culturais próximos em células espaciais quando `zoom < 16` e calcula o centroide de cada agrupamento.
  - Implementado conversor `converterVerticesParaGeoJsonPolygon(verticesLatLng)` que gera polígonos GeoJSON fechados no padrão PostGIS (`[longitude, latitude]`).
- **`src/components/map/LeafletClusters.tsx`:** Renderização dinâmica de clusters com contadores visuais e *zoom-to-cluster* ao clicar, desagrupando em marcadores individuais nos níveis de zoom elevados.
- **`src/components/map/GeoJsonLayer.tsx`:** Camada interativa para renderização e desenho ponto-a-ponto de poligonais de tombamento sobre o mapa.
- **`src/components/map/MapContainer.tsx`:** Barra de controle integrada permitindo alternar entre **Mapa Vetorial (OSM)** e **Imagem de Satélite (Esri World Imagery)**, além de ativar a ferramenta **"Desenhar Polígono de Tombamento"**.
- **`HomeMapPage.tsx` & `GeorreferenciamentoPage.tsx`:** Integradas ao novo `MapContainer` com clusterização, alternância de basemaps e exportação do polígono GeoJSON desenhado.

---

## 4️⃣ Etapa 4: Qualidade, Infraestrutura e Acessibilidade WCAG 2.1 AA

### 4.1. Ajustes de Acessibilidade WCAG 2.1 AA no Portal Público
- **`PublicLayout.tsx`, `Header.tsx`, `Footer.tsx`:** Adicionados link de salto rápido (*"Pular para o conteúdo principal"*), landmarks semânticos (`banner`, `navigation`, `main`, `contentinfo`), contraste reforçado e anéis de foco visíveis (`focus:ring-2`).
- **`AcervoPublicoPage.tsx`, `FichaPublicaPage.tsx`, `ReportarInconsistenciaPage.tsx`:** Associados `<label htmlFor="...">` explícitos a todos os campos de formulário, descrições auxiliares via `aria-describedby`, listas de definição (`<dl>/<dt>/<dd>`) na ficha pública e regiões `aria-live="polite"` / `role="alert"`.

### 4.2. Testes Automatizados (Unitários + E2E) e Pipeline CI/CD
- **Testes Backend (`./mvnw clean test`):** Adicionados `AntivirusScannerServiceTest` e novos cenários em `JwtServiceTest` e `UsuarioControllerTest`, totalizando **77 testes automatizados com 100% de aprovação**.
- **Testes Frontend (`npm test` & `npm run e2e`):** Adicionados testes unitários em `geojsonUtils.test.ts` e `offlineDb.test.ts` (7 testes Vitest passando) e suíte E2E Cypress em `cypress/e2e/fluxos-sipma.cy.ts` cobrindo os fluxos completos do cidadão e do perito.
- **CI/CD (`.github/workflows/ci.yml`):** Pipeline GitHub Actions configurado com jobs para Backend (JDK 17 + Maven Test) e Frontend (Node 22 + Oxlint + Vitest + Vite Build).

---

## 5️⃣ Etapa 5: Homologação Full-Stack, Perfis RBAC e Módulos Operacionais

- **Segregação RBAC de 5 Perfis (`ADMIN`, `TECNICO`, `JURIDICO`, `CONSULTOR`, `LEITOR`):**
  - Sincronização automática das 5 contas de homologação em `DevAdminInitializer.java`.
  - Filtragem dinâmica da barra lateral em `AdminLayout.tsx`, guardas por perfil em `AppRoutes.tsx` / `ProtectedRoute.tsx` e validação de papéis no `SecurityConfig.java` (`403 Forbidden`).
- **Ouvidoria Cidadã e Triagem Técnica (`ReportarInconsistenciaPage.tsx` & `RelatoInconsistenciaController.java`):**
  - Envio e listagem pública em `/api/v1/cadastros/relatos-inconsistencia`, aceitando tanto **UUID** quanto **Código Institucional** (`DEV-MAT-001`, `DEV-IMA-001`, `DEV-ARQ-001`) com seletor integrado do acervo público.
  - Triagem de status (`ABERTO`, `EM_ANALISE`, `RESOLVIDO`) protegida para os perfis `ADMIN` e `TECNICO`.
- **Tombamento e Proteção (`ProtecaoPage.tsx`):**
  - Consulta de processos vinculados por Bem Cultural e formulário completo para registro de novos atos/processos (`POST /api/v1/protecoes`), com homologação automática do tombamento quando a fase é `HOMOLOGADO`.
- **Planos de Salvaguarda (`SalvaguardaPage.tsx`):**
  - Seletor inteligente com destaque para bens de natureza `IMATERIAL`, formulário de cadastro de planos (`POST /api/v1/salvaguardas`) e validação em tempo real da **Regra de Negócio RN02** (*exclusividade de planos de salvaguarda para bens imateriais*).
- **Documentação Detalhada de Homologação:** Consulte [`09-manual-homologacao-modulos-e-rbac.md`](./09-manual-homologacao-modulos-e-rbac.md).

---

## 6️⃣ Etapa 6: Portal Público Cidadão Imersivo (Arts & Culture / Europeana / Visita Virtual 360º)

- **Layout Mestre Institucional e Editorial (`PublicLayout.tsx`, `Header.tsx`, `Footer.tsx`):**
  - Cabeçalho translúcido sobre a *Hero Section* na página inicial (`/`), barra oficial do Governo do Maranhão (`SECMA · IPHAN`), navegação responsiva e rodapé institucional em 4 colunas.
- **Hero Section Cinematográfica (`HeroSection.tsx`):**
  - Painel em tela cheia (`min-h-[82vh]`) com arte geométrica de azulejaria colonial, título *"Descubra o Patrimônio Vivo do Maranhão"*, indicadores em tempo real, *chips* de descoberta rápida e busca semântica centralizada com telemetria (`console.log('[SIP-MA Busca Cultural]:', valor)`).
- **Coleções em Destaque e Exposições Virtuais (`Destaques.tsx` & `culturalMedia.ts`):**
  - Consumo dinâmico de `GET /api/v1/bens-culturais/publicos` renderizado em CSS Grid responsivo + 3 Exposições Virtuais curadas (*Caminhos e Sotaques do Bumba-meu-boi*, *A Herança Colonial Atlântica de Alcântara*, *Mestres da Parelha e Rodas de Tambor de Crioula*).
- **Navegação pelas 4 Naturezas (`CategoriaNav.tsx`):**
  - 4 blocos quadrados interativos (*Material Edificado*, *Patrimônio Imaterial*, *Sítios Arqueológicos*, *Acervos & Visão Integral*) sincronizados com a URL (`/?natureza=...`) via `useSearchParams`.
- **Mapa Cultural Interativo com Tema Positron e Hover Cards (`MapaPublico.tsx`, `MapContainer.tsx`, `LeafletClusters.tsx`):**
  - Camada base limpa **CartoDB Positron (`cultural`)** por padrão, roteiros históricos sugeridos e *Hover Cards* estilizados (`<Tooltip>`) ao passar o mouse sobre os pinos.
- **CTA da Ouvidoria Cidadã e Visita Virtual 360º (`OuvidoriaCta.tsx`, `VisitaVirtual360.tsx`, `FichaPublicaPage.tsx`):**
  - Faixa de engajamento cidadão acima do rodapé e transformação da Ficha Pública (`/bens/:id`) em uma Exposição Digital com **Visualizador Panorâmico 360º interativo**, *hotspots* clicáveis, sintetizador de **Paisagem Sonora Cultural (Web Audio API)** e galeria **Masonry**.
- **Documentação Detalhada do Portal Público:** Consulte [`10-portal-publico-cidadao-imersivo.md`](./10-portal-publico-cidadao-imersivo.md).

---

## 7️⃣ Etapa 7: Governança RBAC Avançada dos Módulos Administrativos e Padronização de Ícones Personalizados (Pós-Portal do Cidadão)

Após a entrega do Portal Público Cidadão Imersivo (Etapa 6), todos os módulos operacionais administrativos foram aprofundados com segregação rigorosa por perfil (**`ADMIN`**, **`TECNICO`**, **`JURIDICO`**, **`CONSULTOR`**, **`LEITOR`**), auditoria *append-only* e padronização visual exclusiva em [`SipmaIcons.tsx`](../../src/components/icons/SipmaIcons.tsx):

- **Identidade Visual & Ícones Personalizados (`SipmaIcons.tsx`):**
  - Varredura integral de todo o frontend eliminando ícones genéricos e aplicando exclusivamente os **Ícones de Navegação e Sistema**, **Logo Principal e Logos do Footer** (`SipmaLogoMark`, `LogoGovernoMaranhao`, `LogoSecma`, `LogoIphan`, `LogoUnescoPatrimonio`) e **Ícones Únicos do Projeto**.
- **Acervo Cultural & Wizard de 10 Etapas (`/admin/bens`, `BemCulturalService.java`):**
  - Resgate de rascunhos órfãos (`EM_PREENCHIMENTO`, `POST /sincronizar-etapa`, `PATCH /assumir-rascunho`) com quebra auditada da segregação de funções pelo `ADMIN`, varredura cruzada de dependências (`GET /{id}/dependencias-exclusao`) e **Soft Delete** (`EXCLUIDO_ADMINISTRATIVAMENTE`).
- **Vistorias Técnicas (`/admin/vistorias`, `VistoriaService.java`):**
  - Agendamento/delegação e laudos de emergência (`ADMIN`), revisão/QA de patologias (`TECNICO`/`ADMIN`), bloqueio pós-sincronização e descarte apenas local para `CONSULTOR`, e bloqueio da rota para `JURIDICO`/`LEITOR`.
- **Tombamento e Proteção (`/admin/protecao`, `ProtecaoService.java`):**
  - Instrução de fases (`EM_ESTUDO` → `EM_INSTRUCAO` → `PROVISORIO`) pelo `TECNICO` com bloqueio de homologação/remoção de atos homologados; homologação final (`HOMOLOGADO` -> `bem.tombar()`) e **Destombamento / Soft Delete (`REVOGADO`)** exclusivos do `ADMIN`; modo consultivo para `JURIDICO`/`CONSULTOR`/`LEITOR`.
- **Planos de Salvaguarda (`/admin/salvaguarda`, `SalvaguardaService.java`):**
  - Trava rigorosa da **Regra RN02** (apenas bens `IMATERIAL`), acesso restrito a `ADMIN` e `TECNICO`; solicitação de remoção pelo `TECNICO` (`POST /{id}/solicitar-remocao`) e **Soft Delete** exclusivo do `ADMIN`.
- **Processos Judiciais (`/admin/processos`, `ProcessoJudicialService.java`):**
  - Operação completa pelo `JURIDICO` com validação obrigatória da **máscara CNJ**, anexação de petições com **Hash SHA-256**, controle da flag **"Segredo de Justiça"** e remoção restrita a rascunhos sem movimentações; auditoria transversal de sigilo e **Soft Delete** exclusivos do `ADMIN`; visualização condicional para `TECNICO`, `CONSULTOR` e `LEITOR` (ocultação absoluta de processos sigilosos).
- **Cofre Digital de Documentos & Mídias (`/admin/documentos`, `DocumentoService.java`):**
  - **Quarentena ClamAV** com inspeção e sobreposição de falso-positivo exclusiva do `ADMIN` (`GET /quarentena-clamav`, `PATCH /{id}/sobrepor-clamav`) e **Soft Delete** preservando o Hash **SHA-256**; controle de **Segredo de Justiça** pelo `JURIDICO`; remoção condicional a bens não homologados pelo `TECNICO`; upload restrito a `vistoriaId` e edição/remoção bloqueadas pós-envio para `CONSULTOR`; leitura passiva (sem sigilosos) para `LEITOR`.
- **Sala de Situação — Risco e Conservação (`/admin/risco`, `RiscoService.java`, `RiscoController.java`):**
  - Agregador contínuo de patologias (Vistorias PWA), denúncias da Ouvidoria Cidadã e alertas manuais de crise (`POST /api/v1/risco/alerta-manual`, exclusivo `ADMIN`); intervenção executiva e arquivamento de falsos alertas (`ADMIN`); triagem e resolução com justificativa pericial mantendo histórico (`TECNICO`); leitura direcionada (`JURIDICO`), espelhamento indireto via PWA (`CONSULTOR`) e auditoria TCE de morosidade (`LEITOR`).
- **Georreferenciamento GIS (`/admin/georreferenciamento`, `GisService.java`, `GisController.java`, `GeoJsonLayer.tsx`):**
  - Mapa técnico sobre satélite **Esri World Imagery** em **SIRGAS 2000 (`EPSG:4326`)** com precisão **`geom_exata`** sem mascaramento arqueológico para todos os 5 perfis; desenho de Poligonal/Linha/Ponto e **arrasto interativo de vértices** para `TECNICO` e `ADMIN`; validação final de camada (`PATCH /validar`) e **Exportação GeoJSON** (`GET /exportar-geojson`) exclusivas do `ADMIN`; prova visual CNJ (`JURIDICO`), registro de ponto GPS de vistoria (`POST /ponto-vistoria`, `CONSULTOR`) e auditoria espacial somente leitura (`LEITOR`).
- **Relatórios & Business Intelligence (`/admin/relatorios`, `RelatorioService.java`, `RelatorioController.java`):**
  - Gestão de templates oficiais e exportação governamental massiva **CSV TCE** e **CSV Transparência sanitizado** exclusivos do `ADMIN`; consultas dinâmicas TCE + PDF/CSV (`LEITOR`, sem alterar templates oficiais); listas de trabalho departamentais CSV/Excel (`TECNICO`, bloqueado em auditoria de acessos); inteligência CNJ com acesso exclusivo a movimentações em **Segredo de Justiça** (`JURIDICO`); e visão "túnel" de produção individual de laudos para faturamento (`CONSULTOR`).
- **Gestão de Usuários (`/admin/usuarios`, `UsuarioService.java`, `AdministracaoController.java`, `JwtAuthenticationFilter.java`):**
  - Exclusivo `ADMIN`: onboarding com CPF/Matrícula/Telefone e delegação de Role (inclusive múltiplos `ADMIN`s), e-mail de login imutável na edição para auditoria, **Forçar Redefinição de Senha** (sem visualização/digitação de senha pelo `ADMIN`), **Reset de 2FA** e **Inativação / Soft Delete** com bloqueio imediato de tokens JWT no filtro do Spring Security.
- **Configurações Globais (`/admin/configuracoes`, `ConfiguracaoService.java`, `ConfiguracaoController.java`, `PublicLayout.tsx`):**
  - Exclusivo `ADMIN`: parametrização validada de **Sessão/JWT/2FA (OWASP)**, **Limite de Upload / Timeout ClamAV**, **Tag de Ambiente**, **E-mail da Ouvidoria** e **Modo de Manutenção** (bloqueia login de não-`ADMIN` e exibe *"Sistema em Atualização"* no Portal Público), auditando valor anterior, novo valor e IP a cada salvamento.
- **Trilha de Auditoria Forense (`/admin/auditoria`, `Auditoria.java`, `AuditoriaService.java`, `AuditoriaController.java`):**
  - Caixa-preta estritamente **Append-Only** (`@PreUpdate`/`@PreRemove` bloqueados e API somente `GET`), timestamps ao milissegundo, ator JWT, IP, método HTTP/endpoint, inspetor de **Snapshot JSON Antes × Depois**, agrupamento por **Correlation ID** e atalhos forenses (`DELETE` sabotagem, `GET` vazamento de sigilo, histórico `geom_exata` GIS) com emissão de prova em CSV e PDF.
- **Documentação Detalhada de Governança Pós-Portal:** Consulte [`11-governanca-acervo-vistorias-rbac-e-360.md`](./11-governanca-acervo-vistorias-rbac-e-360.md).



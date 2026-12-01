# 11 — Governança Completa RBAC dos Módulos Administrativos, Identidade Visual Exclusiva e Visita Virtual 360º (SIP-MA)

> **Sistema:** SIP-MA — Sistema Integrado de Patrimônio Cultural do Maranhão (SECMA)  
> **Escopo:** Documentação técnica consolidada de todas as entregas pós-Portal Público Cidadão: Identidade Visual Exclusiva (`SipmaIcons.tsx`), Visita Virtual 360º WebGL e a Matriz RBAC completa dos **12 módulos operacionais e de governança** (Acervo, Vistorias, Proteção, Salvaguarda, Processos Judiciais, Documentos/ClamAV, Risco, Georreferenciamento GIS, Relatórios BI, Usuários, Configurações Globais e Trilha de Auditoria Forense *Append-Only*).

### Índice Consolidado
1. [Identidade Visual Exclusiva e Ícones Personalizados (`SipmaIcons.tsx`)](#1-identidade-visual-exclusiva-e-sistema-de-ícones-vetoriais-sipmaiconstsx)
2. [Validação Multimídia Resiliente e Visita Virtual 360º (WebGL)](#2-validação-multimídia-resiliente-e-visita-virtual-360º-webgl)
3. [Acervo Cultural (`/admin/bens`): Wizard 10 Etapas, Resgate e Soft Delete](#3-governança-do-acervo-cultural-edição-resgate-de-rascunhos-e-soft-delete)
4. [Vistorias Técnicas (`/admin/vistorias`): Coordenação PWA e RBAC](#4-módulo-de-vistorias-técnicas-adminvistorias-coordenação-central-e-matriz-rbac)
5. [Tombamento e Proteção (`/admin/protecao`): Homologação e Destombamento](#5-módulo-de-tombamento-e-proteção-adminprotecao--criticidade-legal-e-matriz-rbac)
6. [Planos de Salvaguarda (`/admin/salvaguarda`): Regra RN02 e RBAC](#6-módulo-de-planos-de-salvaguarda-adminsalvaguarda--regra-rn02-e-matriz-rbac)
7. [Processos Judiciais (`/admin/processos`): CNJ, SHA-256 e Segredo de Justiça](#7-módulo-de-processos-judiciais-adminprocessos--sigilo-legal-padrão-cnj-sha-256-e-matriz-rbac)
8. [Cofre Digital de Documentos & Mídias (`/admin/documentos`): SHA-256 + ClamAV](#8-módulo-de-documentos--mídias-admindocumentos--cofre-digital-sha-256--clamav-e-matriz-rbac)
9. [Sala de Situação — Risco e Conservação (`/admin/risco`)](#9-módulo-de-risco-e-conservação-adminrisco--sala-de-situação-e-matriz-rbac)
10. [Georreferenciamento GIS (`/admin/georreferenciamento`): `geom_exata` e SIRGAS 2000](#10-módulo-de-georreferenciamento-gis-admingeorreferenciamento--geom_exata-sirgas-2000-e-matriz-rbac)
11. [Relatórios & Business Intelligence (`/admin/relatorios`)](#11-módulo-de-relatórios--business-intelligence-adminrelatorios--matriz-rbac)
12. [Gestão de Usuários (`/admin/usuarios`): Exclusivo `ADMIN` (OWASP)](#12-módulo-de-gestão-de-usuários-adminusuarios--exclusivo-admin-owasp--soft-delete)
13. [Configurações Globais (`/admin/configuracoes`): Exclusivo `ADMIN`](#13-módulo-de-configurações-globais-adminconfiguracoes--exclusivo-admin)
14. [Trilha de Auditoria Forense (`/admin/auditoria`): Caixa-Preta *Append-Only*](#14-módulo-de-trilha-de-auditoria-forense-adminauditoria--caixa-preta-append-only)

---

## 1. Identidade Visual Exclusiva e Sistema de Ícones Vetoriais (`SipmaIcons.tsx`)

Foi projetado um conjunto exclusivo de ícones vetoriais SVG sob medida para a identidade cultural maranhense em [`SipmaIcons.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx):

- **Logos Institucionais:**
  - [`LogoSipmaPrincipal`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx): Brasão arquitetônico com casarão colonial, arco de azulejaria e pináculo patrimonial.
  - [`LogoSecmaFooter`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) e [`LogoIphanParceria`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx): Selos institucionais aplicados no rodapé e nos cabeçalhos do Portal Público e do Painel Administrativo.
- **Ícones Culturais Únicos do Maranhão:**
  - [`IconAzulejoColonial`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) (*Patrimônio Material Edificado*);
  - [`IconTamborCrioula`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) (*Patrimônio Imaterial*);
  - [`IconUrnaSambaqui`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) (*Sítios Arqueológicos*);
  - [`IconEscudoSentinela`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) (*Ouvidoria Cidadã / Ajude a Proteger*).
- **Ícones Executivos do Painel Administrativo:**
  - [`IconAdminDashboard`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminAcervo`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminWizard`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminProtecao`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminSalvaguarda`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminVistorias`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminRisco`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminSig`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminDocumentos`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminJuridico`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminRelatorios`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminAuditoria`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx), [`IconAdminUsuarios`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx) e [`IconAdminConfig`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx).
- **Isolamento de Sessão entre Painel Privado e Portal Público:**
  - Todos os atalhos que apontam do Painel Administrativo para rotas públicas ([`AdminLayout.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/layout/AdminLayout.tsx), [`DashboardPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/DashboardPage.tsx), [`BensPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/BensPage.tsx) e [`GeorreferenciamentoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/GeorreferenciamentoPage.tsx)) utilizam `target="_blank" rel="noopener noreferrer"`, abrindo o Portal Público em nova aba sem interromper o trabalho administrativo.

---

## 2. Validação Multimídia Resiliente e Visita Virtual 360º (WebGL)

### 2.1. Ativos de Mídia Estáticos (`public/mock-media/`)
- `frontend/public/mock-media/casarao.jpg`: Fotografia de alta resolução de fachada colonial.
- `frontend/public/mock-media/toque-tambor.mp3`: Faixa de áudio cultural para bens imateriais.
- `frontend/public/mock-media/bumba-boi-loop.mp4`: Vídeo curto em loop para manifestações culturais.
- `frontend/public/mock-media/teste-360.jpg`: Imagem panorâmica equirretangular real em proporção **2:1 (`4096x2048`)** do Centro Histórico / Largo Colonial.

### 2.2. Tratamento de Erros de Imagem, Exclusividade de Áudio e Limite de Upload
- **Fallback Elegante de Imagens (`onError`):** Em [`FichaPublicaPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/public/FichaPublicaPage.tsx), [`AcervoPublicoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/public/AcervoPublicoPage.tsx) e [`CategoriaPublicaPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/public/CategoriaPublicaPage.tsx), qualquer falha de carregamento substitui a imagem quebrada por um placeholder institucional com `LogoSipmaPrincipal`.
- **Coordenação Global de Áudio:** O evento customizado `sipma:audio-play` garante que apenas uma faixa de áudio toque por vez, pausando automaticamente qualquer outro player ativo na página.
- **Validação de Upload no Cliente (`MAX_UPLOAD_SIZE_BYTES = 50MB`):** Em [`FileUploadZone.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/forms/FileUploadZone.tsx) e [`multimediaValidation.ts`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/utils/multimediaValidation.ts), arquivos acima de `50 MB` ou com MIME type não permitido são bloqueados instantaneamente no cliente antes do envio HTTP.

### 2.3. Visualizador WebGL 360º (`VisitaVirtual360.tsx`)
- Implementado em [`VisitaVirtual360.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/public/VisitaVirtual360.tsx) utilizando `@photo-sphere-viewer/core` e `react-photo-sphere-viewer`:
  - **Arrasto e Panorâmica Suave:** `mousewheelCtrlKey: false`, `touchmoveTwoFingers: false` e `minFov: 30` / `maxFov: 90` (evita pixelização extrema no zoom).
  - **Isolamento de Estado (`Fullscreen`):** Suporte nativo a tela cheia via navbar WebGL (`zoom`, `move`, `caption`, `fullscreen`) sem perda de estado na ficha pública.
  - **Fallback de Textura WebGL:** Verifica a integridade da textura equirretangular antes de inicializar o canvas 3D e exibe aviso amigável caso o arquivo falhe.

---

## 3. Governança do Acervo Cultural: Edição, Resgate de Rascunhos e Soft Delete

### 3.1. Fluxo de Edição e Resgate de Cadastros (`EM_PREENCHIMENTO`)

```mermaid
flowchart LR
    T["Técnico (Perito) inicia Wizard 10 Etapas"] --> IDB["Auto-save local a cada 300ms (IndexedDB)"]
    T --> SYNC["Clique em 'Avançar' sincroniza EM_PREENCHIMENTO (Etapa 7/10) no Spring Boot"]
    SYNC --> LIC["Técnico entra em Licença Médica"]
    LIC --> ADM["ADMIN filtra status EM_PREENCHIMENTO em /admin/bens"]
    ADM --> RESG["ADMIN abre Wizard na Etapa 8, assume rascunho e preenche Etapas 8, 9 e 10"]
    RESG --> PUB["ADMIN contorna Segregação de Funções e publica (Status = PUBLICADO)"]
```

- **Backend:**
  - [`StatusBemCultural.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/models/enums/StatusBemCultural.java): Adicionados os estados `EM_PREENCHIMENTO`, `EXCLUIDO_ADMINISTRATIVAMENTE` e `INATIVO`.
  - [`BemCulturalService.sincronizarEtapaWizard`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java#L118-L176): Persiste o progresso parcial do Wizard (`status = EM_PREENCHIMENTO` e `dadosEspecificos.etapaAtualWizard`) a cada avanço de etapa (`POST /api/v1/bens-culturais/sincronizar-etapa`).
  - [`BemCulturalService.assumirRascunho`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java#L194-L234) e [`BemCulturalService.publicar`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java#L237-L295): Aplicam a regra de Segregação de Funções para o `TECNICO` comum, mas reconhecem a autoridade superior do `ADMIN` para assumir rascunhos órfãos e forçar a publicação com registro na auditoria.

### 3.2. O Processo de Exclusão Lógica (`Soft Delete`) em 3 Passos
1. **Passo 1 — Varredura Cruzada de Dependências Restritivas (`GET /api/v1/bens-culturais/{id}/dependencias-exclusao`):**
   - [`BemCulturalService.verificarDependenciasExclusao`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java#L310-L361) consulta:
     1. `ProcessoBemRepository` (*Processos Judiciais Ativos no Módulo CNJ*);
     2. `ProtecaoRepository` (*Atos de Tombamento Homologados no Livro do Tombo*);
     3. `DocumentoRepository` (*Documentos Probatórios com Hash SHA-256*).
   - Se houver qualquer vínculo ativo, a exclusão é **bloqueada** com a mensagem institucional: *"Não é possível excluir um bem cultural que possui processos judiciais ou tombamentos ativos vinculados."*
2. **Passo 2 — Exclusão Lógica (`Soft Delete`):**
   - [`BemCulturalService.excluirSoftDelete`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/BemCulturalService.java#L364-L429) nunca executa `DELETE` físico; altera o status para `EXCLUIDO_ADMINISTRATIVAMENTE`, ocultando o bem imediatamente do Portal Público e das listagens operacionais.
3. **Passo 3 — Trilha de Auditoria Imutável (`Append-Only`):**
   - Exige justificativa obrigatória (ex.: *"Exclusão por duplicidade com o cadastro ID 1044"*) e grava na trilha de auditoria o e-mail do `ADMIN`, endereço IP, data/hora exata (`Instant.now()`) e o ID do bem inativado.

---

## 4. Módulo de Vistorias Técnicas (`/admin/vistorias`): Coordenação Central e Matriz RBAC

### 4.1. Matriz RBAC Completa no Módulo de Vistorias

| Perfil | Acesso a `/admin/vistorias` | Permissão de CRIAR | Permissão de EDITAR | Permissão de REMOVER |
| :--- | :--- | :--- | :--- | :--- |
| **`CONSULTOR`** | **Permitido** | Cria laudos de vistoria e preenche a Matriz de Patologias em campo (online ou via PWA Offline no `IndexedDB`). | **Restrito:** Edita apenas rascunhos e laudos na fila local do seu aparelho (`IndexedDB`). Após sincronizar e consolidar no servidor central, perde o direito de alterar (`🔒 Consolidado no Servidor`) para evitar fraudes em perícias. | **Bloqueado no Servidor / Local no Aparelho:** Não pode excluir laudos registrados no banco da SECMA; pode apenas descartar rascunhos locais no seu dispositivo (`🗑️ Descartar Local`). |
| **`TECNICO`** | **Permitido** | Cria agendamentos de vistorias e realiza seus próprios laudos de inspeção. | **Amplo:** Edita seus próprios laudos e possui hierarquia para revisar, complementar ou corrigir laudos enviados por Consultores terceirizados. | **Permitido com Restrições:** Remove laudos não homologados criados por erro ou duplicidade, gerando registro imutável (`EXCLUSAO_LAUDO_VISTORIA_TECNICO`) que o responsabiliza na Trilha de Auditoria. |
| **`ADMIN`** | **Permitido** | **Irrestrito:** Cria Ordens de Serviço, delega vistorias para qualquer Técnico/Consultor e emite Laudos de Emergência da Ouvidoria. | **Irrestrito (QA):** Intervém em qualquer vistoria, altera status de sincronização PWA (`Em Revisão` → `Aprovado/Consolidado`) e modifica a Matriz de Patologias de qualquer usuário. | **Irrestrito (Soft Delete):** Executa a Exclusão Lógica (`StatusVistoria.CANCELADA` + `excluidoLogicamente = true`) de vistorias duplicadas, erradas ou maliciosas, selando ato, IP e justificativa na Trilha de Auditoria (`SOFT_DELETE_LAUDO_VISTORIA_ADMIN`). |
| **`JURIDICO` / `LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Bloqueado** (Visualização indireta e consultiva apenas via Dashboard, Acervo e Matrizes de Risco). |

### 4.2. Validações e Funcionalidades Operacionais em [`VistoriasPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/VistoriasPage.tsx) e [`VistoriaService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/VistoriaService.java)
- **Bloqueio de Laudo em Branco:** Impede submissão sem `resumo` e `recomendacao` válidos tanto no cliente quanto no servidor.
- **Visualizador Completo do Laudo Técnico (`painel-visualizar-laudo`):** Exibe parecer oficial formatado, metadados de risco/conservação, tabela da Matriz de Patologias, anexos e botão de impressão.
- **Filtro Sincronizado de Nível de Risco Preliminar:** Filtra instantaneamente a listagem de Vistorias Agendadas/Realizadas por `TODOS`, `BAIXO`, `MEDIO`, `ALTO` e `CRITICO`, além do filtro por status de sincronização PWA (`PLANEJADA`, `EM_ANALISE`, `REALIZADA`).

---

## 5. Módulo de Tombamento e Proteção (`/admin/protecao`) — Criticidade Legal e Matriz RBAC

Implementado em [`ProtecaoService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/ProtecaoService.java), [`ProtecaoController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/ProtecaoController.java), [`SecurityConfig.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/security/SecurityConfig.java) e [`ProtecaoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/ProtecaoPage.tsx):

| Perfil RBAC | Criar (`POST /api/v1/protecoes`) | Editar (`PUT /api/v1/protecoes/{id}`) | Remover / Destombar (`DELETE /api/v1/protecoes/{id}`) |
| :--- | :--- | :--- | :--- |
| **`TECNICO`** (Perito IPHAN/SECMA) | **Permitido:** Inicia processos definindo esfera (`ESTADUAL`, `FEDERAL`, etc.) e tipo (`TOMBAMENTO`, `REGISTRO`, `VALORACAO`) nas fases `EM_ESTUDO`, `EM_INSTRUCAO` ou `PROVISORIO`. | **Permitido (Instrução):** Anexa pareceres técnicos e avança fases (`EM_ESTUDO` → `EM_INSTRUCAO` → `PROVISORIO`). Bloqueado de alterar diretamente para `HOMOLOGADO` ou editar atos já `HOMOLOGADOS`. | **Restrito:** Remove apenas por erro de digitação inicial (`EM_ESTUDO`) ou cancela por indeferimento técnico (`INDEFERIDO`), gravando na Trilha de Auditoria. Bloqueado de remover processos `HOMOLOGADOS`. |
| **`ADMIN`** (Administrador Geral SECMA) | **Irrestrito:** Inicia processos em nome da instituição ou supre a ausência de um Técnico (inclusive já homologando se necessário). | **Irrestrito / Validador:** Edita qualquer campo e é o responsável por alterar a fase final para `HOMOLOGADO`, inserindo `livroTombo`, `numeroInscricao` e `atoNormativo`, disparando a rotina automática que atualiza o Bem Cultural para `TOMBADO`. | **Irrestrito (Destombamento / Soft Delete):** Única autoridade capaz de remover processos avançados ou executar o **Destombamento** de atos `HOMOLOGADOS` (`REVOGADO`, `vigente = false`), exigindo justificativa obrigatória cravada na Trilha de Auditoria com IP e e-mail do Administrador. |
| **`JURIDICO`, `CONSULTOR`, `LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** (Acesso estritamente consultivo aos autos, Livros do Tombo e atos normativos). |

---

## 6. Módulo de Planos de Salvaguarda (`/admin/salvaguarda`) — Regra RN02 e Matriz RBAC

Focado exclusivamente na proteção do **Patrimônio Imaterial** (ex.: Tambor de Crioula, Bumba-meu-boi), garantindo a continuidade de saberes, celebrações e formas de expressão através de ações concretas (oficinas, fomento, inventários).

Implementado em [`SalvaguardaService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/SalvaguardaService.java), [`SalvaguardaController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/SalvaguardaController.java), [`SalvaguardaDTO.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/SalvaguardaDTO.java), [`AppRoutes.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/routes/AppRoutes.tsx) e [`SalvaguardaPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/SalvaguardaPage.tsx) (com ícones personalizados de [`SipmaIcons.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx)):

### 6.1. Regra de Negócio RN02 (Trava de Natureza Patrimonial)
- Tanto na criação (`POST /api/v1/salvaguardas`) quanto na edição (`PUT /api/v1/salvaguardas/{id}`), o [`SalvaguardaService`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/SalvaguardaService.java#L49-L53) bloqueia qualquer tentativa de vincular um Plano de Salvaguarda a bens de natureza `MATERIAL_EDIFICADO` ou `ARQUEOLOGICO`, lançando `BusinessRuleException` (*"Regra RN02 violada: Planos de Salvaguarda aplicam-se exclusivamente a bens de natureza IMATERIAL."*).

### 6.2. Matriz RBAC Completa no Módulo de Salvaguarda

| Perfil RBAC | Acesso a `/admin/salvaguarda` | Criar (`POST /api/v1/salvaguardas`) | Editar (`PUT /api/v1/salvaguardas/{id}`) | Remover (`POST /{id}/solicitar-remocao` / `DELETE /{id}`) |
| :--- | :--- | :--- | :--- | :--- |
| **`TECNICO`** (Perito IPHAN/SECMA) | **Permitido** | **Permitido:** Cadastra novos Planos de Salvaguarda vinculados a bens `IMATERIAL`, definindo Plano de Ação, Metas (`objetivo`), período de vigência e iniciando com Status `PLANEJADO` ou `ATIVO`. | **Permitido:** Atualiza metas alcançadas e altera o ciclo de vida do plano mudando o Status para `ATIVO`, `CONCLUIDO` ou `CANCELADO` conforme o andamento junto às comunidades tradicionais. | **Restrito:** Não realiza exclusão física ou administrativa direta. Se um plano for inviabilizado, altera o Status para `CANCELADO`. Em caso de erro grosseiro de cadastro, solicita a remoção lógica ao `ADMIN` (`POST /api/v1/salvaguardas/{id}/solicitar-remocao`), gerando registro `SOLICITACAO_REMOCAO_PLANO_SALVAGUARDA_TECNICO`. |
| **`ADMIN`** (Administrador Geral SECMA) | **Permitido** | **Irrestrito:** Cadastra planos de salvaguarda diretamente, atribuindo diretrizes estratégicas, orçamento e prazos de execução em qualquer status inicial. | **Irrestrito:** Audita, corrige ou atualiza qualquer plano criado pelos Técnicos, valida a conclusão de metas e ajusta prazos de vigência expirados. | **Irrestrito (Soft Delete):** Única autoridade com permissão para executar a **Exclusão Lógica** (`DELETE /api/v1/salvaguardas/{id}`) de planos cadastrados indevidamente ou em duplicidade (`StatusSalvaguarda.CANCELADO` + `excluidoLogicamente = true`), exigindo justificativa obrigatória registrada na Trilha de Auditoria (`SOFT_DELETE_PLANO_SALVAGUARDA_ADMIN`) com IP e e-mail do Administrador. |
| **`JURIDICO`, `CONSULTOR`, `LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Bloqueado** |

---

## 7. Módulo de Processos Judiciais (`/admin/processos`) — Sigilo Legal, Padrão CNJ, SHA-256 e Matriz RBAC

Ambiente de operação da Procuradoria-Geral do Estado (PGE) e do departamento jurídico da SECMA para condução de litígios, ações civis públicas, embargos de obras e disputas de propriedade, utilizando exclusivamente os ícones personalizados de [`SipmaIcons.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/icons/SipmaIcons.tsx).

Implementado em [`ProcessoJudicialService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/ProcessoJudicialService.java), [`ProcessoJudicialController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/ProcessoJudicialController.java), [`ProcessoJudicialDTO.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/ProcessoJudicialDTO.java), [`MovimentacaoJudicialDTO.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/MovimentacaoJudicialDTO.java), [`SecurityConfig.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/SecurityConfig.java) e [`ModuloJuridicoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/ModuloJuridicoPage.tsx):

| Perfil RBAC | Criar (`POST /api/v1/processos-judiciais`) | Editar (`PUT /{id}`, `PATCH /{id}/segredo-justica`, `POST /{id}/movimentacoes`) | Remover (`DELETE /{id}`, `POST /{id}/solicitar-exclusao`) | Visualização e Sigilo |
| :--- | :--- | :--- | :--- | :--- |
| **`JURIDICO`** (Procurador Jurídico PGE/SECMA — Dono Operacional) | **Permitido:** Registra novas ações judiciais, embargos ou liminares com validação obrigatória da máscara do padrão CNJ (`NNNNNNN-DD.AAAA.J.TR.OOOO`). | **Irrestrito no Processo:** Atualiza a linha do tempo com movimentações do tribunal, anexa petições e documentos probatórios com hash `SHA-256` e detém o poder de ativar/desativar a flag **"Segredo de Justiça"**, ocultando imediatamente o processo dos perfis consultivos. | **Restrito / Rascunho:** Remove apenas cadastros iniciados por engano na fase `INICIAL` que ainda não receberam movimentações ou documentos probatórios. Para processos consolidados, solicita a intervenção do `ADMIN` (`POST /{id}/solicitar-exclusao`). | Visualiza 100% dos processos públicos e em Segredo de Justiça. |
| **`ADMIN`** (Administrador Geral SECMA — Auditor de Conformidade) | **Permitido:** Possui permissão técnica para registrar processos com validação de máscara CNJ. | **Auditor / Validador:** Edita processos em andamento e realiza a **auditoria transversal de sigilo**, verificando se o Procurador configurou corretamente as permissões e assegurando ausência de vazamento de dados confidenciais. | **Irrestrito (Soft Delete):** Única autoridade capaz de executar a **Exclusão Lógica** (`DELETE /api/v1/processos-judiciais/{id}`, `classificacao = "EXCLUIDO_ADMIN"`) de qualquer processo judicial, exigindo justificativa obrigatória cravada na Trilha de Auditoria (`SOFT_DELETE_PROCESSO_JUDICIAL_ADMIN`). | Visualiza 100% dos processos públicos e em Segredo de Justiça com painel de auditoria de conformidade. |
| **`TECNICO`, `CONSULTOR`, `LEITOR`** | **Completamente Bloqueado** | **Completamente Bloqueado** | **Completamente Bloqueado** | **Visualização Condicional:** Visualizam apenas processos públicos/internos (ex.: saber que um casarão está embargado e não pode sofrer intervenção). Se o `JURIDICO` marcar o processo como **"Segredo de Justiça"**, o processo desaparece completamente das listagens e pesquisas destes três perfis. |

---

## 8. Módulo de Documentos & Mídias (`/admin/documentos`) — Cofre Digital (SHA-256 + ClamAV) e Matriz RBAC

Implementado em [`DocumentoService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/DocumentoService.java), [`DocumentoController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/DocumentoController.java), [`DocumentoDTOs.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/DocumentoDTOs.java), [`SecurityConfig.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/SecurityConfig.java), [`FileUploadZone.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/forms/FileUploadZone.tsx) e [`DocumentosPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/DocumentosPage.tsx):

| Perfil RBAC | Upload (`POST /api/v1/documentos/upload`) | Edição & Quarentena (`PUT /{id}`, `PATCH /{id}/sobrepor-clamav`) | Remoção (`DELETE /{id}`, `POST /{id}/solicitar-remocao`) | Visibilidade e Download |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN`** | **Irrestrito:** Qualquer formato (PDF, JPG, MP4, MP3, DWG), contornando limite padrão de tamanho. | **Exclusivo:** Edita metadados de qualquer arquivo e acessa logs de **Quarentena ClamAV** para sobrepor falsos-positivos e forçar validação. | **Irrestrito (Soft Delete):** Única autoridade para inativar arquivo com SHA-256 atrelado a processo/bem homologado, preservando o Hash no banco com justificativa e IP na Auditoria. | Total (inclusive Quarentena ClamAV e Segredo de Justiça). |
| **`JURIDICO`** | **Permitido:** Liminares, despachos, embargos e notificações com geração automática de Hash SHA-256 (CNJ). | **Metadados e Sigilo:** Altera classificação para **"Segredo de Justiça"** (`SIGILOSA`) ou **"Acesso Restrito"** (`RESTRITA`), ocultando imediatamente de Técnico, Consultor e Leitor. | **Fortemente Restrito:** Bloqueado em processos judiciais ativos; remove apenas anexos em fase de rascunho de petição. | Total (exceto quarentena ClamAV). |
| **`TECNICO`** | **Permitido:** Plantas arquitetônicas, fotos históricas, portarias IPHAN e inventários sonoros. | **Permitido:** Edita metadados (autoria externa, descrição técnica) de documentos não sigilosos. | **Condicional:** Remove apenas se o Bem Cultural ainda não estiver `HOMOLOGADO`/`TOMBADO`; se homologado, solicita remoção ao `ADMIN`. | Públicos e internos (sigilosos ocultos). |
| **`CONSULTOR`** | **Restrito ao Contexto:** Apenas mídias fotográficas vinculadas a uma `Vistoria` em campo. | **Bloqueado** após sincronização no servidor central. | **Bloqueado** (previne ocultação de evidências periciais). | Públicos e internos (sigilosos ocultos). |
| **`LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Passivo:** Visualiza e baixa apenas arquivos públicos/internos; bloqueado de acessar/baixar arquivos em **Segredo de Justiça**. |

---

## 9. Módulo de Risco e Conservação (`/admin/risco`) — Sala de Situação e Matriz RBAC

Agregador contínuo de matrizes de patologias (Vistorias PWA), denúncias com protocolo da Ouvidoria Cidadã e alertas executivos de crise, implementado em [`RiscoService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/RiscoService.java), [`RiscoController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/RiscoController.java), [`RiscoDTOs.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/RiscoDTOs.java), [`SecurityConfig.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/SecurityConfig.java) e [`RiscoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/RiscoPage.tsx):

| Perfil RBAC | Criar (`POST /api/v1/risco/alerta-manual`) | Editar / Triar (`PATCH /api/v1/risco/**`) | Remover / Arquivar (`DELETE /api/v1/risco/**`) | Ação Estratégica no Painel |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN`** | **Permitido (Alerta Manual):** Insere alertas manuais de risco extremo (ex.: ofício da Defesa Civil) forçando o imóvel ao topo das prioridades. | **Intervenção Executiva:** Sobrepõe e eleva/altera o nível de risco (`BAIXO`, `MEDIO`, `ALTO`, `CRITICO`) de qualquer bem cultural. | **Irrestrito (Arquivamento Lógico):** Descarta alertas falsos da Ouvidoria ou do painel e encerra o protocolo com justificativa na Auditoria. | Gestão de crise e priorização executiva. |
| **`TECNICO`** | **Triagem (`/reportar-inconsistencia`):** Recebe e tria denúncias públicas da Ouvidoria. | **Validação Pericial:** Edita conservação/vulnerabilidade física e classifica ocorrências como `EM_ANALISE` ou `RESOLVIDO`. | **Restrito:** Não pode apagar alerta crítico sem justificativa pericial; tramita para `RESOLVIDO` mantendo o histórico salvo. | Validação pericial e encerramento após contenção. |
| **`JURIDICO`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Leitura Direcionada:** Consome imóveis em risco/abandono e inicia notificações, multas ou ações judiciais em `/admin/processos`. |
| **`CONSULTOR`** | **Indireto:** Patologias registradas no módulo de Vistorias PWA espelham automaticamente no painel de Risco. | **Bloqueado** pós-sincronização no servidor central. | **Bloqueado** | Alimentação de campo via `/admin/vistorias`. |
| **`LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Auditoria Externa (TCE):** Leitura estrita com contador de dias em aberto e filtro de morosidade (`> 1 / 2 anos`). |

---

## 10. Módulo de Georreferenciamento GIS (`/admin/georreferenciamento`) — `geom_exata`, SIRGAS 2000 e Matriz RBAC

Ferramenta cartográfica oficial com coordenadas exatas (`geom_exata`) sem o mascaramento arqueológico do Portal Público (Lei Federal nº 3.924/1961), sobre satélite Esri World Imagery no datum SIRGAS 2000 (`EPSG:4326`), implementada em [`GisService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/GisService.java), [`GisController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/GisController.java), [`GisDTOs.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/GisDTOs.java), [`GeoJsonLayer.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/map/GeoJsonLayer.tsx), [`MapContainer.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/components/map/MapContainer.tsx) e [`GeorreferenciamentoPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/GeorreferenciamentoPage.tsx):

| Perfil RBAC | Criar / Desenhar (`PUT /api/v1/gis/camadas/{id}`) | Editar Vértices / Validar | Remover (`DELETE /api/v1/gis/camadas/{id}`) | Ação Estratégica e Visualização |
| :--- | :--- | :--- | :--- | :--- |
| **`TECNICO`** | **Desenho Técnico:** Polígonos de Tombamento, linhas e pontos sobre satélite Esri em `EPSG:4326`. | **Ajuste de Vértices:** Arrasta vértices existentes no mapa Leaflet para corrigir imprecisões. | **Permitido:** Remove poligonais incorretas durante a instrução processual. | Cartógrafo oficial (`geom_exata`). |
| **`ADMIN`** | **Irrestrito:** Desenha, ajusta ou apaga qualquer poligonal estadual. | **Validador Final (`PATCH /{id}/validar`):** Aprova camada geográfica antes do Portal Público. | **Irrestrito.** | **Exportação Vetorial (`GET /api/v1/gis/exportar-geojson`):** Extrai base fechada GeoJSON para interoperabilidade estadual. |
| **`JURIDICO`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Fronteira Legal:** Visualiza `geom_exata` sobre poligonais e emite prova visual / extrato técnico CNJ. |
| **`CONSULTOR`** | **Restrito ao Contexto (`POST /api/v1/gis/ponto-vistoria`):** Registra apenas coordenada GPS de foto de vistoria em campo (bloqueado na Poligonal oficial). | **Bloqueado** | **Bloqueado** | **Navegação Tática:** Acesso `geom_exata` de sítios arqueológicos em campo. |
| **`LEITOR`** | **Bloqueado** | **Bloqueado** | **Bloqueado** | **Auditoria Espacial:** Acesso pleno `geom_exata` sem mascaramento arqueológico no mapa de satélite. |

---

## 11. Módulo de Relatórios & Business Intelligence (`/admin/relatorios`) — Matriz RBAC

Centro de BI, cruzamento de bases e prestação de contas implementado em [`RelatorioService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/RelatorioService.java), [`RelatorioController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/RelatorioController.java), [`RelatorioDTOs.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/dtos/RelatorioDTOs.java), [`SecurityConfig.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/SecurityConfig.java) e [`RelatoriosPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/RelatoriosPage.tsx):

| Perfil RBAC | Templates Oficiais (`/templates`) | Consultas Dinâmicas (`POST /consultar`) | Exportação (`CSV` / `PDF`) | Restrição de Escopo / Sigilo |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN`** | **Criar, Editar e Remover** templates globais da diretoria SECMA. | Cruzamento total (Risco × Vistorias × Processos × Salvaguarda). | **CSV TCE (exato)** e **CSV Portal da Transparência (sanitizado)** sem `geom_exata` e sem Segredo de Justiça. | Governança estratégica e prestação de contas. |
| **`LEITOR`** | **Bloqueado** de editar ou remover templates oficiais do `ADMIN`. | Consultas de auditoria (ex.: tombamentos em instrução há > 5 anos). | Exporta tabelas em **CSV** e **PDF** para pareceres/acórdãos TCE. | Dados em Segredo de Justiça omitidos. |
| **`TECNICO`** | Somente execução. | Consultas departamentais (bens sem vistoria há 12 meses, salvaguardas expirando). | **CSV / Excel** para distribuir trabalho a Consultores. | Bloqueado em auditoria de acessos de usuários (`AUDITORIA_USUARIOS`) e Segredo de Justiça. |
| **`JURIDICO`** | Somente execução legal. | Filtros do Módulo Jurídico CNJ (embargos, ações por negligência). | **CSV** e **PDF**. | **Único perfil** autorizado a gerar relatório com movimentações explícitas de processos em **Segredo de Justiça**. |
| **`CONSULTOR`** | Apenas visão individual. | **Visão "Túnel":** apenas sua própria produção individual de laudos por mês. | **PDF (Fatura)** dos próprios laudos aprovados. | Bloqueado de consultar produção de outros consultores ou BI estadual. |

---

## 12. Módulo de Gestão de Usuários (`/admin/usuarios`) — Exclusivo `ADMIN` (OWASP & Soft Delete)

Implementado em [`UsuarioService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/UsuarioService.java), [`AdministracaoController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/AdministracaoController.java), [`JwtAuthenticationFilter.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/JwtAuthenticationFilter.java) e [`UsuariosPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/UsuariosPage.tsx):

- **Exclusividade Absoluta:** Apenas o perfil `ADMIN` visualiza e opera `/admin/usuarios` e `/api/v1/administracao/usuarios/**` (`TECNICO`, `JURIDICO`, `CONSULTOR` e `LEITOR` totalmente bloqueados).
- **Onboarding e Delegação de Roles (`POST /api/v1/administracao/usuarios`):** Cadastro com Nome Completo, CPF, Matrícula Institucional (opcional para consultores), Telefone, E-mail e Role (`ADMIN`, `TECNICO`, `JURIDICO`, `CONSULTOR`, `LEITOR`).
- **Gestão de Identidade e Segurança (`PUT /{id}`, `POST /{id}/forcar-redefinicao-senha`, `POST /{id}/reset-2fa`):**
  - Edita Nome, Telefone, CPF, Matrícula e **Role RBAC** (ex.: promoção `CONSULTOR` → `TECNICO`).
  - **E-mail de login imutável** (bloqueado na edição para preservar a rastreabilidade da Trilha de Auditoria; para trocar e-mail, inativa-se a conta antiga e cria-se nova).
  - **Senha nunca visível nem editável diretamente (OWASP/Bcrypt):** O `ADMIN` aciona **"Forçar Redefinição de Senha"**, invalidando a senha atual e enviando link seguro ao e-mail do usuário.
  - **Reset de 2FA:** Limpa a chave de segundo fator (`doisFatores = false`) para reconfiguração no próximo login.
- **Revogação / Soft Delete (`PATCH /{id}/ativo?ativo=false`):** Hard Delete proibido. Contas inativadas têm seus tokens JWT bloqueados imediatamente no [`JwtAuthenticationFilter`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/config/JwtAuthenticationFilter.java#L38-L51) e permanecem no histórico como `"Nome (Inativo)"`.

---

## 13. Módulo de Configurações Globais (`/admin/configuracoes`) — Exclusivo `ADMIN`

"Sala das máquinas" parametrizada por variáveis chave-valor homologadas em [`ConfiguracaoService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/ConfiguracaoService.java), [`ConfiguracaoController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/ConfiguracaoController.java), [`PublicLayout.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/layout/PublicLayout.tsx) e [`ConfiguracoesPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/ConfiguracoesPage.tsx):

- **Exclusividade Absoluta (`ADMIN`):** Nenhuma chave arbitrária pode ser criada/apagada livremente; apenas edição validada das variáveis estruturadas.
- **1. Segurança e Sessão (OWASP):** `jwt_access_token_minutos` (1–120 min), `jwt_refresh_token_horas` (1–72 h) e `obrigatoriedade_2fa` (`DESATIVADO`, `ALTO_PRIVILEGIO`, `TODOS_PERFIS`).
- **2. Arquivos e Infraestrutura:** `upload_maximo_mb` (1–5120 MB) e `clamav_timeout_ms` (500–60000 ms).
- **3. Institucional e Modo de Manutenção:** `ambiente` (tag visual), `email_notificacao_ouvidoria` e `modo_manutencao` (quando `true`, exibe *"Sistema em Atualização"* no Portal Público via `GET /api/v1/public/status-sistema` e bloqueia login de todos os perfis exceto `ADMIN` em [`UsuarioService.efetuarLogin`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/UsuarioService.java#L140-L150)).
- **Trilha de Auditoria Imutável:** Cada clique em "Salvar" dispara `ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN` gravando valor anterior, novo valor, data/hora, e-mail e IP do `ADMIN`.

---

## 14. Módulo de Trilha de Auditoria Forense (`/admin/auditoria`) — Caixa-Preta *Append-Only*

Implementado em [`Auditoria.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/models/entities/Auditoria.java), [`AuditoriaEventListener.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/listeners/AuditoriaEventListener.java), [`AuditoriaService.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/services/AuditoriaService.java), [`AuditoriaController.java`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers/AuditoriaController.java) e [`AuditoriaPage.tsx`](file:///c:/Users/josea/OneDrive/%C3%81rea%20de%20Trabalho/SisTomPatrimonio/frontend/src/pages/admin/AuditoriaPage.tsx):

- **Regra de Ouro (*Append-Only* — Ninguém Edita, Ninguém Apaga):** `@PreUpdate` e `@PreRemove` em `Auditoria.java` bloqueiam fisicamente qualquer alteração/remoção; `AuditoriaController` expõe estritamente `HTTP GET`; a interface não contém nenhum botão de edição ou exclusão.
- **Anatomia Forense Completa:** Timestamp ao milissegundo (`dd/MM/yyyy HH:mm:ss.SSS`), Ator JWT (`usuarioEmail`), Endereço IP (`origem`), Método HTTP + Endpoint, **Snapshot JSON Antes × Depois** (`dadosAnteriores` / `dadosNovos`) e **Correlation ID** clicável (`GET /api/v1/auditorias/correlacao/{correlationId}`) para agrupar eventos em cascata.
- **Investigação Forense (`GET /api/v1/auditorias/investigar`):** Filtros por ator, entidade, ID, método HTTP (`DELETE` para sabotagem/exclusões, `GET` para vazamento de Segredo de Justiça, entidade `GeorreferenciamentoGIS` para defesa de `geom_exata`), IP e `Correlation ID`, com exportação de prova em **CSV** e **PDF (Impressão)**.











# SIP-MA Frontend — Portal Cidadão, Painel RBAC & PWA Offline-First

Aplicação Web e Progressive Web App (PWA) do **Sistema de Informação do Patrimônio Cultural do Maranhão (SIP-MA)**, desenvolvida em **React 19 + TypeScript + Vite + Tailwind CSS v4**.

Para a documentação integral Full-Stack (Backend + Frontend), consulte o [README raiz do projeto](../README.md).

---

## Stack Tecnológica

- **Framework & Linguagem:** React 19, TypeScript 5.8, Vite 6.
- **Identidade Visual & Estilização:** Tailwind CSS v4 (*Herança Azulejar Contemporânea* — `#1B4965`, `#C85A32`, `#D99B26`, `#F8F6F0`).
- **Iconografia 100% Autoral SVG:** Todos os brasões, logos institucionais (SECMA, IPHAN, Governo do MA, UEMA), ícones de navegação/sistema e ícones únicos de domínio centralizados em [`src/components/icons/SipmaIcons.tsx`](src/components/icons/SipmaIcons.tsx).
- **Cartografia Web (GIS):** Leaflet + React-Leaflet com *Esri World Imagery*, desenho vetorial de poligonais em SIRGAS 2000 (`EPSG:4326`), edição de vértices e mascaramento arqueológico público (Lei Federal nº 3.924/1961).
- **Estado, Dados & Offline-First:** Zustand (sessão RBAC / JWT em memória), TanStack React Query v5, Axios e Dexie.js (IndexedDB para coleta de vistorias em campo sem internet).
- **Testes & Qualidade:** Vitest (`10/10` testes aprovados) e Oxlint (`0` erros).

---

## Rotas e Módulos Implementados

### 1. Portal Público do Cidadão
- `/` — Home Institucional (com verificação dinâmica de **Modo de Manutenção** via `/api/v1/public/status-sistema`).
- `/mapa` — Mapa Público do Patrimônio com obfuscação obrigatória de sítios arqueológicos.
- `/acervo` e `/bens/:id` — Consulta pública ao acervo e ficha patrimonial.
- `/relatar-inconsistencia` e `/status-protocolo` — Ouvidoria Cidadã com geração e acompanhamento de protocolo.

### 2. Painel Administrativo Governamental (`/admin/*` — 5 Perfis RBAC)
- `/admin/dashboard` — Painel Executivo consolidado.
- `/admin/bens` e `/admin/bens/:id` — Gestão do Acervo Cultural e Dossiê 360°.
- `/admin/vistorias` — Vistorias Técnicas, matriz de patologias JSONB e sincronização PWA Offline-First.
- `/admin/protecoes` — Tombamento, Livro do Tombo e Decretos.
- `/admin/salvaguarda` — Planos de Salvaguarda Imaterial (**RN02**).
- `/admin/processos` — Processos Judiciais (máscara **CNJ** e **Segredo de Justiça**).
- `/admin/documentos` — Cofre Digital de Evidências (**SHA-256** e Quarentena **ClamAV**).
- `/admin/risco` — Sala de Situação de Risco e Conservação (Vistorias + Ouvidoria + Defesa Civil).
- `/admin/georreferenciamento` — Cartografia Oficial GIS com coordenadas exatas (`geom_exata`) e exportação GeoJSON.
- `/admin/relatorios` — Business Intelligence, templates salvos e exportações CSV (TCE-MA e Dados Abertos).
- `/admin/usuarios` — Gestão de Usuários, Delegação RBAC, Reset de Senha/2FA e Inativação (**Exclusivo `ADMIN`**).
- `/admin/configuracoes` — Configurações Globais OWASP, ClamAV, Upload e Modo de Manutenção (**Exclusivo `ADMIN`**).
- `/admin/auditoria` — Trilha de Auditoria Forense *Append-Only* com *snapshots* JSONB Antes/Depois e `correlationId`.

---

## Comandos Principais

```bash
# Instalar dependências
npm install

# Rodar ambiente de desenvolvimento (http://localhost:5173)
npm run dev

# Executar testes unitários (Vitest — 4 suítes / 10 testes)
npm test

# Executar verificação estática de código (Oxlint)
npm run lint

# Gerar build de produção (TypeScript + Vite + PWA)
npm run build
```

---

## Documentação Complementar

Toda a especificação detalhada do frontend encontra-se em [`docs/frontend/`](docs/frontend/), incluindo:
- [01 — Setup e Visão Geral](docs/frontend/01-setup-e-visao-geral.md)
- [03 — Design System e Identidade Visual](docs/frontend/03-design-system-e-identidade-visual.md)
- [08 — Relatório de Implementação do Roadmap](docs/frontend/08-relatorio-implementacao-roadmap.md)
- [09 — Manual de Homologação de Módulos e RBAC](docs/frontend/09-manual-homologacao-modulos-e-rbac.md)
- [11 — Governança Integral dos Módulos Administrativos e Dossiê 360°](docs/frontend/11-governanca-acervo-vistorias-rbac-e-360.md)

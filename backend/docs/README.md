# SisTomPatrimonio (SIP-MA) — Documentação de Engenharia de Software

Bem-vindo à documentação oficial e cronológica do **SisTomPatrimonio (Sistema de Informação do Patrimônio - Maranhão)**. 

Este repositório documental foi estruturado para fornecer total transparência e rastreabilidade sobre a concepção, os requisitos, a modelagem conceitual, as decisões de arquitetura (ADRs) e as decisões de implementação do sistema.

---

## Mapa de Navegação da Documentação

A documentação segue uma cronologia estrita de Engenharia de Software:

```text
docs/
├── 01-concepcao/               # Fase 1: Por que o sistema existe e qual problema ele resolve
│   └── visao-do-produto.md     # Documento de Visão, público-alvo, objetivos e escopo do SIP-MA
│
├── 02-requisitos/              # Fase 2: O que o sistema deve fazer e quais as restrições
│   ├── requisitos-funcionais.md# RF01 a RF12 com descrição e critérios
│   ├── requisitos-nao-funcionais.md # RNF01 a RNF08 (performance, PostGIS, segurança, zero-bytea)
│   └── regras-de-negocio.md    # RN01 a RN10 (invariantes e políticas de domínio)
│
├── 03-modelagem/               # Fase 3: Como o sistema foi desenhado visualmente
│   ├── casos-de-uso.md         # Diagrama de Casos de Uso (Mermaid) e fluxos dos atores
│   ├── modelo-dominio.md       # Diagrama de Classes Conceitual do Domínio (Mermaid)
│   ├── modelo-dados-der.md     # Diagrama Entidade-Relacionamento (DER) e Dicionário de Dados
│   ├── contrato-dtos-polimorficos.md # Contrato JSON por natureza de bem cultural
│   ├── fluxos-e-sequencia.md   # Diagramas de Sequência dos principais fluxos de negócio
│   └── arquitetura-e-padroes.md# Padrões (Strategy, Observer, Domínio Rico) e Alta Coesão/Baixo Acoplamento
│
└── 04-adr/                     # Fase 4: Architecture Decision Records (Por que decidimos assim)
    ├── template-adr.md         # Template padrão para novos registros
    ├── 0001-adocao-de-adrs.md  # Governança e adoção de registros de decisões
    ├── 0002-definicao-escopo-patrimonio.md # Escopo macro cultural vs inventário setorial
    ├── 0003-geoprocessamento-postgis.md    # Uso de PostGIS EPSG:4326 e buscas espaciais
    ├── 0004-modelagem-hibrida-jsonb.md     # Uso de colunas JSONB para patologias e equipes
    ├── 0005-estrategia-zero-bytea-midias.md# Mídias em storage externo com hashes SHA-256
    ├── 0006-alinhamento-schema-dbdiagram.md# Definição do dbdiagram como fonte da verdade
    ├── 0007-desacoplamento-auditoria.md    # Trilha transacional e eventos de domínio
    ├── 0008-estrategia-storage-strategy-pattern.md # Strategy Pattern para storage e SHA-256
    ├── 0009-isolamento-dto-seguranca-senhas.md     # DTOs estritos, segurança e RFC 7807
    ├── 0010-modelo-dominio-rico-invariantes.md     # Domínio rico e proteção de invariantes de estado
    └── 0011-adocao-monolito-modular.md             # Monólito Modular vs Microserviços prematuros
```

---

## Cobertura de Serviços, Controllers e Entidades

O mapa vivo atualizado diretamente a partir do código-fonte fica em [`../../docs/generated/BACKEND_INDEX.md`](../../docs/generated/BACKEND_INDEX.md). O guia técnico de organização dos testes está em [src/test/README.md](../src/test/README.md).

A suíte do backend cobre unitariamente e via integração (`MockMvc` + H2 Spatial) todos os módulos principais de domínio: usuários/JWT, acervo (`BemCultural`), salvaguarda (`RN02`), vistorias, tombamento/proteção, documentos/ClamAV/SHA-256, eventos históricos, processos judiciais (CNJ), sala de situação de risco, georreferenciamento GIS, relatórios/BI, relatos cidadãos, configurações globais, auditoria *append-only* e endurecimento de segurança (`SecurityHardeningControllerTest`).

---

## Diretrizes de Engenharia Aplicadas

1. **Rastreabilidade Bidirecional**: Todo endpoint ou serviço no código rastreia um Requisito Funcional (RF), uma Regra de Negócio (RN) e uma Decisão de Arquitetura (ADR).
2. **Diagramas como Código (Mermaid)**: Todos os diagramas são mantidos em texto puro Markdown via Mermaid, garantindo renderização visual nativa no GitHub/IDE e versionamento preciso no Git (`git diff`).
3. **Fonte da Verdade de Dados**: O modelo relacional e espacial é estritamente baseado no `dbdiagram` oficial acordado com o comitê técnico/acadêmico.

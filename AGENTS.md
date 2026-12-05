# Guia de Trabalho e Guardrails — SisTomPatrimonio (SIP-MA)

Este arquivo define as regras obrigatorias para desenvolvedores e LLMs que editarem este repositorio.

## 1. Leia o Contexto Dinamico Antes de Alterar Codigo
Nunca adivinhe rotas, endpoints, nomes de DTOs ou tabelas. Consulte primeiro os indices gerados automaticamente a partir do codigo-fonte:
- `docs/generated/REPO_CONTEXT.md` — Visao geral, comandos, rotas frontend e migrations.
- `docs/generated/BACKEND_INDEX.md` — Controllers, endpoints REST, `@PreAuthorize` e entidades JPA.
- `docs/generated/FRONTEND_INDEX.md` — Paginas, componentes, hooks, services e tipos.

**Nunca edite `docs/generated/*.md` ou os blocos marcados `<!-- SIPMA:* -->` nos READMEs manualmente.** Ao criar, mover, renomear ou alterar rotas/endpoints/arquivos/dependências, regenere `docs/generated/*.md`, `README.md`, `backend/README.md` e `frontend/README.md` com:
```bash
node scripts/generate-context.mjs
```

## 2. Regra Estrita: Maximo de 450 Linhas por Arquivo
Todo arquivo de codigo em `backend/src/`, `frontend/src/` e `scripts/` **deve ter no maximo 450 linhas**.
- Se uma pagina React crescer acima de ~350 linhas, extraia hooks (`useXxx.ts`), subcomponentes (`XxxModal.tsx`, `XxxTable.tsx`) e constantes/tipos locais para uma subpasta do modulo.
- Se um Service Java crescer acima de ~350 linhas, extraia validadores, montadores/mappers ou colaboradores coesos do mesmo dominio.

## 3. Verificacao Obrigatoria Apos Alteracoes
- Apos qualquer mudanca (verificacao rapida):
  ```bash
  ./scripts/verify.sh fast
  ```
- Antes de abrir PR ou finalizar uma tarefa maior:
  ```bash
  ./scripts/verify.sh full
  ```
- Para ativar o hook local automatico (`pre-commit`) nesta maquina:
  ```bash
  ./scripts/install-hooks.sh
  ```


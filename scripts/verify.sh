#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

MODE="${1:-fast}"

echo "=== [1/4] Checando limite maximo de 450 linhas ==="
node scripts/check-file-lines.mjs

echo "=== [2/4] Checando sincronia do contexto dinamico (docs/generated/) ==="
node scripts/generate-context.mjs --check

if [[ "$MODE" == "fast" ]]; then
  echo "=== [3/4] Frontend: oxlint + tsc -b ==="
  npm --prefix frontend run lint
  (cd frontend && npx tsc -b)

  echo "=== [4/4] Backend: compilacao rapida (test-compile) ==="
  (cd backend && bash ./mvnw -q test-compile)
  echo "OK: verify fast concluido sem erros."
elif [[ "$MODE" == "full" ]]; then
  echo "=== [3/4] Frontend: lint + vitest + build ==="
  npm --prefix frontend run lint
  npm --prefix frontend test
  npm --prefix frontend run build

  echo "=== [4/4] Backend: suite completa (./mvnw test) ==="
  (cd backend && bash ./mvnw test)
  echo "OK: verify full concluido sem erros."
else
  echo "Uso: ./scripts/verify.sh [fast|full]" >&2
  exit 2
fi

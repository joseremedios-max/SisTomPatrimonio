#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

chmod +x .githooks/pre-commit scripts/verify.sh
git config core.hooksPath .githooks
echo "Hooks configurados em .githooks/ (core.hooksPath=.githooks)."


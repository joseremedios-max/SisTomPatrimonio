#!/usr/bin/env node
/**
 * Verifica se todos os arquivos de codigo-fonte respeitam o limite maximo de linhas
 * para preservar contexto completo em LLMs e facilitar revisoes humanas.
 *
 * Uso:
 *   node scripts/check-file-lines.mjs [--max 450] [--warn-above 380]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEFAULT_MAX = 450;
const DEFAULT_WARN = 380;

const args = process.argv.slice(2);
const maxFlagIndex = args.indexOf('--max');
const warnFlagIndex = args.indexOf('--warn-above');
const MAX_LINES = maxFlagIndex !== -1 ? Number(args[maxFlagIndex + 1]) : DEFAULT_MAX;
const WARN_LINES = warnFlagIndex !== -1 ? Number(args[warnFlagIndex + 1]) : DEFAULT_WARN;

const SCAN_ROOTS = ['backend/src', 'frontend/src', 'scripts'];
const ALLOWED_EXTS = new Set(['.java', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.sql']);
const IGNORED_DIRS = new Set(['node_modules', 'dist', 'target', '.git', 'coverage']);

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, results);
    } else if (ALLOWED_EXTS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

function countLines(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  if (raw.length === 0) return 0;
  const normalized = raw.endsWith('\n') ? raw.slice(0, -1) : raw;
  return normalized.length === 0 ? 1 : normalized.split(/\r?\n/).length;
}

const files = SCAN_ROOTS.flatMap((rel) => walk(path.join(ROOT, rel)));
const measured = files
  .map((abs) => ({
    file: path.relative(ROOT, abs).replaceAll(path.sep, '/'),
    lines: countLines(abs),
  }))
  .sort((a, b) => b.lines - a.lines);

const violations = measured.filter((item) => item.lines > MAX_LINES);
const nearLimit = measured.filter((item) => item.lines > WARN_LINES && item.lines <= MAX_LINES);

console.log(`Arquivos verificados: ${measured.length} | Limite maximo: ${MAX_LINES} linhas`);

if (nearLimit.length > 0) {
  console.log(`\nAviso (${WARN_LINES + 1}..${MAX_LINES} linhas - perto do teto):`);
  for (const item of nearLimit) {
    console.log(`  WARN  ${String(item.lines).padStart(4)}  ${item.file}`);
  }
}

if (violations.length > 0) {
  console.error(`\nERRO: ${violations.length} arquivo(s) excedem o limite de ${MAX_LINES} linhas:`);
  for (const item of violations) {
    console.error(`  FAIL  ${String(item.lines).padStart(4)}  ${item.file}`);
  }
  process.exit(1);
}

const top = measured[0];
console.log(
  `OK: Nenhum arquivo ultrapassa ${MAX_LINES} linhas.` +
    (top ? ` (Maior arquivo: ${top.file} com ${top.lines} linhas)` : ''),
);

#!/usr/bin/env node
/**
 * Gera documentacao dinamica em docs/generated/ diretamente a partir do codigo-fonte
 * (rotas frontend, controllers/endpoints backend, entidades JPA, migrations e inventario).
 *
 * Uso:
 *   node scripts/generate-context.mjs          # Atualiza docs/generated/*.md
 *   node scripts/generate-context.mjs --check  # Falha (exit 1) se houver divergencia
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildAllReadmeSections, syncReadmeFile } from './sync-readmes.mjs';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'docs', 'generated');
const CHECK_ONLY = process.argv.includes('--check');
const MAX_LINES = 450;

const BANNER = '<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->';

function walk(dir, filterFn, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'target', '.git'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, filterFn, acc);
    } else if (filterFn(full, entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

function rel(absPath) {
  return path.relative(ROOT, absPath).replaceAll(path.sep, '/');
}

function lineCount(absPath) {
  const txt = fs.readFileSync(absPath, 'utf8');
  if (txt.length === 0) return 0;
  const normalized = txt.endsWith('\n') ? txt.slice(0, -1) : txt;
  return normalized.length === 0 ? 1 : normalized.split(/\r?\n/).length;
}

function extractFrontendRoutes() {
  const routesFile = path.join(ROOT, 'frontend/src/routes/AppRoutes.tsx');
  if (!fs.existsSync(routesFile)) return [];
  const src = fs.readFileSync(routesFile, 'utf8');
  const routes = [];
  const stack = ['Publico'];
  const tokenRegex = /<Route\b((?:[^>{}]|\{[^}]*\})*)(\/?)>|<\/Route>/g;
  let match;

  while ((match = tokenRegex.exec(src)) !== null) {
    if (match[0] === '</Route>') {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const attrs = match[1] ?? '';
    const selfClosing = match[2] === '/';
    let access = stack[stack.length - 1];

    if (attrs.includes('<ProtectedRoute')) {
      const permMatch = attrs.match(/perfisPermitidos=\{\[([^\]]+)\]\}/);
      access = permMatch ? permMatch[1].replaceAll("'", '').trim() : 'Autenticado (todos)';
    }

    const pathMatch = attrs.match(/path="([^"]+)"/);
    const compMatch = attrs.match(/element=\{<([A-Za-z0-9_]+)/);
    if (pathMatch && compMatch && pathMatch[1] !== '*') {
      routes.push({ path: pathMatch[1], component: compMatch[1], access });
    }

    if (!selfClosing) {
      stack.push(access);
    }
  }
  return routes;
}

function extractBackendControllers() {
  const ctrlDir = path.join(ROOT, 'backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/controllers');
  const files = walk(ctrlDir, (_, name) => name.endsWith('.java')).sort();
  return files.map((file) => {
    const src = fs.readFileSync(file, 'utf8');
    const lines = src.split(/\r?\n/);
    const className = path.basename(file, '.java');
    let basePaths = [''];
    const endpoints = [];
    let pendingPreAuth = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (i < 35 && line.startsWith('@RequestMapping')) {
        const matches = [...line.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
        if (matches.length > 0) basePaths = matches;
        continue;
      }
      if (line.startsWith('@PreAuthorize')) {
        pendingPreAuth = line.replace(/^@PreAuthorize\("?/, '').replace(/"?\)$/, '');
        continue;
      }
      const mapMatch = line.match(/^@(Get|Post|Put|Patch|Delete)Mapping(?:\(([^)]*)\))?/);
      if (mapMatch) {
        const method = mapMatch[1].toUpperCase();
        const rawArg = mapMatch[2] ?? '';
        const subPaths = [...rawArg.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
        const targets = subPaths.length > 0 ? subPaths : [''];
        for (const bp of basePaths) {
          for (const sp of targets) {
            endpoints.push({
              method,
              path: `${bp}${sp}` || '/',
              auth: pendingPreAuth || '-',
            });
          }
        }
        pendingPreAuth = '';
      }
    }
    return { className, file: rel(file), lines: lines.length, endpoints };
  });
}

function extractEntities() {
  const entDir = path.join(ROOT, 'backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio/models/entities');
  return walk(entDir, (_, name) => name.endsWith('.java'))
    .sort()
    .map((file) => {
      const src = fs.readFileSync(file, 'utf8');
      const tableMatch = src.match(/@Table\(\s*name\s*=\s*"([^"]+)"/);
      return {
        entity: path.basename(file, '.java'),
        table: tableMatch ? tableMatch[1] : '(padrao)',
        lines: lineCount(file),
      };
    });
}

function buildFiles() {
  const codeFiles = ['backend/src', 'frontend/src', 'scripts']
    .flatMap((d) => walk(path.join(ROOT, d), (_, n) => /\.(java|ts|tsx|js|jsx|mjs|css|sql)$/.test(n)))
    .map((f) => ({ file: rel(f), lines: lineCount(f) }))
    .sort((a, b) => b.lines - a.lines);

  const violations = codeFiles.filter((f) => f.lines > MAX_LINES);
  const routes = extractFrontendRoutes();
  const controllers = extractBackendControllers();
  const entities = extractEntities();
  const migrations = walk(path.join(ROOT, 'backend/src/main/resources/db/migration'), (_, n) => n.endsWith('.sql'))
    .sort()
    .map((f) => `${path.basename(f)} (${lineCount(f)} linhas)`);

  const repoContext = [
    BANNER,
    '# Contexto Vivo do Repositorio — SisTomPatrimonio (SIP-MA)',
    '',
    '## 1. Estrutura e Stack',
    '- **Backend (`backend/`):** Java 17 + Spring Boot 3.5 + JPA/Hibernate Spatial + PostGIS + Flyway + JWT',
    '- **Frontend (`frontend/`):** React 19 + TypeScript + Vite + Tailwind + Leaflet + Photo Sphere Viewer 360',
    '- **Automacao (`scripts/`):** `check-file-lines.mjs`, `generate-context.mjs`, `verify.sh`',
    '',
    '## 2. Comandos Padrao (Rodar Sempre)',
    '- `./scripts/verify.sh fast` — Checa limite de 450 linhas, contexto dinamico, `oxlint`, `tsc -b` e `./mvnw test-compile`',
    '- `./scripts/verify.sh full` — Checa tudo do `fast` + `vitest run`, `vite build` e `./mvnw test`',
    '- `node scripts/generate-context.mjs` — Regenera os arquivos de `docs/generated/` apos alterar rotas, endpoints ou modulos',
    '',
    '## 3. Saude de Tamanho de Arquivos (Teto: 450 linhas)',
    `- Total de arquivos monitorados: **${codeFiles.length}**`,
    `- Maior arquivo atual: \`${codeFiles[0]?.file ?? '-'}\` (**${codeFiles[0]?.lines ?? 0}** linhas)`,
    `- Violacoes (> ${MAX_LINES} linhas): **${violations.length}**`,
    ...(violations.length > 0
      ? violations.map((v) => `  - \`${v.file}\` (${v.lines} linhas)`)
      : ['  - Todos os arquivos estao dentro do teto de 450 linhas.']),
    '',
    '## 4. Rotas do Frontend (`frontend/src/routes/AppRoutes.tsx`)',
    '| Rota | Componente | Acesso / Perfis |',
    '| :--- | :--- | :--- |',
    ...routes.map((r) => `| \`${r.path}\` | \`${r.component}\` | ${r.access} |`),
    '',
    '## 5. Migrations Flyway (`backend/src/main/resources/db/migration/`)',
    ...migrations.map((m) => `- \`${m}\``),
    '',
  ].join('\n');

  const backendIndex = [
    BANNER,
    '# Indice Dinamico do Backend (`backend/`)',
    '',
    '## 1. Controllers e Endpoints REST',
    ...controllers.flatMap((c) => [
      `### \`${c.className}\` (${c.lines} linhas)`,
      ...c.endpoints.map((e) => `- \`${e.method} ${e.path}\`${e.auth !== '-' ? ` — \`${e.auth}\`` : ''}`),
      '',
    ]),
    '## 2. Entidades JPA (`models/entities/`)',
    '| Entidade | Tabela | Linhas |',
    '| :--- | :--- | ---: |',
    ...entities.map((e) => `| \`${e.entity}\` | \`${e.table}\` | ${e.lines} |`),
    '',
  ].join('\n');

  const feFiles = walk(path.join(ROOT, 'frontend/src'), (_, n) => /\.(ts|tsx|css)$/.test(n))
    .map((f) => ({ file: rel(f).replace(/^frontend\/src\//, ''), lines: lineCount(f) }))
    .sort((a, b) => a.file.localeCompare(b.file));

  const groups = ['pages/public/', 'pages/admin/', 'components/', 'hooks/', 'services/', 'context/', 'types/', 'utils/'];
  const frontendLines = [BANNER, '# Indice Dinamico do Frontend (`frontend/src/`)', ''];
  for (const grp of groups) {
    const items = feFiles.filter((f) => f.file.startsWith(grp));
    if (items.length === 0) continue;
    frontendLines.push(`## \`${grp}\` (${items.length} arquivos)`);
    for (const item of items) {
      frontendLines.push(`- \`${item.file}\` (${item.lines}L)`);
    }
    frontendLines.push('');
  }
  const others = feFiles.filter((f) => !groups.some((g) => f.file.startsWith(g)));
  if (others.length > 0) {
    frontendLines.push(`## Raiz / Outros (${others.length} arquivos)`);
    for (const item of others) frontendLines.push(`- \`${item.file}\` (${item.lines}L)`);
    frontendLines.push('');
  }

  return {
    outputs: {
      'REPO_CONTEXT.md': repoContext,
      'BACKEND_INDEX.md': backendIndex,
      'FRONTEND_INDEX.md': frontendLines.join('\n'),
    },
    stats: {
      rootDir: ROOT,
      walk,
      rel,
      BANNER,
      codeFiles,
      violations,
      routes,
      controllers,
      entities,
      migrations,
      feFiles,
    },
  };
}

const { outputs, stats } = buildFiles();
let drift = false;

if (!CHECK_ONLY) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

for (const [name, content] of Object.entries(outputs)) {
  const target = path.join(OUT_DIR, name);
  const existing = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  if (existing !== content) {
    if (CHECK_ONLY) {
      console.error(`DESATUALIZADO: docs/generated/${name} diverge do codigo atual.`);
      drift = true;
    } else {
      fs.writeFileSync(target, content, 'utf8');
      console.log(`Atualizado: docs/generated/${name} (${content.split('\n').length} linhas)`);
    }
  } else if (CHECK_ONLY) {
    console.log(`OK: docs/generated/${name}`);
  }
}

for (const [relPath, sections] of Object.entries(buildAllReadmeSections(stats))) {
  if (syncReadmeFile(ROOT, relPath, sections, CHECK_ONLY)) {
    drift = true;
  }
}

if (CHECK_ONLY && drift) {
  console.error('\nRode: node scripts/generate-context.mjs');
  process.exit(1);
}

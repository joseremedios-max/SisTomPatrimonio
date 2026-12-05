import fs from 'node:fs';
import path from 'node:path';

function readStackMetadata(rootDir) {
  const pom = fs.readFileSync(path.join(rootDir, 'backend/pom.xml'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'frontend/package.json'), 'utf8'));
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const cleanVer = (v) => String(v ?? '-').replace(/^[\^~]/, '');
  const bootMatch = pom.match(/spring-boot-starter-parent<\/artifactId>\s*<version>([^<]+)<\/version>/);
  const javaMatch = pom.match(/<java\.version>([^<]+)<\/java\.version>/);
  return {
    java: javaMatch?.[1] ?? '-',
    springBoot: bootMatch?.[1] ?? '-',
    react: cleanVer(deps.react),
    typescript: cleanVer(deps.typescript),
    vite: cleanVer(deps.vite),
    tailwind: cleanVer(deps.tailwindcss),
    reactRouter: cleanVer(deps['react-router-dom']),
    reactQuery: cleanVer(deps['@tanstack/react-query']),
    leaflet: cleanVer(deps.leaflet),
    psv: cleanVer(deps['react-photo-sphere-viewer']),
    vitest: cleanVer(deps.vitest),
    oxlint: cleanVer(deps.oxlint),
  };
}

function formatDocLabel(relPath) {
  return path.basename(relPath, '.md').replaceAll('-', ' ');
}

function controllerPrefixes(controller) {
  return [
    ...new Set(
      controller.endpoints.map((e) =>
        e.path.split('/').slice(0, e.path.startsWith('/api/v1/') ? 4 : 3).join('/') || e.path
      )
    ),
  ];
}

function collectProjectCounts(rootDir, { walk, controllers, entities, feFiles }) {
  const baseJava = path.join(rootDir, 'backend/src/main/java/br/com/SisTomPatrimonio/SisTomPatrimonio');
  return {
    servicesCount: walk(path.join(baseJava, 'services'), (_, n) => n.endsWith('.java')).length,
    reposCount: walk(path.join(baseJava, 'repositories'), (_, n) => n.endsWith('.java')).length,
    dtosCount: walk(path.join(baseJava, 'dtos'), (_, n) => n.endsWith('.java')).length,
    backendTestsCount: walk(path.join(rootDir, 'backend/src/test/java'), (_, n) => n.endsWith('.java')).length,
    frontendTestsCount: feFiles.filter((f) => /\.test\.tsx?$/.test(f.file)).length,
    publicPagesCount: feFiles.filter((f) => f.file.startsWith('pages/public/') && f.file.endsWith('.tsx')).length,
    adminPagesCount: feFiles.filter((f) => f.file.startsWith('pages/admin/') && f.file.endsWith('.tsx')).length,
    totalEndpoints: controllers.reduce((acc, c) => acc + c.endpoints.length, 0),
    entitiesCount: entities.length,
  };
}

export function buildAllReadmeSections(ctx) {
  const { rootDir, walk, rel, BANNER, codeFiles, violations, routes, controllers, entities, migrations, feFiles } = ctx;
  const stack = readStackMetadata(rootDir);
  const c = collectProjectCounts(rootDir, ctx);
  const docPaths = (dir) => walk(path.join(rootDir, dir), (_, n) => n.endsWith('.md')).map(rel).sort();
  const migList = migrations.map((m) => `\`${m.split(' ')[0]}\``).join(', ');

  const rootSections = {
    METRICS: [
      BANNER,
      '### Stack Detectada (`backend/pom.xml` & `frontend/package.json`)',
      '| Camada | Tecnologias e Versões |',
      '| :--- | :--- |',
      `| **Backend** | Java **${stack.java}** · Spring Boot **${stack.springBoot}** · JPA/Hibernate Spatial · PostGIS · Flyway · JJWT |`,
      `| **Frontend** | React **${stack.react}** · TypeScript **${stack.typescript}** · Vite **${stack.vite}** · Tailwind CSS **${stack.tailwind}** |`,
      `| **Mapas, 360º & Qualidade** | Leaflet **${stack.leaflet}** · Photo Sphere Viewer **${stack.psv}** · Vitest **${stack.vitest}** · Oxlint **${stack.oxlint}** |`,
      '',
      '### Inventário Vivo & Guardrails',
      '| Indicador | Valor Atual | Referência |',
      '| :--- | :--- | :--- |',
      `| **Arquivos monitorados (teto 450L)** | **${codeFiles.length}** arquivos · **${violations.length}** violações (maior: \`${codeFiles[0]?.file ?? '-'}\` com ${codeFiles[0]?.lines ?? 0}L) | [REPO_CONTEXT.md](docs/generated/REPO_CONTEXT.md) |`,
      `| **Controllers & Endpoints REST** | **${controllers.length}** controllers · **${c.totalEndpoints}** mapeamentos | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |`,
      `| **Services, Repositórios & Entidades** | **${c.servicesCount}** services · **${c.reposCount}** repositórios · **${c.entitiesCount}** entidades JPA | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |`,
      `| **Migrations Flyway** | **${migrations.length}** scripts (${migList}) | [REPO_CONTEXT.md](docs/generated/REPO_CONTEXT.md) |`,
      `| **Frontend (\`frontend/src/\`)** | **${feFiles.length}** arquivos · **${routes.length}** rotas · ${c.publicPagesCount} páginas públicas · ${c.adminPagesCount} arquivos em \`pages/admin/\` | [FRONTEND_INDEX.md](docs/generated/FRONTEND_INDEX.md) |`,
      `| **Suítes de Teste** | **${c.backendTestsCount}** arquivos de teste no backend · **${c.frontendTestsCount}** suítes Vitest no frontend | \`./scripts/verify.sh full\` |`,
    ].join('\n'),
    API_INDEX: [
      BANNER,
      '| Controller | Endpoints | Prefixos de Rota | Índice Completo |',
      '| :--- | :---: | :--- | :--- |',
      ...controllers.map((ctrl) => {
        const prefixes = controllerPrefixes(ctrl).map((p) => `\`${p}\``).join(', ');
        return `| \`${ctrl.className}\` | ${ctrl.endpoints.length} | ${prefixes} | [BACKEND_INDEX.md](docs/generated/BACKEND_INDEX.md) |`;
      }),
    ].join('\n'),
    DOCS_INDEX: [
      BANNER,
      '### Contexto Dinâmico e Guardrails',
      '- [Guia de Trabalho e Guardrails (`AGENTS.md`)](AGENTS.md)',
      ...docPaths('docs/generated').map((p) => `- [${formatDocLabel(p)}](${p})`),
      '',
      '### Documentação Frontend (`frontend/docs/frontend/`)',
      ...docPaths('frontend/docs/frontend').map((p) => `- [${formatDocLabel(p)}](${p})`),
      '',
      '### Documentação Backend & ADRs (`backend/docs/`)',
      ...docPaths('backend/docs').map((p) => `- [${p.replace(/^backend\/docs\//, '')}](${p})`),
      '- [Coleção REST para Insomnia (`insomnia-SisTomPatrimonio-collection.json`)](backend/insomnia-SisTomPatrimonio-collection.json)',
    ].join('\n'),
  };

  const backendSections = {
    BACKEND_METRICS: [
      BANNER,
      `- **Runtime:** Java **${stack.java} LTS** · Spring Boot **${stack.springBoot}** · PostgreSQL 14 + PostGIS 3.3`,
      `- **Inventário Live:** **${controllers.length}** controllers · **${c.totalEndpoints}** mapeamentos REST · **${c.servicesCount}** services · **${c.reposCount}** repositórios · **${c.entitiesCount}** entidades JPA · **${c.dtosCount}** DTOs · **${c.backendTestsCount}** arquivos de teste`,
      `- **Migrations Flyway (${migrations.length}):** ${migrations.map((m) => `\`${m}\``).join(', ')}`,
      '- **Índice completo de endpoints e entidades:** [docs/generated/BACKEND_INDEX.md](../docs/generated/BACKEND_INDEX.md)',
    ].join('\n'),
    BACKEND_APIS: [
      BANNER,
      '| Controller | Mapeamentos | Prefixos |',
      '| :--- | :---: | :--- |',
      ...controllers.map((ctrl) => `| \`${ctrl.className}\` | ${ctrl.endpoints.length} | ${controllerPrefixes(ctrl).map((p) => `\`${p}\``).join(', ')} |`),
    ].join('\n'),
    BACKEND_ENTITIES: [
      BANNER,
      '| Entidade JPA | Tabela PostgreSQL | Linhas |',
      '| :--- | :--- | ---: |',
      ...entities.map((e) => `| \`${e.entity}\` | \`${e.table}\` | ${e.lines} |`),
    ].join('\n'),
  };

  const frontendSections = {
    FRONTEND_METRICS: [
      BANNER,
      `- **Stack Detectada:** React **${stack.react}** · TypeScript **${stack.typescript}** · Vite **${stack.vite}** · Tailwind CSS **${stack.tailwind}** · React Router DOM **${stack.reactRouter}**`,
      `- **UI, Mapas & Dados:** TanStack React Query **${stack.reactQuery}** · Leaflet **${stack.leaflet}** · Photo Sphere Viewer **${stack.psv}** · IndexedDB nativo (\`src/utils/offlineDb.ts\`)`,
      `- **Qualidade & Código:** **${feFiles.length}** arquivos em \`src/\` · **${routes.length}** rotas · **${c.frontendTestsCount}** suítes Vitest (**${stack.vitest}**) · Oxlint (**${stack.oxlint}**)`,
      '- **Inventário completo:** [docs/generated/FRONTEND_INDEX.md](../docs/generated/FRONTEND_INDEX.md)',
    ].join('\n'),
    FRONTEND_ROUTES: [
      BANNER,
      '| Rota | Componente | Acesso / Perfis |',
      '| :--- | :--- | :--- |',
      ...routes.map((r) => `| \`${r.path}\` | \`${r.component}\` | ${r.access} |`),
    ].join('\n'),
    FRONTEND_DOCS: [
      BANNER,
      ...docPaths('frontend/docs/frontend').map((p) => {
        const sub = p.replace(/^frontend\//, '');
        return `- [${formatDocLabel(sub)}](${sub})`;
      }),
    ].join('\n'),
  };

  return {
    'README.md': rootSections,
    'backend/README.md': backendSections,
    'frontend/README.md': frontendSections,
  };
}

export function syncReadmeFile(rootDir, relPath, sections, checkOnly) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) return false;
  const original = fs.readFileSync(fullPath, 'utf8');
  let updated = original;

  for (const [key, body] of Object.entries(sections)) {
    const start = `<!-- SIPMA:${key}:START -->`;
    const end = `<!-- SIPMA:${key}:END -->`;
    const regex = new RegExp(`${start}[\\s\\S]*?${end}`);
    if (!regex.test(updated)) {
      console.error(`ERRO: Marcador ${start}..${end} ausente em ${relPath}.`);
      return true;
    }
    updated = updated.replace(regex, `${start}\n${body}\n${end}`);
  }

  if (updated !== original) {
    if (checkOnly) {
      console.error(`DESATUALIZADO: ${relPath} diverge do codigo atual.`);
      return true;
    }
    fs.writeFileSync(fullPath, updated, 'utf8');
    console.log(`Atualizado: ${relPath} (secoes dinamicas)`);
  } else if (checkOnly) {
    console.log(`OK: ${relPath} (secoes dinamicas)`);
  }
  return false;
}


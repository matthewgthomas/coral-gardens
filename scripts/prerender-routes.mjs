import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error(`Error: ${indexHtmlPath} does not exist. Run "vite build" first.`);
  process.exit(1);
}

const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHtmlWithMeta(title, description) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);

  let out = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${safeTitle}</title>`
  );

  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  return out;
}

function writeRouteHtml(relativeRouteDir, title, description) {
  const targetDir = path.join(distDir, relativeRouteDir);
  fs.mkdirSync(targetDir, { recursive: true });
  const html = renderHtmlWithMeta(title, description);
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

// 1. Write 404.html fallback for GitHub Pages unknown paths
fs.writeFileSync(path.join(distDir, '404.html'), templateHtml, 'utf8');

// 2. Write the 6 core perspective routes
const perspectiveRoutes = [
  {
    dir: 'garden',
    title: 'The Living Garden — Coral Gardens & Their Magic',
    description:
      'Explore an illustrated Omarakana coral garden across six combinable layers of land, growth, people, exchange, words, and magic.',
  },
  {
    dir: 'year',
    title: 'The Turning Year — Coral Gardens & Their Magic',
    description:
      'Follow Kiriwinian agricultural time across ecological, labour, ritual, social, and exchange rhythms.',
  },
  {
    dir: 'journey',
    title: 'The Journey of a Yam — Coral Gardens & Their Magic',
    description:
      'Trace a taytu yam from seed tuber and garden plot through harvest, urigubu gift obligations, and the bwayma yam storehouse.',
  },
  {
    dir: 'relations',
    title: 'The Web of Relations — Coral Gardens & Their Magic',
    description:
      'Discover documented connections linking Trobriand plants, land tenure, matrilineal kinship, language, and ritual.',
  },
  {
    dir: 'words',
    title: 'Words and Worlds — Coral Gardens & Their Magic',
    description:
      'Explore the Kilivila garden lexicon, words in context, and the ethnography of magical language from Volume II.',
  },
  {
    dir: 'notebook',
    title: 'The Field Notebook — Coral Gardens & Their Magic',
    description:
      'Inspect verified source passages, six layers of interpretation, colonial context, later scholarship critiques, and bibliography.',
  },
];

let routeCount = 0;

for (const route of perspectiveRoutes) {
  writeRouteHtml(route.dir, route.title, route.description);
  routeCount += 1;
}

// 3. Prerender every entity route (/entity/<id>/index.html)
const entitiesPath = path.join(rootDir, 'src', 'content', 'entities.json');
if (fs.existsSync(entitiesPath)) {
  const entities = JSON.parse(fs.readFileSync(entitiesPath, 'utf8'));
  for (const entity of entities) {
    if (!entity?.id) continue;
    const displayTitle = entity.kilivila
      ? `${entity.kilivila} (${entity.name}) — Coral Gardens & Their Magic`
      : `${entity.name} — Coral Gardens & Their Magic`;
    writeRouteHtml(
      path.join('entity', entity.id),
      displayTitle,
      entity.summary || entity.name
    );
    routeCount += 1;
  }
}

// 4. Prerender every Journey stage route (/journey/<slug>/index.html)
const journeyPath = path.join(rootDir, 'src', 'content', 'journey.json');
if (fs.existsSync(journeyPath)) {
  const stages = JSON.parse(fs.readFileSync(journeyPath, 'utf8'));
  for (const stage of stages) {
    if (!stage?.slug) continue;
    const stageTitle = `Stage ${stage.step}: ${stage.title} — The Journey of a Yam`;
    writeRouteHtml(
      path.join('journey', stage.slug),
      stageTitle,
      stage.subtitle || stage.title
    );
    routeCount += 1;
  }
}

console.log(
  `[prerender-routes] Generated ${routeCount} static route index.html files + dist/404.html`
);

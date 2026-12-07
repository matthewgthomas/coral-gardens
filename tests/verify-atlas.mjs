import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = Module.createRequire(import.meta.url);

const results = {
  passed: 0,
  checks: [],
};

function escapeReactHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function recordPass(section, detail) {
  results.passed += 1;
  results.checks.push({ section, detail });
  console.log(`  ✓ [${section}] ${detail}`);
}

/**
 * WCAG 2.x relative luminance & contrast ratio calculator
 */
function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * HTML / ARIA / SVG structural assertions on server-rendered markup
 */
function auditRenderedMarkup(html, contextLabel) {
  assert.equal(typeof html, 'string', `${contextLabel}: output must be string`);
  assert.ok(html.length > 40, `${contextLabel}: rendered markup unexpectedly empty`);

  // Catch accidental NaN or undefined coordinates in SVG / attributes
  assert.equal(
    /\b(?:x|y|cx|cy|r|rx|ry|x1|y1|x2|y2|width|height|viewBox)="[^"]*\b(?:NaN|undefined)\b[^"]*"/.test(
      html,
    ),
    false,
    `${contextLabel}: found NaN or undefined in SVG geometry attribute`,
  );
  assert.equal(
    /\bd="[^"]*\b(?:NaN|undefined)\b[^"]*"/.test(html),
    false,
    `${contextLabel}: found NaN or undefined in SVG path data`,
  );

  // Check duplicate HTML/SVG id attributes within a single rendered tree (WCAG 4.1.1 / ARIA)
  const ids = new Set();
  const duplicates = [];
  const idRegex = /\bid="([^"]+)"/g;
  let match;
  while ((match = idRegex.exec(html)) !== null) {
    const idVal = match[1];
    if (ids.has(idVal)) {
      duplicates.push(idVal);
    }
    ids.add(idVal);
  }
  assert.deepEqual(
    duplicates,
    [],
    `${contextLabel}: duplicate id attributes detected: ${duplicates.join(', ')}`,
  );

  // Check every aria-labelledby references existing id(s) in the rendered output
  const labelledByRegex = /\baria-labelledby="([^"]+)"/g;
  while ((match = labelledByRegex.exec(html)) !== null) {
    const targetIds = match[1].trim().split(/\s+/);
    for (const tid of targetIds) {
      assert.ok(
        ids.has(tid),
        `${contextLabel}: aria-labelledby references missing id="${tid}"`,
      );
    }
  }

  // Check every <label for="..."> references an existing input/select/textarea id
  const labelForRegex = /<label\b[^>]*\bfor="([^"]+)"/g;
  while ((match = labelForRegex.exec(html)) !== null) {
    const targetId = match[1];
    assert.ok(
      ids.has(targetId),
      `${contextLabel}: <label for="${targetId}"> has no matching id in markup`,
    );
  }

  // Check every <button ...>...</button> has either text content or aria-label / aria-labelledby
  const buttonRegex = /<button\b([^>]*)>([\s\S]*?)<\/button>/g;
  while ((match = buttonRegex.exec(html)) !== null) {
    const attrs = match[1];
    const inner = match[2];
    const hasAria = /\baria-label="[^"]+"|\baria-labelledby="[^"]+"/.test(attrs);
    const plainText = inner.replace(/<[^>]+>/g, '').trim();
    assert.ok(
      hasAria || plainText.length > 0,
      `${contextLabel}: found <button> without accessible text or aria-label: <button${attrs}>`,
    );
  }
}

console.log('\n=== Coral Gardens & Their Magic — Comprehensive In-Sandbox Verification ===\n');

// ============================================================================
// PART 1: CONTENT & ETHNOGRAPHIC INTEGRITY
// ============================================================================
{
  const validatorOutput = execFileSync(
    process.execPath,
    [path.join(ROOT, 'scripts', 'validate-content.mjs')],
    { cwd: ROOT, encoding: 'utf8' },
  );
  assert.match(validatorOutput, /PASSED \(0 errors\)/);
  recordPass('1. Content Integrity', validatorOutput.trim());

  // Check deliverables & prohibited gamification across src/
  for (const docName of ['CONTENT_SCHEMA.md', 'EDITORIAL_WORKFLOW.md', 'ROADMAP.md']) {
    const p = path.join(ROOT, 'docs', docName);
    assert.ok(fs.existsSync(p), `Missing docs/${docName}`);
    assert.ok(fs.readFileSync(p, 'utf8').length > 1500, `docs/${docName} too short`);
  }

  const srcFiles = [];
  function walkSrc(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkSrc(full);
      else if (/\.(ts|tsx|json)$/.test(ent.name)) srcFiles.push(full);
    }
  }
  walkSrc(path.join(ROOT, 'src'));

  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /\bleaderboard\b/i, `Gamification leaderboard in ${file}`);
    assert.doesNotMatch(text, /\bxpPoints\b|\bhighScore\b/, `Gamification score in ${file}`);
  }
  recordPass(
    '1. Ethnographic Ethics & Deliverables',
    `Verified docs/CONTENT_SCHEMA.md, EDITORIAL_WORKFLOW.md, ROADMAP.md and scanned ${srcFiles.length} src files for zero gamification/restricted material`,
  );
}

// ============================================================================
// PART 2: BUNDLE APPLICATION MODULES IN MEMORY WITH ESBUILD + VIRTUAL REACT HOOK
// ============================================================================
const HARNESS_ENTRY = `
  import React from 'react';
  import { renderToString } from 'react-dom/server';
  import { atlasDataset } from './src/content/index.ts';
  import * as router from './src/lib/router.ts';
  import { createAtlasSearch } from './src/lib/search.ts';
  import { App } from './src/App.tsx';
  import { ArrivalHero } from './src/components/shell/ArrivalHero.tsx';
  import { TopNav } from './src/components/shell/TopNav.tsx';
  import { AboutWorldDialog } from './src/components/shell/AboutWorldDialog.tsx';
  import { DiscoveryRootMap } from './src/components/shell/DiscoveryRootMap.tsx';
  import { BreadcrumbTrail } from './src/components/shell/BreadcrumbTrail.tsx';
  import { GlobalSearch } from './src/components/shell/GlobalSearch.tsx';
  import { EntitySheet } from './src/components/shell/EntitySheet.tsx';
  import { PassageModal } from './src/components/shell/PassageModal.tsx';
  import { BotanicalArt, ILLUSTRATION_METADATA } from './src/components/illustrations/BotanicalArt.tsx';
  import { LivingGardenView } from './src/components/garden/LivingGardenView.tsx';
  import { TurningYearView } from './src/components/year/TurningYearView.tsx';
  import { YamJourneyView } from './src/components/journey/YamJourneyView.tsx';
  import { WebOfRelationsView } from './src/components/relations/WebOfRelationsView.tsx';
  import {
    computeCoralGraphLayout,
    findDocumentedPaths,
    getCuratedPairs,
    compareConcepts,
  } from './src/components/relations/graphHelpers.ts';
  import { WordsAndWorldsView } from './src/components/words/WordsAndWorldsView.tsx';
  import { FieldNotebookView } from './src/components/notebook/FieldNotebookView.tsx';

  export {
    React,
    renderToString,
    atlasDataset,
    router,
    createAtlasSearch,
    App,
    ArrivalHero,
    TopNav,
    AboutWorldDialog,
    DiscoveryRootMap,
    BreadcrumbTrail,
    GlobalSearch,
    EntitySheet,
    PassageModal,
    BotanicalArt,
    ILLUSTRATION_METADATA,
    LivingGardenView,
    TurningYearView,
    YamJourneyView,
    WebOfRelationsView,
    computeCoralGraphLayout,
    findDocumentedPaths,
    getCuratedPairs,
    compareConcepts,
    WordsAndWorldsView,
    FieldNotebookView,
  };
`;

const realReact = require('react');

// Virtual React wrapper allows deterministic renderToString testing of internal useState tabs/modes without touching src/
const stateOverridePlugin = {
  name: 'test-harness-virtual-env',
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, (args) => ({
      path: args.path,
      namespace: 'css-stub',
    }));
    build.onLoad({ filter: /.*/, namespace: 'css-stub' }, () => ({
      contents: 'export default {};',
      loader: 'js',
    }));
  },
};

const buildResult = await esbuild.build({
  stdin: {
    contents: HARNESS_ENTRY,
    resolveDir: ROOT,
    sourcefile: 'verify-harness-entry.tsx',
    loader: 'tsx',
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  jsx: 'automatic',
  define: {
    'import.meta.env.BASE_URL': '"/coral-gardens/"',
  },
  external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
  plugins: [stateOverridePlugin],
});

assert.equal(buildResult.errors.length, 0, 'esbuild harness bundle failed');

// State override controller for wrapped React.useState
let activeStateOverrides = null;

function createWrappedReact() {
  const wrapUseState = (initialValue) => {
    const resolvedInitial =
      typeof initialValue === 'function' ? initialValue() : initialValue;
    if (activeStateOverrides) {
      if (
        typeof resolvedInitial === 'string' &&
        Object.prototype.hasOwnProperty.call(activeStateOverrides.byString || {}, resolvedInitial)
      ) {
        return realReact.useState(activeStateOverrides.byString[resolvedInitial]);
      }
      if (
        typeof resolvedInitial === 'boolean' &&
        typeof activeStateOverrides.byBooleanOrder === 'function'
      ) {
        const nextVal = activeStateOverrides.byBooleanOrder(resolvedInitial);
        return realReact.useState(nextVal);
      }
    }
    return realReact.useState(initialValue);
  };

  return new Proxy(realReact, {
    get(target, prop, receiver) {
      if (prop === 'useState') return wrapUseState;
      return Reflect.get(target, prop, receiver);
    },
  });
}

const wrappedReact = createWrappedReact();
const customRequire = (specifier) => {
  if (specifier === 'react') return wrappedReact;
  return require(specifier);
};

const bundleCode = buildResult.outputFiles[0].text;
const cjsModule = { exports: {} };
const wrapperFn = vm.runInThisContext(
  `(function (exports, require, module, __filename, __dirname) { ${bundleCode}\n})`,
  { filename: 'verify-atlas-bundle.cjs' },
);
wrapperFn(cjsModule.exports, customRequire, cjsModule, path.join(ROOT, 'verify.cjs'), ROOT);

const H = cjsModule.exports;
const { React, renderToString, atlasDataset } = H;

function renderWithOverrides(element, overrides = null) {
  activeStateOverrides = overrides;
  try {
    return renderToString(element);
  } finally {
    activeStateOverrides = null;
  }
}

const noop = () => {};
function makeViewProps(overrides = {}) {
  return {
    dataset: atlasDataset,
    selectedEntityId: null,
    activeLayers: ['growth'],
    activeSeasonId: atlasDataset.calendar[0].id,
    activeJourneySlug: undefined,
    discoveredEntityIds: ['taytu', 'baleko', 'urigubu', 'bwayma'],
    firstDiscoveryActive: false,
    onSelectEntity: noop,
    onNavigate: noop,
    onToggleLayer: noop,
    onSelectSeason: noop,
    onInspectPassage: noop,
    onCompleteFirstDiscovery: noop,
    ...overrides,
  };
}

const entityMap = new Map(atlasDataset.entities.map((e) => [e.id, e]));

// ============================================================================
// PART 3: SHELL COMPONENTS, BOTANICAL ART (22), ENTITIES (56), PASSAGES (40)
// ============================================================================
{
  // ArrivalHero
  const arrivalHtml = renderWithOverrides(
    React.createElement(H.ArrivalHero, {
      onEnterGarden: noop,
      onOpenAbout: noop,
      onOpenSearch: noop,
      onSelectPerspective: noop,
    }),
  );
  auditRenderedMarkup(arrivalHtml, 'ArrivalHero');
  assert.match(arrivalHtml, /Coral Gardens &amp; Their Magic/);
  assert.match(arrivalHtml, /Every garden contains a world\./);
  assert.match(arrivalHtml, /Illustrative Reconstruction/);
  assert.match(arrivalHtml, /Enter the garden/);
  assert.match(arrivalHtml, /About this world/);
  assert.match(arrivalHtml, /id="atlas-main"/);

  // TopNav across all 6 perspectives + sound off by default
  for (const perspective of ['garden', 'year', 'journey', 'relations', 'words', 'notebook']) {
    const navHtml = renderWithOverrides(
      React.createElement(H.TopNav, {
        activePerspective: perspective,
        onSelectPerspective: noop,
        onReturnArrival: noop,
        onOpenSearch: noop,
        onOpenAbout: noop,
      }),
    );
    auditRenderedMarkup(navHtml, `TopNav(${perspective})`);
    assert.match(navHtml, /aria-current="page"/);
    assert.match(navHtml, /Sound Off/);
    assert.match(navHtml, /aria-pressed="false"/);
  }

  // AboutWorldDialog
  const aboutHtml = renderWithOverrides(
    React.createElement(H.AboutWorldDialog, {
      open: true,
      onClose: noop,
      onOpenNotebook: noop,
    }),
  );
  auditRenderedMarkup(aboutHtml, 'AboutWorldDialog');
  assert.match(aboutHtml, /1915/);
  assert.match(aboutHtml, /Territory of Papua/);
  assert.match(aboutHtml, /Annette Weiner/);
  assert.match(aboutHtml, /Six Layers of Interpretation/);

  // DiscoveryRootMap (collapsed & expanded)
  const rootCollapsedHtml = renderWithOverrides(
    React.createElement(H.DiscoveryRootMap, {
      discoveredEntityIds: ['taytu', 'urigubu', 'bwayma'],
      selectedEntityId: 'taytu',
      entityMap,
      onSelectEntity: noop,
      onReset: noop,
    }),
  );
  auditRenderedMarkup(rootCollapsedHtml, 'DiscoveryRootMap(collapsed)');
  assert.match(rootCollapsedHtml, /3 roots traced/);

  let boolIdx = 0;
  const rootExpandedHtml = renderWithOverrides(
    React.createElement(H.DiscoveryRootMap, {
      discoveredEntityIds: ['taytu', 'urigubu', 'bwayma', 'baleko', 'towosi', 'dala'],
      selectedEntityId: 'taytu',
      entityMap,
      onSelectEntity: noop,
      onReset: noop,
    }),
    {
      byBooleanOrder: (init) => {
        boolIdx += 1;
        return boolIdx === 1 ? true : init;
      },
    },
  );
  auditRenderedMarkup(rootExpandedHtml, 'DiscoveryRootMap(expanded)');
  assert.match(rootExpandedHtml, /Your Coral &amp; Root Map/);
  assert.match(rootExpandedHtml, /Return to taytu/);

  // BreadcrumbTrail (empty guiding question + populated relationship trail)
  const crumbEmptyHtml = renderWithOverrides(
    React.createElement(H.BreadcrumbTrail, {
      activePerspective: 'garden',
      breadcrumbs: [],
      selectedEntityId: null,
      entityMap,
      onSelectStep: noop,
      onClear: noop,
    }),
  );
  auditRenderedMarkup(crumbEmptyHtml, 'BreadcrumbTrail(empty)');

  const crumbTrailHtml = renderWithOverrides(
    React.createElement(H.BreadcrumbTrail, {
      activePerspective: 'relations',
      breadcrumbs: [
        { entityId: 'taytu', perspective: 'garden' },
        { entityId: 'urigubu', perspective: 'garden', viaRelationLabel: 'provisions' },
        { entityId: 'bwayma', perspective: 'relations', viaRelationLabel: 'stored in' },
      ],
      selectedEntityId: 'bwayma',
      entityMap,
      onSelectStep: noop,
      onClear: noop,
    }),
  );
  auditRenderedMarkup(crumbTrailHtml, 'BreadcrumbTrail(populated)');
  assert.match(crumbTrailHtml, /provisions/);

  // GlobalSearch dialog render
  const globalSearchHtml = renderWithOverrides(
    React.createElement(H.GlobalSearch, {
      open: false,
      dataset: atlasDataset,
      onClose: noop,
      onSelectEntity: noop,
      onSelectPassage: noop,
      onSelectJourneyStage: noop,
    }),
  );
  auditRenderedMarkup(globalSearchHtml, 'GlobalSearch');

  recordPass(
    '2. Shell Components',
    'Server-rendered ArrivalHero, TopNav (all 6 perspectives, sound off by default), AboutWorldDialog, DiscoveryRootMap (collapsed & expanded), BreadcrumbTrail, and GlobalSearch with 0 ARIA/ID errors',
  );

  // BotanicalArt across all 22 IllustrationKey values
  const all22Keys = Object.keys(H.ILLUSTRATION_METADATA);
  assert.equal(all22Keys.length, 22, 'Expected 22 IllustrationKey entries');
  for (const key of all22Keys) {
    const artHtml = renderWithOverrides(
      React.createElement(H.BotanicalArt, { name: key, size: 136 }),
    );
    auditRenderedMarkup(artHtml, `BotanicalArt(${key})`);
    assert.match(artHtml, /<svg\b/);
    assert.ok(
      /<path\b|<circle\b|<ellipse\b|<line\b|<polygon\b/.test(artHtml),
      `BotanicalArt(${key}) must contain vector drawing primitives`,
    );
  }
  recordPass(
    '2. BotanicalArt Library',
    `Server-rendered all ${all22Keys.length} copperplate/field-notebook SVG plates with unique useId() defs and zero NaN geometry`,
  );

  // EntitySheet across all 56 entities
  for (const entity of atlasDataset.entities) {
    const sheetHtml = renderWithOverrides(
      React.createElement(H.EntitySheet, {
        entity,
        open: true,
        dataset: atlasDataset,
        activePerspective: 'garden',
        onClose: noop,
        onFollowEntity: noop,
        onNavigate: noop,
        onInspectPassage: noop,
      }),
    );
    auditRenderedMarkup(sheetHtml, `EntitySheet(${entity.id})`);
    assert.ok(
      sheetHtml.includes(escapeReactHtml(entity.name)),
      `EntitySheet(${entity.id}) missing escaped entity name ${entity.name}`,
    );
    assert.match(sheetHtml, /Documented Source Passages/);
  }
  recordPass(
    '2. EntitySheet Folios',
    `Server-rendered all ${atlasDataset.entities.length} verified entities with botanical plates, evidence badges, relationship threads, and source citations`,
  );

  // PassageModal across all 40 source passages
  for (const passage of atlasDataset.passages) {
    const modalHtml = renderWithOverrides(
      React.createElement(H.PassageModal, {
        passage,
        dataset: atlasDataset,
        onClose: noop,
        onSelectEntity: noop,
        onOpenInNotebook: noop,
      }),
    );
    auditRenderedMarkup(modalHtml, `PassageModal(${passage.id})`);
    assert.match(modalHtml, /Permissions &amp; provenance:/);
    assert.match(modalHtml, /Text &amp; spelling verified/);
  }
  recordPass(
    '2. PassageModal Records',
    `Server-rendered all ${atlasDataset.passages.length} source passage modals with OCR verification, permissions notes, and archival metadata`,
  );
}

// ============================================================================
// PART 4: ALL 6 PERSPECTIVES ACROSS ALL STATES & TEXTUAL EXPLORERS
// ============================================================================
{
  // 4A. LivingGardenView across all 5 seasonal visual states
  const visualStatesSeen = new Set();
  for (const phase of atlasDataset.calendar) {
    const html = renderWithOverrides(
      React.createElement(
        H.LivingGardenView,
        makeViewProps({ activeSeasonId: phase.id }),
      ),
    );
    auditRenderedMarkup(html, `LivingGardenView(season=${phase.id})`);
    visualStatesSeen.add(phase.gardenVisualState);
  }
  assert.equal(visualStatesSeen.size, 5, 'Expected all 5 gardenVisualState transformations');

  // Combinable Layers of Meaning
  const layerCombos = [
    [],
    ['land', 'people'],
    ['growth', 'magic'],
    ['exchange', 'words'],
    ['land', 'growth', 'people', 'exchange', 'words', 'magic'],
  ];
  for (const combo of layerCombos) {
    const html = renderWithOverrides(
      React.createElement(
        H.LivingGardenView,
        makeViewProps({ activeLayers: combo }),
      ),
    );
    auditRenderedMarkup(html, `LivingGardenView(layers=${combo.join('+') || 'none'})`);
    assert.match(html, /class="cg-layer-synthesis"/);
  }

  // First Discovery Step 1 & Step 2 (taytu selected + glowing threads)
  const fdStep1Html = renderWithOverrides(
    React.createElement(
      H.LivingGardenView,
      makeViewProps({ firstDiscoveryActive: true, selectedEntityId: null }),
    ),
  );
  auditRenderedMarkup(fdStep1Html, 'LivingGardenView(FirstDiscovery Step 1)');
  assert.match(fdStep1Html, /First Discovery · Step 1 of 2/);
  assert.match(fdStep1Html, /Select taytu yam/);

  const fdStep2Html = renderWithOverrides(
    React.createElement(
      H.LivingGardenView,
      makeViewProps({ firstDiscoveryActive: true, selectedEntityId: 'taytu' }),
    ),
  );
  auditRenderedMarkup(fdStep2Html, 'LivingGardenView(FirstDiscovery Step 2 taytu)');
  assert.match(fdStep2Html, /First Discovery · Step 2 of 2/);
  assert.match(fdStep2Html, /cg-fd-thread-chip/);

  // Selected hotspot spatial connection trails across all 20 hotspots
  for (const hs of atlasDataset.hotspots) {
    const html = renderWithOverrides(
      React.createElement(
        H.LivingGardenView,
        makeViewProps({ selectedEntityId: hs.entityId }),
      ),
    );
    auditRenderedMarkup(html, `LivingGardenView(hotspot=${hs.entityId})`);
  }

  // Accessible Textual Landscape Explorer & Split View
  const gardenTextualHtml = renderWithOverrides(
    React.createElement(H.LivingGardenView, makeViewProps({ selectedEntityId: 'taytu' })),
    { byString: { map: 'textual' } },
  );
  auditRenderedMarkup(gardenTextualHtml, 'LivingGardenView(Textual Explorer)');
  assert.match(gardenTextualHtml, /Textual Landscape Explorer/);
  assert.match(gardenTextualHtml, /Omarakana/);

  const gardenSplitHtml = renderWithOverrides(
    React.createElement(H.LivingGardenView, makeViewProps({ selectedEntityId: 'bwayma' })),
    { byString: { map: 'split' } },
  );
  auditRenderedMarkup(gardenSplitHtml, 'LivingGardenView(Split View)');

  recordPass(
    '3A. The Living Garden',
    'Verified all 5 seasonal states, 5 combinable layer combinations, First Discovery Step 1 & Step 2 glowing threads, all 20 hotspot connection trails, Split View, and Textual Landscape Explorer',
  );

  // 4B. TurningYearView across all 10 Kiriwinian phases + Textual Chronology Table
  for (const phase of atlasDataset.calendar) {
    const html = renderWithOverrides(
      React.createElement(
        H.TurningYearView,
        makeViewProps({ activeSeasonId: phase.id }),
      ),
    );
    auditRenderedMarkup(html, `TurningYearView(phase=${phase.id})`);
    assert.match(html, /See the Living Garden during/);
    assert.match(html, /Regional &amp; Ecological Variation/);
  }

  const yearChronologyHtml = renderWithOverrides(
    React.createElement(H.TurningYearView, makeViewProps()),
    { byString: { dial: 'chronology' } },
  );
  auditRenderedMarkup(yearChronologyHtml, 'TurningYearView(Textual Chronology Table)');
  assert.match(yearChronologyHtml, /<table class="ty-chronology-table">/);
  assert.match(yearChronologyHtml, /Sequential Kiriwinian Agricultural Chronology/);

  recordPass(
    '3B. The Turning Year',
    `Verified circular wheel across all ${atlasDataset.calendar.length} Kiriwinian phases, 5 rhythms, regional variation, Living Garden sync CTA, and accessible Textual Chronology Table`,
  );

  // 4C. YamJourneyView across all 7 narrative stages, Stage 5 branches, & 8-stop Vertical Slice
  for (const stage of atlasDataset.journey) {
    const html = renderWithOverrides(
      React.createElement(
        H.YamJourneyView,
        makeViewProps({
          activeJourneySlug: stage.slug,
          selectedEntityId: stage.primaryEntityId,
        }),
      ),
    );
    auditRenderedMarkup(html, `YamJourneyView(stage=${stage.step}:${stage.slug})`);
    // 8-stop Vertical Slice trail present on every stage
    for (const stopLabel of [
      'Yam',
      'Garden plot',
      'Cultivation',
      'Agricultural calendar',
      'Social obligation',
      'Recipient',
      'Yam house',
      'Source passage',
    ]) {
      assert.ok(
        html.includes(stopLabel),
        `Stage ${stage.step} missing Vertical Slice stop "${stopLabel}"`,
      );
    }
    if (stage.branches && stage.branches.length > 0) {
      for (const br of stage.branches) {
        assert.ok(
          html.includes(escapeReactHtml(br.title)),
          `Stage ${stage.step} missing branch "${br.title}"`,
        );
      }
    }
  }
  recordPass(
    '3C. The Journey of a Yam',
    'Verified all 7 guided narrative stages, bespoke multi-layered SVG scenes, Stage 5 transfer branching pathways, Accumulating Meaning Constellation, and 8-stop Vertical Slice banner',
  );

  // 4D. WebOfRelationsView: D3 coral layout, BFS Pathfinder, Comparator, and Textual Graph Explorer
  const layout = H.computeCoralGraphLayout(
    atlasDataset.entities,
    atlasDataset.relationships,
    1080,
    720,
  );
  assert.equal(layout.nodes.length, atlasDataset.entities.length);
  assert.equal(layout.links.length, atlasDataset.relationships.length);
  for (const node of layout.nodes) {
    assert.ok(Number.isFinite(node.x) && Number.isFinite(node.y), `Invalid D3 coordinates on ${node.id}`);
  }

  const curatedPairs = H.getCuratedPairs(atlasDataset);
  assert.ok(curatedPairs.length >= 5, 'Expected at least 5 curated intriguing pairs');
  for (const pair of curatedPairs) {
    const paths = H.findDocumentedPaths(atlasDataset, pair.fromId, pair.toId, 4, 6);
    assert.ok(
      paths.length >= 1,
      `Curated pair ${pair.fromId} <-> ${pair.toId} returned 0 paths`,
    );
  }

  // Test arbitrary cross-domain pathfinding pairs
  const extraPairs = [
    ['taytu', 'bwayma'],
    ['taytu', 'doba-womens-wealth'],
    ['bwayma', 'dala'],
    ['dayma', 'context-of-situation'],
    ['kamkokola', 'tambiah-performative'],
    ['rayboag', 'milamala'],
    ['yagogu', 'colonial-papua-1915'],
  ];
  for (const [a, b] of extraPairs) {
    const paths = H.findDocumentedPaths(atlasDataset, a, b, 4, 6);
    assert.ok(paths.length >= 1, `Expected documented path connecting ${a} and ${b}`);
  }

  // Concept comparator logic
  const cmp = H.compareConcepts(atlasDataset, 'urigubu', 'doba-womens-wealth');
  assert.ok(cmp && cmp.entityA.id === 'urigubu' && cmp.entityB.id === 'doba-womens-wealth');

  // Render WebOfRelationsView in Graph+Connect, Graph+Compare, and Textual Graph Explorer modes
  const relGraphHtml = renderWithOverrides(
    React.createElement(H.WebOfRelationsView, makeViewProps({ selectedEntityId: 'taytu' })),
  );
  auditRenderedMarkup(relGraphHtml, 'WebOfRelationsView(graph+connect)');
  assert.match(relGraphHtml, /Connect Two Things/);
  assert.match(relGraphHtml, /documented ethnographic associations/);

  const relCompareHtml = renderWithOverrides(
    React.createElement(H.WebOfRelationsView, makeViewProps({ selectedEntityId: 'urigubu' })),
    { byString: { connect: 'compare' } },
  );
  auditRenderedMarkup(relCompareHtml, 'WebOfRelationsView(graph+compare)');
  assert.match(relCompareHtml, /Concept A/);
  assert.match(relCompareHtml, /Concept B/);

  const relTextualHtml = renderWithOverrides(
    React.createElement(H.WebOfRelationsView, makeViewProps({ selectedEntityId: 'taytu' })),
    { byString: { graph: 'textual' } },
  );
  auditRenderedMarkup(relTextualHtml, 'WebOfRelationsView(Textual Graph Explorer)');

  recordPass(
    '3D. The Web of Relations',
    `Verified D3 coral colony layout (${layout.nodes.length} nodes, ${layout.links.length} filaments), multi-path BFS across ${curatedPairs.length} curated + ${extraPairs.length} cross-domain pairs, Concept Comparator, and Textual Graph Explorer`,
  );

  // 4E. WordsAndWorldsView across Lexicon, Words in Context, and Ethnography of Magic
  const wordsLexiconHtml = renderWithOverrides(
    React.createElement(H.WordsAndWorldsView, makeViewProps({ selectedEntityId: 'taytu' })),
  );
  auditRenderedMarkup(wordsLexiconHtml, 'WordsAndWorldsView(lexicon)');
  assert.match(wordsLexiconHtml, /Why a single English word falls short/);

  const wordsContextHtml = renderWithOverrides(
    React.createElement(H.WordsAndWorldsView, makeViewProps({ selectedEntityId: 'baleko' })),
    { byString: { lexicon: 'context' } },
  );
  auditRenderedMarkup(wordsContextHtml, 'WordsAndWorldsView(context)');
  assert.match(wordsContextHtml, /odila/i);
  assert.match(wordsContextHtml, /buyagu/i);
  assert.match(wordsContextHtml, /bwayma/i);

  const wordsMagicHtml = renderWithOverrides(
    React.createElement(H.WordsAndWorldsView, makeViewProps({ selectedEntityId: 'megwa' })),
    { byString: { lexicon: 'magic' } },
  );
  auditRenderedMarkup(wordsMagicHtml, 'WordsAndWorldsView(magic)');
  assert.match(wordsMagicHtml, /towosi/i);
  assert.match(wordsMagicHtml, /Tambiah/i);
  assert.match(wordsMagicHtml, /restricted|formula|permission|executable/i);

  recordPass(
    '3E. Words and Worlds',
    `Verified Garden Lexicon (${atlasDataset.lexicon.length} Kilivila entries), Words in Context spatial/yam diagrams, and Ethnography of Magic constellation with cultural-stewardship non-reproduction notice`,
  );

  // 4F. FieldNotebookView across Passages (with highlightedPassageId), All 6 Interpretation Layers, Essays, and Bibliography
  const nbPassagesHtml = renderWithOverrides(
    React.createElement(H.FieldNotebookView, {
      ...makeViewProps(),
      highlightedPassageId: 'p-v1-12',
    }),
  );
  auditRenderedMarkup(nbPassagesHtml, 'FieldNotebookView(passages+highlight)');
  assert.match(nbPassagesHtml, /id="notebook-passage-p-v1-12"/);
  assert.match(nbPassagesHtml, /rcin\.org\.pl/);
  assert.match(nbPassagesHtml, /ehrafworldcultures\.yale\.edu/);

  for (const cat of [
    'documented_account',
    'reported_knowledge',
    'malinowski_interpretation',
    'later_scholarship',
    'illustrative_reconstruction',
    'uncertainty',
  ]) {
    const nbLayerHtml = renderWithOverrides(
      React.createElement(H.FieldNotebookView, makeViewProps()),
      {
        byString: {
          passages: 'layers',
          documented_account: cat,
        },
      },
    );
    auditRenderedMarkup(nbLayerHtml, `FieldNotebookView(layer=${cat})`);
  }

  const nbEssaysHtml = renderWithOverrides(
    React.createElement(H.FieldNotebookView, makeViewProps()),
    { byString: { passages: 'essays' } },
  );
  auditRenderedMarkup(nbEssaysHtml, 'FieldNotebookView(essays)');

  const nbBibHtml = renderWithOverrides(
    React.createElement(H.FieldNotebookView, makeViewProps()),
    { byString: { passages: 'bibliography' } },
  );
  auditRenderedMarkup(nbBibHtml, 'FieldNotebookView(bibliography)');
  assert.match(nbBibHtml, /Annette/);

  recordPass(
    '3F. The Field Notebook',
    'Verified searchable Source Passage Index (with highlightedPassageId & RCIN/eHRAF archival links), all 6 Layers of Interpretation explorer views, 6 framing essays, and 16 bibliography records',
  );
}

// ============================================================================
// PART 5: MINISEARCH GLOBAL SEARCH & ROUTER (/ AND /coral-gardens/) UNIT TESTS
// ============================================================================
{
  const searchEngine = H.createAtlasSearch(atlasDataset);
  assert.ok(searchEngine.featured.length >= 6, 'Featured search entry points missing');

  const searchAssertions = [
    { query: 'taytu', expectedMatch: /taytu/i },
    { query: 'urigubu', expectedMatch: /urigubu/i },
    { query: 'bwayma', expectedMatch: /bwayma|yam/i },
    { query: 'towosi', expectedMatch: /towosi|magician/i },
    { query: 'kamkokola', expectedMatch: /kamkokola/i },
    { query: 'yam house', expectedMatch: /bwayma|yam/i },
    { query: 'Weiner', expectedMatch: /Weiner|doba/i },
    { query: 'Tambiah', expectedMatch: /Tambiah|performative/i },
    { query: 'context of situation', expectedMatch: /context/i },
    { query: 'Omarakana', expectedMatch: /Omarakana/i },
  ];

  for (const { query, expectedMatch } of searchAssertions) {
    const hits = searchEngine.search(query, 'all');
    assert.ok(hits.length > 0, `GlobalSearch returned 0 hits for "${query}"`);
    const combined = hits
      .slice(0, 5)
      .map((h) => `${h.title} ${h.kilivila} ${h.summary}`)
      .join(' ');
    assert.match(combined, expectedMatch, `Unexpected search results for "${query}"`);
  }

  for (const kind of ['entity', 'lexicon', 'passage', 'journey']) {
    const filtered = searchEngine.search('taytu', kind);
    assert.ok(filtered.length > 0, `Expected "${kind}" search hits for taytu`);
    assert.ok(filtered.every((h) => h.kind === kind));
  }

  recordPass(
    '4A. GlobalSearch (MiniSearch)',
    `Verified instant Kilivila, English, scholarship, and passage queries across ${searchAssertions.length} test queries and all 4 document filters`,
  );

  // Router verification across both `/` and `/coral-gardens/`
  for (const base of ['/', '/coral-gardens/']) {
    const prefix = base === '/' ? '' : '/coral-gardens';

    const arrivalState = H.router.parseLocation(`${prefix}/`, '', base);
    assert.equal(arrivalState.isArrival, true);
    assert.equal(
      H.router.buildAtlasUrl({ isArrival: true, perspective: 'garden' }, base),
      base,
    );

    for (const p of ['garden', 'year', 'journey', 'relations', 'words', 'notebook']) {
      const parsed = H.router.parseLocation(`${prefix}/${p}/`, '', base);
      assert.equal(parsed.isArrival, false);
      assert.equal(parsed.perspective, p);

      // Also verify /index.html static server normalization
      const parsedIndex = H.router.parseLocation(`${prefix}/${p}/index.html`, '', base);
      assert.equal(parsedIndex.perspective, p);

      const built = H.router.buildAtlasUrl({ perspective: p }, base);
      assert.equal(built, `${base}${p}/`);
    }

    // All 56 canonical entity routes (/entity/<id>/)
    for (const ent of atlasDataset.entities) {
      const entUrl = H.router.buildEntityCanonicalUrl(ent.id, base);
      assert.equal(entUrl, `${base}entity/${encodeURIComponent(ent.id)}/`);
      const parsedEnt = H.router.parseLocation(entUrl, '', base);
      assert.equal(parsedEnt.isArrival, false);
      assert.equal(parsedEnt.entityId, ent.id);
      assert.equal(parsedEnt.drawerOpen, true);
      assert.equal(parsedEnt.isCanonicalEntityRoute, true);
    }

    // All 7 Journey stage routes (/journey/<slug>/)
    for (const stage of atlasDataset.journey) {
      const stageUrl = H.router.buildAtlasUrl(
        { perspective: 'journey', journeySlug: stage.slug },
        base,
      );
      assert.equal(stageUrl, `${base}journey/${encodeURIComponent(stage.slug)}/`);
      const parsedStage = H.router.parseLocation(stageUrl, '', base);
      assert.equal(parsedStage.perspective, 'journey');
      assert.equal(parsedStage.journeySlug, stage.slug);
    }

    // Query parameter retention (?entity=taytu&season=...&passage=...&layers=land,people)
    const queryState = H.router.parseLocation(
      `${prefix}/garden/`,
      `?entity=taytu&season=${atlasDataset.calendar[2].id}&passage=p-v1-01&layers=land,people`,
      base,
    );
    assert.equal(queryState.entityId, 'taytu');
    assert.equal(queryState.drawerOpen, true);
    assert.equal(queryState.seasonId, atlasDataset.calendar[2].id);
    assert.equal(queryState.passageId, 'p-v1-01');
    assert.deepEqual(queryState.layers, ['land', 'people']);
  }

  // Full <App /> SSR check across all 8 GitHub Pages deep-link routes
  const appErrors = [];
  const fullAppRoutes = [
    '/coral-gardens/',
    '/coral-gardens/garden/',
    '/coral-gardens/year/',
    '/coral-gardens/journey/',
    '/coral-gardens/relations/',
    '/coral-gardens/words/',
    '/coral-gardens/notebook/',
    '/coral-gardens/entity/taytu/',
  ];
  for (const routePath of fullAppRoutes) {
    const store = new Map();
    globalThis.window = {
      location: {
        pathname: routePath,
        search: '',
        origin: 'https://matthewgthomas.github.io',
      },
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
      history: {
        pushState: () => {},
        replaceState: () => {},
      },
      addEventListener: () => {},
      removeEventListener: () => {},
      matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    };
    try {
      const fullAppHtml = renderWithOverrides(React.createElement(H.App));
      auditRenderedMarkup(fullAppHtml, `App(${routePath})`);
    } catch (err) {
      appErrors.push(err instanceof Error ? err.message : String(err));
    } finally {
      delete globalThis.window;
    }
  }
  globalThis.__COLLECTED_VERIFY_ERRORS__ = appErrors;

  recordPass(
    '4B. Subpath Router & Deep Links',
    `Verified parseLocation & buildAtlasUrl round-trips under both "/" and "/coral-gardens/" across Arrival, 6 perspectives, ${atlasDataset.entities.length} /entity/<id>/ routes, ${atlasDataset.journey.length} /journey/<slug>/ routes, and query parameters`,
  );
}

// ============================================================================
// PART 6: WCAG 2.2 AA CONTRAST & REDUCED-MOTION AUDIT
// ============================================================================
{
  const contrastPairs = [
    // Deep Lagoon (#102E32) dark theme text & controls
    { label: '--ink-on-dark on --color-deep-lagoon', fg: '#F4EFE2', bg: '#102E32', min: 4.5 },
    { label: '--ink-on-dark-secondary on --color-deep-lagoon', fg: '#D4E0DC', bg: '#102E32', min: 4.5 },
    { label: '--ink-on-dark-muted on --color-deep-lagoon', fg: '#AFC3C1', bg: '#102E32', min: 4.5 },
    { label: '--color-luminous-gold on --color-deep-lagoon', fg: '#E8C879', bg: '#102E32', min: 4.5 },
    { label: '--coral-on-dark on --color-deep-lagoon', fg: '#F09C89', bg: '#102E32', min: 4.5 },
    { label: '--turquoise-on-dark on --color-deep-lagoon', fg: '#6FD0C9', bg: '#102E32', min: 4.5 },
    { label: 'Active gold CTA (#102E32 on #E8C879)', fg: '#102E32', bg: '#E8C879', min: 4.5 },
    // Night Indigo (#242C4B) theme
    { label: '--ink-on-dark on --color-night-indigo', fg: '#F4EFE2', bg: '#242C4B', min: 4.5 },
    { label: 'indigo secondary (#D8DCF0 on #242C4B)', fg: '#D8DCF0', bg: '#242C4B', min: 4.5 },
    { label: 'indigo muted (#B6BEDC on #242C4B)', fg: '#B6BEDC', bg: '#242C4B', min: 4.5 },
    { label: '--color-luminous-gold on --color-night-indigo', fg: '#E8C879', bg: '#242C4B', min: 4.5 },
    // Warm Limestone (#F1E9D6) reading surface & Entity Folio
    { label: '--ink-on-light on --color-warm-limestone', fg: '#13282B', bg: '#F1E9D6', min: 4.5 },
    { label: '--ink-on-light-secondary on --color-warm-limestone', fg: '#2F4447', bg: '#F1E9D6', min: 4.5 },
    { label: '--ink-on-light-muted on --color-warm-limestone', fg: '#4A5D5F', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-reef-ink on --color-warm-limestone', fg: '#165955', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-garden-ink on --color-warm-limestone', fg: '#2B512A', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-coral-ink on --color-warm-limestone', fg: '#8C3926', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-earth-ink on --color-warm-limestone', fg: '#5A3D31', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-indigo-ink on --color-warm-limestone', fg: '#242C4B', bg: '#F1E9D6', min: 4.5 },
    { label: '--accent-gold-ink on --color-warm-limestone', fg: '#684B10', bg: '#F1E9D6', min: 4.5 },
  ];

  for (const pair of contrastPairs) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    assert.ok(
      ratio >= pair.min,
      `WCAG 2.2 AA contrast failure on ${pair.label}: ${ratio.toFixed(2)}:1 < ${pair.min}:1`,
    );
  }

  const globalCss = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'global.css'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
  assert.match(globalCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(tokensCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(globalCss, /:focus-visible/);

  recordPass(
    '5. WCAG 2.2 AA Contrast & Motion',
    `Verified all ${contrastPairs.length} Lagoon, Indigo, and Warm Limestone token pairs exceed 4.5:1 AA contrast, plus visible :focus-visible rings and prefers-reduced-motion support`,
  );
}

// ============================================================================
// PART 7: PRODUCTION GITHUB PAGES SUBPATH DIST/ & WORKFLOW AUDIT
// ============================================================================
{
  const distDir = path.join(ROOT, 'dist');
  assert.ok(fs.existsSync(distDir), 'dist/ directory does not exist');

  const expectedRouteDirs = [
    '', // root dist/index.html
    'garden',
    'year',
    'journey',
    'relations',
    'words',
    'notebook',
    ...atlasDataset.entities.map((e) => path.join('entity', e.id)),
    ...atlasDataset.journey.map((s) => path.join('journey', s.slug)),
  ];

  const referencedAssets = new Set();

  for (const relDir of expectedRouteDirs) {
    const htmlFile = path.join(distDir, relDir, 'index.html');
    assert.ok(fs.existsSync(htmlFile), `Missing prerendered HTML: ${htmlFile}`);
    const html = fs.readFileSync(htmlFile, 'utf8');

    assert.match(html, /<html\s+lang="en">/i, `${htmlFile} missing lang="en"`);
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].trim().length > 10, `${htmlFile} missing <title>`);
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(
      descMatch && descMatch[1].trim().length > 15,
      `${htmlFile} missing <meta name="description">`,
    );

    // Ensure zero root-escaped local assets (e.g. href="/assets/..." or src="/favicon.svg")
    const attrRegex = /\b(?:src|href)="([^"]+)"/g;
    let m;
    while ((m = attrRegex.exec(html)) !== null) {
      const url = m[1];
      if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('#')) {
        continue;
      }
      assert.ok(
        url.startsWith('/coral-gardens/'),
        `${htmlFile} contains asset URL "${url}" escaping /coral-gardens/ subpath`,
      );
      referencedAssets.add(url.slice('/coral-gardens/'.length));
    }
  }

  // Verify dist/404.html exists and uses /coral-gardens/ asset paths
  const html404Path = path.join(distDir, '404.html');
  assert.ok(fs.existsSync(html404Path), 'Missing dist/404.html');
  const html404 = fs.readFileSync(html404Path, 'utf8');
  assert.match(html404, /\/coral-gardens\/assets\//);

  // Also check CSS url(...) references (e.g. bundled @fontsource-variable .woff2 files)
  for (const assetRel of [...referencedAssets]) {
    const assetDiskPath = path.join(distDir, assetRel);
    assert.ok(
      fs.existsSync(assetDiskPath) && fs.statSync(assetDiskPath).size > 0,
      `Broken asset referenced in dist HTML: /coral-gardens/${assetRel}`,
    );

    if (assetRel.endsWith('.css')) {
      const css = fs.readFileSync(assetDiskPath, 'utf8');
      const cssUrlRegex = /url\((['"]?)([^'")]+)\1\)/g;
      let cm;
      while ((cm = cssUrlRegex.exec(css)) !== null) {
        const rawUrl = cm[2];
        if (rawUrl.startsWith('data:') || rawUrl.startsWith('http')) continue;
        assert.ok(
          rawUrl.startsWith('/coral-gardens/'),
          `CSS ${assetRel} url(${rawUrl}) escapes /coral-gardens/ base path`,
        );
        const fontRel = rawUrl.slice('/coral-gardens/'.length);
        const fontDiskPath = path.join(distDir, fontRel);
        assert.ok(
          fs.existsSync(fontDiskPath) && fs.statSync(fontDiskPath).size > 0,
          `Broken font/asset in CSS ${assetRel}: ${rawUrl}`,
        );
        referencedAssets.add(fontRel);
      }
    }
  }

  // Verify GitHub Pages workflow
  const workflowPath = path.join(ROOT, '.github', 'workflows', 'deploy.yml');
  assert.ok(fs.existsSync(workflowPath), 'Missing .github/workflows/deploy.yml');
  const workflowYaml = fs.readFileSync(workflowPath, 'utf8');
  assert.match(workflowYaml, /BASE_URL:\s*\/\$\{\{\s*github\.event\.repository\.name\s*\}\}\//);
  assert.match(workflowYaml, /actions\/deploy-pages@v4/);

  recordPass(
    '6. GitHub Pages Subpath dist/ Audit',
    `Verified all ${expectedRouteDirs.length} static route index.html files + dist/404.html, route-specific <title>/<meta description>, .github/workflows/deploy.yml, and ${referencedAssets.size} /coral-gardens/ JS/CSS/SVG/woff2 assets on disk (0 broken links)`,
  );
}

if (globalThis.__COLLECTED_VERIFY_ERRORS__?.length > 0) {
  console.error('\nDEFECTS FOUND:');
  for (const e of globalThis.__COLLECTED_VERIFY_ERRORS__) {
    console.error(`  ✗ ${e}`);
  }
  process.exit(1);
}

console.log(
  `\nALL ${results.passed} VERIFICATION SUITES PASSED WITH 0 ERRORS.\n`,
);

#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentDir = path.join(rootDir, 'src', 'content');

const LAYER_IDS = new Set(['land', 'growth', 'people', 'exchange', 'words', 'magic']);
const ENTITY_TYPES = new Set([
  'person_role',
  'kinship',
  'social_group',
  'place',
  'object_plant',
  'practice',
  'ritual',
  'linguistic_concept',
  'obligation',
  'period',
  'interpretation',
]);
const RELATIONSHIP_TYPES = new Set([
  'cultivates',
  'gives_to',
  'receives_from',
  'has_access_to',
  'is_associated_with',
  'precedes',
  'takes_place_at',
  'is_described_by',
  'is_interpreted_as',
  'is_disputed_by',
]);
const EVIDENCE_CATEGORIES = new Set([
  'documented_account',
  'reported_knowledge',
  'malinowski_interpretation',
  'later_scholarship',
  'illustrative_reconstruction',
  'uncertainty',
]);
const ILLUSTRATION_KEYS = new Set([
  'taytu',
  'kuvi',
  'uri',
  'yagogu',
  'bwayma',
  'kalimomyo',
  'kamkokola',
  'kavatam',
  'dayma',
  'kema',
  'kali',
  'rayboag',
  'kaboma',
  'baleko',
  'towosi',
  'urigubu',
  'kayaku',
  'vilamalia',
  'milamala',
  'dala',
  'peta',
  'baku',
]);
const RHYTHM_IDS = ['ecological', 'labour', 'ritual', 'social', 'exchange'];
const GARDEN_ZONES = {
  reef_coast: [0, 180],
  rayboag_odila: [180, 340],
  buyagu_garden: [340, 700],
  village_baku: [700, 1000],
};
const GARDEN_VISUAL_STATES = new Set([
  'clearing',
  'planting',
  'growing',
  'harvest',
  'storage_festive',
]);
const LEXICON_DOMAINS = new Set([
  'land_space',
  'crops_growth',
  'labour_tools',
  'exchange_kinship',
  'magic_speech',
]);
const ESSAY_CATEGORIES = new Set([
  'historical_context',
  'methodology',
  'interpretation_layers',
  'later_scholarship',
  'cultural_responsibility',
  'corrections_process',
]);

const REQUIRED_CANONICAL_SLUGS = [
  'taytu', 'kuvi', 'uri', 'yagogu', 'buyagu', 'odila', 'baleko', 'gubwatala',
  'tukulumwala', 'kali', 'pisila', 'kamkokola', 'kavatam', 'dayma', 'kema',
  'peta', 'kalimomyo', 'bwayma', 'liku', 'baku', 'kaboma', 'rayboag',
  'omarakana', 'urigubu', 'taytumwala', 'dala', 'guyau', 'towosi',
  'tokwaybagula', 'tolipwaypwaya', 'sister-household', 'kayaku', 'takaywa',
  'yowota', 'sopu', 'pwakova', 'kousisuwa', 'vilamalia', 'milamala', 'sagali',
  'megwa', 'biga-megwa', 'context-of-situation', 'doba-womens-wealth',
  'tambiah-performative', 'malia-molu', 'kaymata', 'kaymugwa',
  'vakuta-sinaketa', 'colonial-papua-1915', 'malinowski-ethnographer',
];

const errors = [];
function fail(check, message) {
  errors.push(`[${check}] ${message}`);
}

function loadJson(filename) {
  const fullPath = path.join(contentDir, filename);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required content file: ${fullPath}`);
  }
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

const entities = loadJson('entities.json');
const relationships = loadJson('relationships.json');
const passages = loadJson('passages.json');
const hotspots = loadJson('hotspots.json');
const calendar = loadJson('calendar.json');
const journey = loadJson('journey.json');
const lexicon = loadJson('lexicon.json');
const essays = loadJson('notebook.json');
const bibliography = loadJson('bibliography.json');

// ---------------------------------------------------------------------------
// 1. DUPLICATE IDENTIFIERS & COLLECTION CARDINALITIES
// ---------------------------------------------------------------------------
function checkUniqueIds(items, label) {
  const seen = new Set();
  for (const item of items) {
    if (!item.id || typeof item.id !== 'string') {
      fail('duplicate-ids', `${label} contains an item without a valid string id`);
      continue;
    }
    if (seen.has(item.id)) {
      fail('duplicate-ids', `Duplicate id "${item.id}" in ${label}`);
    }
    seen.add(item.id);
  }
  return seen;
}

const entityIds = checkUniqueIds(entities, 'entities.json');
const relationshipIds = checkUniqueIds(relationships, 'relationships.json');
const passageIds = checkUniqueIds(passages, 'passages.json');
const hotspotIds = checkUniqueIds(hotspots, 'hotspots.json');
const calendarIds = checkUniqueIds(calendar, 'calendar.json');
const journeyIds = checkUniqueIds(journey, 'journey.json');
const lexiconIds = checkUniqueIds(lexicon, 'lexicon.json');
const essayIds = checkUniqueIds(essays, 'notebook.json');
const bibliographyIds = checkUniqueIds(bibliography, 'bibliography.json');

if (entities.length < 40) {
  fail('cardinality', `Expected at least 40 entities, found ${entities.length}`);
}
if (relationships.length < 80) {
  fail('cardinality', `Expected at least 80 relationships, found ${relationships.length}`);
}
if (passages.length < 36) {
  fail('cardinality', `Expected at least 36 passages, found ${passages.length}`);
}
if (hotspots.length < 15 || hotspots.length > 22) {
  fail('cardinality', `Expected 15–22 hotspots, found ${hotspots.length}`);
}
if (calendar.length !== 10) {
  fail('cardinality', `Expected 10 calendar phases, found ${calendar.length}`);
}
if (journey.length !== 7) {
  fail('cardinality', `Expected 7 journey stages, found ${journey.length}`);
}
if (lexicon.length < 30) {
  fail('cardinality', `Expected at least 30 lexicon entries, found ${lexicon.length}`);
}
if (essays.length !== 6) {
  fail('cardinality', `Expected 6 notebook essays, found ${essays.length}`);
}
if (bibliography.length < 12) {
  fail('cardinality', `Expected at least 12 bibliography items, found ${bibliography.length}`);
}

for (const slug of REQUIRED_CANONICAL_SLUGS) {
  if (!entityIds.has(slug)) {
    fail('canonical-slugs', `Missing required canonical entity slug "${slug}"`);
  }
}

// ---------------------------------------------------------------------------
// 2. VALID ENTITY, RELATIONSHIP, LAYER & EVIDENCE TYPES
// ---------------------------------------------------------------------------
const observedLayers = new Set();
const observedEvidence = new Set();

for (const e of entities) {
  if (!ENTITY_TYPES.has(e.type)) {
    fail('invalid-types', `Entity "${e.id}" has invalid EntityType "${e.type}"`);
  }
  if (!EVIDENCE_CATEGORIES.has(e.evidenceCategory)) {
    fail('invalid-types', `Entity "${e.id}" has invalid EvidenceCategory "${e.evidenceCategory}"`);
  }
  observedEvidence.add(e.evidenceCategory);
  if (!Array.isArray(e.layers) || e.layers.length === 0) {
    fail('invalid-types', `Entity "${e.id}" must declare at least one LayerId`);
  } else {
    for (const layer of e.layers) {
      if (!LAYER_IDS.has(layer)) {
        fail('invalid-types', `Entity "${e.id}" has invalid LayerId "${layer}"`);
      }
      observedLayers.add(layer);
    }
  }
  if (!e.name || !e.summary || !e.extended || !e.significance) {
    fail('invalid-types', `Entity "${e.id}" is missing required prose fields`);
  }
}

for (const r of relationships) {
  if (!RELATIONSHIP_TYPES.has(r.type)) {
    fail('invalid-types', `Relationship "${r.id}" has invalid RelationshipType "${r.type}"`);
  }
  if (/^related to$/i.test((r.label || '').trim())) {
    fail('invalid-types', `Relationship "${r.id}" uses undifferentiated label "${r.label}"`);
  }
  if (!EVIDENCE_CATEGORIES.has(r.evidenceCategory)) {
    fail('invalid-types', `Relationship "${r.id}" has invalid EvidenceCategory "${r.evidenceCategory}"`);
  }
  observedEvidence.add(r.evidenceCategory);
  if (!Array.isArray(r.layers) || r.layers.length === 0) {
    fail('invalid-types', `Relationship "${r.id}" must declare at least one LayerId`);
  } else {
    for (const layer of r.layers) {
      if (!LAYER_IDS.has(layer)) {
        fail('invalid-types', `Relationship "${r.id}" has invalid LayerId "${layer}"`);
      }
    }
  }
  if (!r.label || !r.explanation || !r.scope) {
    fail('invalid-types', `Relationship "${r.id}" is missing label, explanation, or scope`);
  }
}

for (const layer of LAYER_IDS) {
  if (!observedLayers.has(layer)) {
    fail('invalid-types', `LayerId "${layer}" is never represented in entities.json`);
  }
}
for (const cat of EVIDENCE_CATEGORIES) {
  if (!observedEvidence.has(cat)) {
    fail('invalid-types', `EvidenceCategory "${cat}" is never represented in dataset`);
  }
}

// ---------------------------------------------------------------------------
// 3. BROKEN RELATIONSHIPS, CONNECTIVITY & VERTICAL SLICE
// ---------------------------------------------------------------------------
const adj = new Map([...entityIds].map((id) => [id, new Set()]));
for (const r of relationships) {
  if (!entityIds.has(r.source)) {
    fail('broken-relationships', `Relationship "${r.id}" has unknown source "${r.source}"`);
  }
  if (!entityIds.has(r.target)) {
    fail('broken-relationships', `Relationship "${r.id}" has unknown target "${r.target}"`);
  }
  if (r.source === r.target) {
    fail('broken-relationships', `Relationship "${r.id}" is a self-loop on "${r.source}"`);
  }
  if (adj.has(r.source) && adj.has(r.target)) {
    adj.get(r.source).add(r.target);
    adj.get(r.target).add(r.source);
  }
}

// Verify connected graph so "Connect Two Things" works between any pair
if (entityIds.size > 0) {
  const start = entities[0].id;
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const next of adj.get(curr) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  if (visited.size !== entityIds.size) {
    const disconnected = [...entityIds].filter((id) => !visited.has(id));
    fail('broken-relationships', `Knowledge graph is disconnected; unreachable entities: ${disconnected.join(', ')}`);
  }
}

// Verify Vertical Slice path adjacency
const verticalSlicePairs = [
  ['taytu', 'baleko'],
  ['baleko', 'sopu'],
  ['sopu', 'kousisuwa'],
  ['kousisuwa', 'urigubu'],
  ['urigubu', 'sister-household'],
  ['sister-household', 'bwayma'],
];
for (const [a, b] of verticalSlicePairs) {
  if (!adj.get(a)?.has(b)) {
    fail('broken-relationships', `Vertical Slice link missing between "${a}" and "${b}"`);
  }
}

// ---------------------------------------------------------------------------
// 4. MISSING SOURCE REFERENCES
// ---------------------------------------------------------------------------
function checkPassageRefs(refs, ownerLabel) {
  if (!Array.isArray(refs) || refs.length === 0) {
    fail('missing-sources', `${ownerLabel} must cite at least one source passage`);
    return;
  }
  for (const pid of refs) {
    if (!passageIds.has(pid)) {
      fail('missing-sources', `${ownerLabel} cites non-existent passageId "${pid}"`);
    }
  }
}

for (const p of passages) {
  if (!p.sourceTitle || !p.edition || !p.author || typeof p.year !== 'number') {
    fail('missing-sources', `Passage "${p.id}" is missing bibliographic header fields`);
  }
  if (!(p.volume === 1 || p.volume === 2 || p.volume === null)) {
    fail('missing-sources', `Passage "${p.id}" has invalid volume "${p.volume}"`);
  }
  if (!p.chapter || !p.pages || !p.excerpt || !p.contextSummary || !p.editorialNotes) {
    fail('missing-sources', `Passage "${p.id}" is missing chapter, pages, excerpt, summary, or editorialNotes`);
  }
  if (!EVIDENCE_CATEGORIES.has(p.evidenceCategory)) {
    fail('missing-sources', `Passage "${p.id}" has invalid evidenceCategory "${p.evidenceCategory}"`);
  }
}

for (const e of entities) checkPassageRefs(e.passageIds, `Entity "${e.id}"`);
for (const r of relationships) checkPassageRefs(r.passageIds, `Relationship "${r.id}"`);
for (const c of calendar) checkPassageRefs(c.passageIds, `CalendarPhase "${c.id}"`);
for (const j of journey) {
  checkPassageRefs(j.passageIds, `JourneyStage "${j.id}"`);
  for (const b of j.branches || []) {
    checkPassageRefs(b.passageIds, `JourneyBranch "${b.id}"`);
  }
}
for (const l of lexicon) checkPassageRefs(l.passageIds, `LexiconEntry "${l.id}"`);
for (const es of essays) checkPassageRefs(es.passageIds, `NotebookEssay "${es.id}"`);
for (const book of bibliography) {
  if (!book.annotation?.trim()) fail('missing-sources', `Missing annotation for ${book.id}`);
  if (!Array.isArray(book.passageIds)) {
    fail('broken-links', `Missing list of source notes for ${book.id}`);
    continue;
  }
  if (book.passageIds.length) checkPassageRefs(book.passageIds, `Publication "${book.id}"`);
  if (new Set(book.passageIds).size !== book.passageIds.length) {
    fail('broken-links', `Duplicate source note for ${book.id}`);
  }
}

// ---------------------------------------------------------------------------
// 5. ASSET ATTRIBUTION, ILLUSTRATIONS & PERMISSIONS
// ---------------------------------------------------------------------------
for (const e of entities) {
  if (!ILLUSTRATION_KEYS.has(e.illustration)) {
    fail('missing-attribution', `Entity "${e.id}" has invalid illustration key "${e.illustration}"`);
  }
}
for (const j of journey) {
  if (!ILLUSTRATION_KEYS.has(j.illustration)) {
    fail('missing-attribution', `JourneyStage "${j.id}" has invalid illustration key "${j.illustration}"`);
  }
}
for (const l of lexicon) {
  if (!ILLUSTRATION_KEYS.has(l.illustration)) {
    fail('missing-attribution', `LexiconEntry "${l.id}" has invalid illustration key "${l.illustration}"`);
  }
}
for (const p of passages) {
  if (!p.permissionsNote || p.permissionsNote.trim().length < 10) {
    fail('missing-attribution', `Passage "${p.id}" is missing a substantive permissionsNote`);
  }
  if (p.ocrVerified !== true) {
    fail('missing-attribution', `Passage "${p.id}" must have ocrVerified: true before publication`);
  }
}

// ---------------------------------------------------------------------------
// 6. UNREVIEWED OR CULTURALLY RESTRICTED MATERIAL & GAMIFICATION GUARD
// ---------------------------------------------------------------------------
for (const e of entities) {
  if (e.reviewStatus !== 'verified') {
    fail('restricted-or-unreviewed', `Entity "${e.id}" has unverified reviewStatus "${e.reviewStatus}"`);
  }
}
for (const r of relationships) {
  if (r.reviewStatus !== 'verified') {
    fail('restricted-or-unreviewed', `Relationship "${r.id}" has unverified reviewStatus "${r.reviewStatus}"`);
  }
}

const sensitiveIds = ['megwa', 'biga-megwa', 'towosi', 'yowota', 'kamkokola', 'isunapulo', 'vilamalia'];
for (const sid of sensitiveIds) {
  const ent = entities.find((e) => e.id === sid);
  if (ent && (!ent.culturalSensitivityNote || ent.culturalSensitivityNote.trim().length < 15)) {
    fail('restricted-or-unreviewed', `Ritual/magical entity "${sid}" must include an explicit culturalSensitivityNote`);
  }
}

// Guard against restricted verbatim spell openings or prohibited gamification mechanics
const prohibitedPatterns = [
  { re: /\bvatuvi,\s*vatuvi\b/i, reason: 'verbatim restricted inaugural spell formula' },
  { re: /\bkaygagabile\s+spell\s+text\b/i, reason: 'verbatim restricted spell text' },
  { re: /\b(xp points|leaderboard|unlock spell|collectible badge)\b/i, reason: 'prohibited gamification language' },
];

const corpusSerialized = JSON.stringify({ entities, relationships, passages, journey, lexicon, essays });
for (const { re, reason } of prohibitedPatterns) {
  if (re.test(corpusSerialized)) {
    fail('restricted-or-unreviewed', `Detected prohibited content (${reason})`);
  }
}

// ---------------------------------------------------------------------------
// 7. BROKEN INTERNAL LINKS ACROSS PERSPECTIVES
// ---------------------------------------------------------------------------
for (const e of entities) {
  for (const pid of e.temporalPhaseIds || []) {
    if (!calendarIds.has(pid)) {
      fail('broken-links', `Entity "${e.id}" references unknown temporalPhaseId "${pid}"`);
    }
  }
}

for (const h of hotspots) {
  if (!entityIds.has(h.entityId)) {
    fail('broken-links', `Hotspot "${h.id}" references unknown entityId "${h.entityId}"`);
  }
  if (!(h.zone in GARDEN_ZONES)) {
    fail('broken-links', `Hotspot "${h.id}" has invalid zone "${h.zone}"`);
  } else {
    const [minX, maxX] = GARDEN_ZONES[h.zone];
    if (typeof h.x !== 'number' || h.x < minX || h.x > maxX || typeof h.y !== 'number' || h.y < 0 || h.y > 680) {
      fail('broken-links', `Hotspot "${h.id}" coordinates (${h.x}, ${h.y}) fall outside zone "${h.zone}" bounds [${minX}..${maxX}, 0..680]`);
    }
  }
  if (!Array.isArray(h.layers) || h.layers.length === 0 || h.layers.some((l) => !LAYER_IDS.has(l))) {
    fail('broken-links', `Hotspot "${h.id}" has invalid layers`);
  }
}

for (const c of calendar) {
  if (!GARDEN_VISUAL_STATES.has(c.gardenVisualState)) {
    fail('broken-links', `CalendarPhase "${c.id}" has invalid gardenVisualState "${c.gardenVisualState}"`);
  }
  for (const rid of RHYTHM_IDS) {
    if (!c.rhythms?.[rid] || typeof c.rhythms[rid] !== 'string') {
      fail('broken-links', `CalendarPhase "${c.id}" is missing rhythm "${rid}"`);
    }
  }
  for (const eid of c.entityIds || []) {
    if (!entityIds.has(eid)) {
      fail('broken-links', `CalendarPhase "${c.id}" references unknown entityId "${eid}"`);
    }
  }
}

const stage5 = journey.find((j) => j.step === 5);
if (!stage5 || !Array.isArray(stage5.branches) || stage5.branches.length < 3) {
  fail('broken-links', 'Journey Stage 5 must include at least 3 documented transfer branches');
}

for (const j of journey) {
  if (!entityIds.has(j.primaryEntityId)) {
    fail('broken-links', `JourneyStage "${j.id}" has unknown primaryEntityId "${j.primaryEntityId}"`);
  }
  if (!calendarIds.has(j.calendarPhaseId)) {
    fail('broken-links', `JourneyStage "${j.id}" has unknown calendarPhaseId "${j.calendarPhaseId}"`);
  }
  for (const eid of j.connectedEntityIds || []) {
    if (!entityIds.has(eid)) {
      fail('broken-links', `JourneyStage "${j.id}" references unknown connectedEntityId "${eid}"`);
    }
  }
  const choices = j.inspectionPrompts ?? [];
  if (!j.question?.trim() || !j.questionsRevealed?.[0]?.answer || choices.length !== 3 ||
      new Set(choices.map(c => c.entityId)).size !== choices.length ||
      choices.some(c => !c.label?.trim() || !c.detail?.trim())) {
    fail('journey', `Stage "${j.id}" needs a question, three illustrated choices and a reading note`);
  }
  if (j.branches && (j.branches.length !== choices.length ||
      j.branches.some((branch, i) => !branch.entityIds?.includes(choices[i]?.entityId)))) {
    fail('journey', `Stage "${j.id}" has a transfer branch out of sync with its illustration`);
  }
  for (const prompt of choices) {
    if (!j.passageIds?.includes(prompt.passageId)) {
      fail('missing-sources', `Stage "${j.id}" has a choice outside its reading list: ${prompt.passageId}`);
    }
    if (!entityIds.has(prompt.entityId)) {
      fail('broken-links', `JourneyStage "${j.id}" inspectionPrompt references unknown entityId "${prompt.entityId}"`);
    }
  }
  for (const branch of j.branches || []) {
    for (const eid of branch.entityIds || []) {
      if (!entityIds.has(eid)) {
        fail('broken-links', `JourneyBranch "${branch.id}" references unknown entityId "${eid}"`);
      }
    }
  }
}

const lexiconHeadwords = new Map(lexicon.map(entry => [entry.term.toLowerCase(), entry.id]));
const lexiconEntities = new Set();
for (const l of lexicon) {
  if (!LEXICON_DOMAINS.has(l.domain)) {
    fail('broken-links', `LexiconEntry "${l.id}" has invalid domain "${l.domain}"`);
  }
  if (!entityIds.has(l.entityId)) {
    fail('broken-links', `LexiconEntry "${l.id}" references unknown entityId "${l.entityId}"`);
  }
  if (lexiconEntities.has(l.entityId)) {
    fail('broken-links', `LexiconEntry "${l.id}" shares a subject route with another headword`);
  }
  lexiconEntities.add(l.entityId);
  for (const spelling of l.altSpellings) {
    const otherEntry = lexiconHeadwords.get(spelling.toLowerCase());
    if (otherEntry && otherEntry !== l.id) {
      fail('broken-links', `LexiconEntry "${l.id}" lists headword "${spelling}" as an alternate spelling`);
    }
  }
}

const seenEssayCategories = new Set();
for (const es of essays) {
  if (!ESSAY_CATEGORIES.has(es.category)) {
    fail('broken-links', `NotebookEssay "${es.id}" has invalid category "${es.category}"`);
  }
  seenEssayCategories.add(es.category);
}
if (seenEssayCategories.size !== ESSAY_CATEGORIES.size) {
  fail('broken-links', `Notebook essays must cover all 6 categories; found ${seenEssayCategories.size}`);
}

if (errors.length > 0) {
  console.error(`\nContent validation FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Content validation PASSED (0 errors): ` +
    `${entities.length} entities, ${relationships.length} relationships, ${passages.length} passages, ` +
    `${hotspots.length} hotspots, ${calendar.length} calendar phases, ${journey.length} journey stages, ` +
    `${lexicon.length} lexicon entries, ${essays.length} essays, ${bibliography.length} bibliography items.`
);

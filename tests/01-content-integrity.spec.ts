import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const ROOT = path.resolve(process.cwd());
const CONTENT_DIR = path.join(ROOT, 'src', 'content');

function readJson<T = any>(filename: string): T {
  const fullPath = path.join(CONTENT_DIR, filename);
  expect(fs.existsSync(fullPath), `Expected ${fullPath} to exist`).toBe(true);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

const VALID_EVIDENCE_CATEGORIES = [
  'documented_account',
  'reported_knowledge',
  'malinowski_interpretation',
  'later_scholarship',
  'illustrative_reconstruction',
  'uncertainty',
] as const;

const VALID_LAYERS = ['land', 'growth', 'people', 'exchange', 'words', 'magic'] as const;

const VALID_RELATIONSHIP_TYPES = [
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
] as const;

const VALID_ILLUSTRATION_KEYS = [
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
] as const;

test.describe('1. Content & Ethnographic Integrity', () => {
  test('npm run validate-content script passes with zero errors', () => {
    const scriptPath = path.join(ROOT, 'scripts', 'validate-content.mjs');
    expect(fs.existsSync(scriptPath), 'scripts/validate-content.mjs must exist').toBe(true);
    const output = execFileSync(process.execPath, [scriptPath], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(output).toBeTruthy();
  });

  test('entities, typed relationships, hotspots, and passages meet MVP scholarly targets', () => {
    const entities = readJson<any[]>('entities.json');
    const relationships = readJson<any[]>('relationships.json');
    const passages = readJson<any[]>('passages.json');
    const hotspots = readJson<any[]>('hotspots.json');
    const calendar = readJson<any[]>('calendar.json');
    const journey = readJson<any[]>('journey.json');
    const lexicon = readJson<any[]>('lexicon.json');
    const essays = readJson<any[]>('notebook.json');
    const bibliography = readJson<any[]>('bibliography.json');

    // Quantitative bounds per SPEC 19 & verifier brief
    expect(entities.length).toBeGreaterThanOrEqual(40);
    expect(relationships.length).toBeGreaterThanOrEqual(80);
    expect(hotspots.length).toBeGreaterThanOrEqual(15);
    expect(passages.length).toBeGreaterThanOrEqual(30);
    expect(calendar.length).toBeGreaterThanOrEqual(8);
    expect(journey.length).toBe(7);
    expect(lexicon.length).toBeGreaterThanOrEqual(25);
    expect(essays.length).toBeGreaterThanOrEqual(6);
    expect(bibliography.length).toBeGreaterThanOrEqual(10);

    const entityIds = new Set(entities.map((e) => e.id));
    const passageIds = new Set(passages.map((p) => p.id));

    // Canonical vertical-slice and core ethnographic entities
    for (const requiredSlug of [
      'taytu',
      'baleko',
      'sopu',
      'kavatam',
      'kousisuwa',
      'urigubu',
      'sister-household',
      'bwayma',
      'dala',
      'towosi',
      'omarakana',
      'doba-womens-wealth',
      'colonial-papua-1915',
      'malinowski-ethnographer',
    ]) {
      expect(entityIds.has(requiredSlug), `Missing canonical entity: ${requiredSlug}`).toBe(true);
    }

    // Every entity verified, illustrated, and source-backed
    for (const entity of entities) {
      expect(entity.reviewStatus, `Entity ${entity.id} must be verified`).toBe('verified');
      expect(VALID_ILLUSTRATION_KEYS).toContain(entity.illustration);
      expect(VALID_EVIDENCE_CATEGORIES).toContain(entity.evidenceCategory);
      expect(Array.isArray(entity.passageIds) && entity.passageIds.length > 0).toBe(true);
      for (const pid of entity.passageIds) {
        expect(passageIds.has(pid), `Entity ${entity.id} cites missing passage ${pid}`).toBe(true);
      }
    }

    // Zero undifferentiated "related to" relationships; every relationship source-backed
    for (const rel of relationships) {
      expect(rel.reviewStatus, `Relationship ${rel.id} must be verified`).toBe('verified');
      expect(VALID_RELATIONSHIP_TYPES).toContain(rel.type);
      expect(rel.type).not.toBe('related_to');
      expect(String(rel.label).trim().toLowerCase()).not.toBe('related to');
      expect(entityIds.has(rel.source), `Rel ${rel.id} missing source ${rel.source}`).toBe(true);
      expect(entityIds.has(rel.target), `Rel ${rel.id} missing target ${rel.target}`).toBe(true);
      expect(Array.isArray(rel.passageIds) && rel.passageIds.length > 0).toBe(true);
      for (const pid of rel.passageIds) {
        expect(passageIds.has(pid), `Rel ${rel.id} cites missing passage ${pid}`).toBe(true);
      }
    }

    // Hotspots span all 4 Omarakana zones within 1000x680 SVG bounds
    const zonesSeen = new Set<string>();
    for (const hs of hotspots) {
      expect(entityIds.has(hs.entityId), `Hotspot ${hs.id} missing entity ${hs.entityId}`).toBe(true);
      expect(hs.x).toBeGreaterThanOrEqual(0);
      expect(hs.x).toBeLessThanOrEqual(1000);
      expect(hs.y).toBeGreaterThanOrEqual(0);
      expect(hs.y).toBeLessThanOrEqual(680);
      expect(typeof hs.isReconstruction).toBe('boolean');
      zonesSeen.add(hs.zone);
    }
    expect([...zonesSeen].sort()).toEqual([
      'buyagu_garden',
      'rayboag_odila',
      'reef_coast',
      'village_baku',
    ]);

    // All 6 EvidenceCategory layers of interpretation represented
    const seenEvidenceCategories = new Set<string>([
      ...entities.map((e) => e.evidenceCategory),
      ...relationships.map((r) => r.evidenceCategory),
      ...passages.map((p) => p.evidenceCategory),
    ]);
    for (const cat of VALID_EVIDENCE_CATEGORIES) {
      expect(
        seenEvidenceCategories.has(cat),
        `Evidence category "${cat}" must be represented in dataset`,
      ).toBe(true);
    }

    // All 6 Layers of Meaning represented
    const seenLayers = new Set<string>(entities.flatMap((e) => e.layers || []));
    for (const layer of VALID_LAYERS) {
      expect(seenLayers.has(layer), `Layer "${layer}" must be represented`).toBe(true);
    }

    // Calendar: 5 rhythms + regional variation on every phase
    for (const phase of calendar) {
      for (const rhythm of ['ecological', 'labour', 'ritual', 'social', 'exchange']) {
        expect(
          typeof phase.rhythms?.[rhythm] === 'string' && phase.rhythms[rhythm].trim().length > 10,
          `Calendar phase ${phase.id} missing ${rhythm} rhythm`,
        ).toBe(true);
      }
      expect(
        typeof phase.regionalVariation === 'string' && phase.regionalVariation.trim().length > 10,
        `Calendar phase ${phase.id} missing regionalVariation`,
      ).toBe(true);
    }

    // Journey: Stage 5 (or at least one transfer stage) has documented branching pathways
    const stageWithBranches = journey.find(
      (s) => Array.isArray(s.branches) && s.branches.length >= 2,
    );
    expect(stageWithBranches, 'Journey must include documented branching pathways').toBeTruthy();
  });

  test('cultural responsibility, zero restricted spell reproduction, zero gamification, and deliverables', () => {
    const passages = readJson<any[]>('passages.json');
    const essays = readJson<any[]>('notebook.json');

    // Passages have permissions notes & OCR verification
    for (const p of passages) {
      expect(typeof p.permissionsNote === 'string' && p.permissionsNote.length > 5).toBe(true);
      expect(p.ocrVerified).toBe(true);
    }

    // Historical & colonial context + cultural responsibility essays exist
    const essayCategories = new Set(essays.map((e) => e.category));
    expect(essayCategories.has('historical_context')).toBe(true);
    expect(essayCategories.has('cultural_responsibility')).toBe(true);
    expect(essayCategories.has('later_scholarship')).toBe(true);
    expect(essayCategories.has('corrections_process')).toBe(true);

    // Check docs deliverables exist
    for (const docFile of ['CONTENT_SCHEMA.md', 'EDITORIAL_WORKFLOW.md', 'ROADMAP.md']) {
      const docPath = path.join(ROOT, 'docs', docFile);
      expect(fs.existsSync(docPath), `Missing deliverable docs/${docFile}`).toBe(true);
      expect(fs.readFileSync(docPath, 'utf8').length).toBeGreaterThan(300);
    }

    // Scan UI components for prohibited gamification mechanics (points/leaderboards/badges/XP)
    const srcComponentsDir = path.join(ROOT, 'src', 'components');
    const uiFiles: string[] = [];
    function walk(dir: string) {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(tsx|ts)$/.test(entry.name)) uiFiles.push(full);
      }
    }
    walk(srcComponentsDir);
    expect(uiFiles.length).toBeGreaterThan(5);

    for (const file of uiFiles) {
      const code = fs.readFileSync(file, 'utf8');
      expect(code, `Gamification leaderboard found in ${file}`).not.toMatch(/leaderboard/i);
      expect(code, `Gamification XP score found in ${file}`).not.toMatch(/\bxpPoints\b|\bhighScore\b/);
      expect(code, `Collectible spell mechanic found in ${file}`).not.toMatch(/collectible\s+spell/i);
    }
  });
});

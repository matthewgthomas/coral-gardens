# Content Schema & Guide to Extending the Atlas

This document defines the structured data model powering **Coral Gardens & Their Magic: An Interactive Ethnographic Atlas** (Deliverables 5 and 9 of `SPEC.md`) and explains how scholars, editors, and developers can extend the corpus without modifying application UI code.

---

## 1. Architecture Overview

All six perspectives of the atlas—**The Living Garden**, **The Turning Year**, **The Journey of a Yam**, **The Web of Relations**, **Words and Worlds**, and **The Field Notebook**—read from one unified, static, version-controlled dataset exported as `atlasDataset` from `src/content/index.ts` and typed against `src/types/atlas.ts`.

| File | Collection Key | Purpose | Count |
|---|---|---|---:|
| `src/content/entities.json` | `entities` | Core nodes of the knowledge graph (crops, places, tools, roles, kinship, rituals, interpretations) | 80 |
| `src/content/relationships.json` | `relationships` | First-class, source-backed directed edges with explicit ethnographic predicates | 141 |
| `src/content/passages.json` | `passages` | Reading notes from the historical accounts, later scholarship and the atlas editors | 76 |
| `src/content/hotspots.json` | `hotspots` | Spatial coordinates (`0..1000 × 0..680`) and layer bindings for The Living Garden | 20 |
| `src/content/calendar.json` | `calendar` | Ten-phase Kiriwinian agricultural cycle across five temporal rhythms | 10 |
| `src/content/journey.json` | `journey` | Seven-stage flagship narrative with branching transfer pathways at Stage 5 | 7 |
| `src/content/lexicon.json` | `lexicon` | Illustrated Kilivila terminology, untranslatability notes, and linguistic commentary | 70 |
| `src/content/notebook.json` | `essays` | Framing essays on colonial context, methodology, interpretation layers, and ethics | 6 |
| `src/content/bibliography.json` | `bibliography` | Primary archival editions and secondary anthropological/linguistic sources | 16 |

---

## 2. Controlled Vocabularies

### `LayerId` (Combinable Layers of Meaning)
- `'land'` — Plots, boundaries, ecological zones, tenure, and access
- `'growth'` — Crops, coral humus, tools, and cultivation techniques
- `'people'` — Social roles, gendered labour, kinship, and civic esteem
- `'exchange'` — Harvest gifts (*urigubu*), domestic stores (*taytumwala*), women's wealth (*doba*), and prestige
- `'words'` — Kilivila terminology, pragmatic speech in action, and registers
- `'magic'` — Documented *towosi* ritual sequences, lineage charters, and authority

### `EntityType`
`'person_role' | 'kinship' | 'social_group' | 'place' | 'object_plant' | 'practice' | 'ritual' | 'linguistic_concept' | 'obligation' | 'period' | 'interpretation'`

### `RelationshipType`
`'cultivates' | 'gives_to' | 'receives_from' | 'has_access_to' | 'is_associated_with' | 'precedes' | 'takes_place_at' | 'is_described_by' | 'is_interpreted_as' | 'is_disputed_by'`

> **Rule:** Never use an undifferentiated `"related to"` label. Every edge must pair a typed `RelationshipType` with a concrete verb phrase in `label` (e.g., `"provisions married sister's household"`).

### `EvidenceCategory` (Six Layers of Interpretation)
- `'documented_account'` — Material practices, layouts, tools, and events recorded in historical sources
- `'reported_knowledge'` — Traditions, charters, or explanations attributed to named Trobriand interlocutors or communities
- `'malinowski_interpretation'` — Malinowski's functionalist, sociological, or pragmatic theoretical claims
- `'later_scholarship'` — Subsequent ethnographic, feminist, linguistic, or historical research and critique
- `'illustrative_reconstruction'` — Explicit visual or cartographic syntheses made by the atlas team
- `'uncertainty'` — Open questions, unmeasured quantities, or archival silences (such as Vol. I Appendix II)

### `IllustrationKey`
`'taytu' | 'kuvi' | 'uri' | 'yagogu' | 'bwayma' | 'kalimomyo' | 'kamkokola' | 'kavatam' | 'dayma' | 'kema' | 'kali' | 'rayboag' | 'kaboma' | 'baleko' | 'towosi' | 'urigubu' | 'kayaku' | 'vilamalia' | 'milamala' | 'dala' | 'peta' | 'baku'`

---

## 3. Record Schemas

### 3.1 `SourcePassage` (`passages.json`)
- `id` (`string`): Stable unique identifier (`p-v1-01`, `p-v2-10`, `p-ls-01`).
- `sourceTitle`, `edition`, `author` (`string`), `year` (`number`): Bibliographic citation.
- `volume` (`1 | 2 | null`): `1` or `2` for *Coral Gardens* (1935); `null` for other works and later scholarship.
- `part` (`string`, optional), `chapter` (`string`), `pages` (`string`): Structural locus and printed pagination.
- `scanUrl` (`string`, optional): Direct archival scan or repository link (RCIN or Yale eHRAF).
- `excerpt` (`string`): Editorial paraphrase or reconstruction note. Keep attribution distinct from the wording of the original. See the [source review](SOURCE_AUDIT.md).
- `contextSummary` (`string`): Plain-language explanation of what the passage establishes.
- `indigenousTerms` (`string[]`): Kilivila terms attested in the passage.
- `evidenceCategory` (`EvidenceCategory`): Primary evidentiary layer.
- `ocrVerified` (`boolean`): Must be `true` before publication.
- `permissionsNote`, `editorialNotes` (`string`): Provenance, cultural stewardship, and editorial notes.

### 3.2 `AtlasEntity` (`entities.json`)
- `id` (`string`): URL-safe slug (`taytu`, `bwayma`, `doba-womens-wealth`) used directly in `/entity/<id>/` routes.
- `type` (`EntityType`), `name` (`string`), `kilivila` (`string`, optional), `altSpellings` (`string[]`, optional).
- `summary` (`string`): 1–2 sentence public introduction.
- `extended` (`string`): Detailed contextual explanation.
- `significance` (`string`): Why this entity matters within the interconnected world of the monograph.
- `layers` (`LayerId[]`): One or more thematic layers.
- `spatialContext` (`string`, optional): How the entity sits within the island and village geography.
- `temporalPhaseIds` (`string[]`, optional): Cross-references to `calendar.json` phase IDs.
- `illustration` (`IllustrationKey`): Botanical/ethnographic SVG key rendered by `<BotanicalArt />`.
- `passageIds` (`string[]`): Non-empty array of supporting `SourcePassage.id` references.
- `evidenceCategory` (`EvidenceCategory`).
- `uncertainties` (`string`, optional): Regional variations, unmeasured ratios, or scholarly disagreements.
- `culturalSensitivityNote` (`string`, optional): Required on ritual/magical concepts (`megwa`, `biga-megwa`, `towosi`, etc.).
- `reviewStatus` (`'verified'`).

### 3.3 `AtlasRelationship` (`relationships.json`)
- `id` (`string`): Unique edge ID (`rel-001`).
- `source`, `target` (`string`): Valid `AtlasEntity.id` endpoints (no self-loops).
- `type` (`RelationshipType`), `label` (`string`), `explanation` (`string`).
- `layers` (`LayerId[]`), `passageIds` (`string[]`), `scope` (`string`: historical and geographical bounds).
- `evidenceCategory` (`EvidenceCategory`), `uncertaintyNote` (`string`, optional), `reviewStatus` (`'verified'`).

### 3.4 Perspective Schemas
- **`GardenHotspot` (`hotspots.json`)**: `{ id, entityId, label, kilivila?, x, y, zone, layers, isReconstruction, caption }`. Coordinates obey `0 <= x <= 1000`, `0 <= y <= 680`, and zone horizontal bands (`reef_coast`: `0..180`, `rayboag_odila`: `180..340`, `buyagu_garden`: `340..700`, `village_baku`: `700..1000`).
- **`CalendarPhase` (`calendar.json`)**: `{ id, order, name, kilivila, seasonLabel, summary, gardenVisualState, rhythms: { ecological, labour, ritual, social, exchange }, regionalVariation, entityIds, passageIds }`. Uses indigenous ecological/lunar chronology rather than rigid Jan–Dec grids.
- **`JourneyStage` (`journey.json`)**: `{ id, step, slug, title, question, kilivila, subtitle, narrative, questionsRevealed, illustration, primaryEntityId, connectedEntityIds, calendarPhaseId, passageIds, branches?, inspectionPrompts }`. Each illustrated chapter has three choices. Each choice supplies a label, detail, entity ID and a passage ID from the chapter’s reading list. In the gift chapter the choices correspond to the branches in order.
- **`LexiconEntry` (`lexicon.json`)**: `{ id, term, altSpellings, gloss, untranslatabilityNote, domain, contextOfUse, malinowskiInterpretation, laterCommentary, entityId, passageIds, illustration }`.
- **`NotebookEssay` (`notebook.json`)**: `{ id, slug, title, subtitle, category, paragraphs, passageIds }`.
- **`BibliographyItem` (`bibliography.json`)** uses `{ id, authors, year, title, shortTitle?, publication, url?, roleInAtlas, annotation, passageIds }`. The Notebook shows the optional short title and one-sentence annotation in the list. Keep the complete title for citations. List each matching source note ID once, in reading order, or use `[]` if none apply. A note covering several works can appear under each one. Shared note IDs connect publications and essays in both directions.

---

## 4. How to Extend the Atlas (No Code Changes Required)

1. **Start with the Source (`passages.json` & `bibliography.json`)**: Add a verified `SourcePassage` with exact pagination, `ocrVerified: true`, and `permissionsNote`. Confirm it contains zero restricted ritual formulae.
2. **Add or Update Entities (`entities.json`)**: Create an `AtlasEntity` with a kebab-case `id` slug, assign an existing `IllustrationKey` (or register a new SVG in `BotanicalArt.tsx` if commissioning new artwork), and link `passageIds` and `temporalPhaseIds`.
3. **Connect into the Web (`relationships.json`)**: Add at least two typed `AtlasRelationship` records connecting the new entity into existing nodes so the graph stays a single connected component for the "Connect Two Things" pathfinder.
4. **Surface in Perspectives (Optional)**:
   - Add a `GardenHotspot` in `hotspots.json` to place it on The Living Garden canvas.
   - Add a `LexiconEntry` in `lexicon.json` to include it in Words and Worlds.
   - Reference its `id` in `calendar.json` or `journey.json` `entityIds`.
5. **Validate & Build**:
   ```bash
   npm run validate-content
   npm run build
   ```
   `scripts/validate-content.mjs` validates all 7 integrity gates, and `scripts/prerender-routes.mjs` automatically generates static deep-link pages (`/entity/<new-id>/index.html`) during `npm run build`.

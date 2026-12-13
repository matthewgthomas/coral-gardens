# Editorial, Cultural Review & Publication Workflow

This document sets out the scholarly verification, historical framing, cultural responsibility, AI governance, and publication workflow for **Coral Gardens & Their Magic** (Deliverable 10 and Sections 13, 15.5, 16, and 17 of `SPEC.md`).

---

## 1. Guiding Principles

1. **Historical Specificity Over Timeless Exoticism**: All primary material from Malinowski's *Coral Gardens and Their Magic* (1935) reflects fieldwork conducted in Kiriwina—chiefly Omarakana—between 1915 and 1918 under the Australian-administered Territory of Papua. Editorial prose must never conflate early twentieth-century ethnographic accounts with twenty-first-century Trobriand life.
2. **Malinowski as Situated Observer, Not Infallible Narrator**: Claims are categorized transparently across six evidentiary layers so visitors can distinguish witnessed agricultural practices from Malinowski's functionalist theories, named Trobriand interlocutors' accounts, and subsequent scholarly critiques.
3. **Cultural Custodianship Supersedes Mere Archival Availability**: The fact that a text was printed in 1935 or scanned online does not grant ethical or cultural permission to republish, translate, animate, chant, or gamify hereditary lineage knowledge.

---

## 2. Classification Rubric: Six Layers of Interpretation

Every `SourcePassage`, `AtlasEntity`, and `AtlasRelationship` must be assigned one primary `EvidenceCategory`:

| Category | When to Use | Example in Corpus |
|---|---|---|
| `documented_account` | Directly observed spatial layouts, tools, crop sequences, exchange acts, or colonial regulations attested in primary sources. | Open-log *bwayma* joinery around the Omarakana *baku* (`p-v1-04`, `p-v1-13`). |
| `reported_knowledge` | Oral charters, origin accounts, or specialist explanations explicitly attributed to Trobriand interlocutors or elders. | Ancestral *dala* emergence charters (`tolipwaypwaya`) and Bagido'u's *towosi* commentary (`p-v1-17`, `p-v1-18`). |
| `malinowski_interpretation` | Malinowski's sociological models, psychological readings of magic, or contextual theory of language. | `context-of-situation` and functionalist risk-management theory of *megwa* (`p-v1-19`, `p-v2-01`). |
| `later_scholarship` | Peer-reviewed reanalyses, linguistic descriptions, historical biographies, or critiques published after 1935. | Annette Weiner on women's *doba* wealth (`p-ls-01`), Stanley Tambiah on performative speech (`p-ls-03`), Gunter Senft on Kilivila (`p-ls-05`). |
| `illustrative_reconstruction` | Visual, spatial, or narrative syntheses created by the atlas team to aid comprehension. | Compression of reef, *rayboag*, *odila*, *buyagu*, and *baku* into a single `1000×680` panorama (`composite-garden-map`, `p-ls-08`). |
| `uncertainty` | Documented gaps in field notes, unmeasured household proportions, or unresolved inter-district variations. | Malinowski's Volume I Appendix II *Confessions of Ignorance and Failure* (`appendix-confessions`, `p-v1-21`). |

---

## 3. Cultural Sensitivity & Restricted Material Policy

In Trobriand customary law, systems of agricultural magic (*megwa*) and their spoken registers (*biga megwa*) are hereditary property vested in specific matrilineal sub-clans (*dala*) and practiced by authorized *towosi*.

### Strict Prohibitions
- **No Verbatim Spell Reproduction**: Never copy, transcribe, translate, or paraphrase line-by-line magical formulae from Volume II Part VII (*Magical Formulae*) or field notebooks without explicit, documented authorization from appropriate Trobriand lineage custodians.
- **No Audio or Interactive Simulation**: Never synthesize chants, invite visitors to "cast" or "perform" rituals, or attach points, badges, or collectible mechanics to cultural practices.
- **No Invented Cultural Motifs**: Botanical and architectural illustrations must draw on documented structures (e.g., horizontal round-log *bwayma*, slanted *kamkokola* corner posts, pointed wooden *dayma*) without inventing pseudo-traditional Trobriand carvings or decorative patterns (`malakai` / `kula` prow boards may not be fabricated).

### Required Contextual Framing
Every ritual or magical entity (`megwa`, `biga-megwa`, `towosi`, `yowota`, `kamkokola`, `isunapulo`, `vilamalia`) must carry a substantive `culturalSensitivityNote` explaining its public institutional context and why performance formulae are withheld.

---

## 4. Responsible Use of AI (SPEC Section 16)

AI tools may assist editors with corpus indexing, cross-reference discovery, schema formatting, and consistency checks, subject to strict human verification:
- AI is **never** an ethnographic or linguistic authority; every published entity, Kilivila spelling, and relationship edge must be checked against primary pagination (`ocrVerified: true`) and linguistic references (Malinowski 1935 Vol. II; Senft 1986, 2010).
- AI must **never** generate fictional Trobriand personas, simulated dialogue, speculative etymologies, or unverified translations of Kilivila text.

---

## 5. Publication Pipeline & Community Review

### Stage 1 — Source Verification & Drafting
1. Verify volume, part, chapter, page range, and Kilivila orthography against the 1935 George Allen & Unwin printings (via RCIN / Yale eHRAF) and modern linguistic scholarship.
2. Record separate notes for **bibliographic/copyright status** and **cultural stewardship status** in `permissionsNote`.

### Stage 2 — Automated Integrity Gate
Run `npm run validate-content` (`scripts/validate-content.mjs`), which blocks publication on any of seven failure classes:
1. Duplicate IDs across collections.
2. Invalid entity, relationship, layer, or evidence types (including vague `"related to"` labels).
3. Broken relationship endpoints, self-loops, disconnected graph components, or broken Vertical Slice links.
4. Missing or unresolved `passageIds` citations.
5. Missing `IllustrationKey` mappings, out-of-bounds hotspot coordinates, or unverified OCR flags.
6. Unverified `reviewStatus`, missing `culturalSensitivityNote` on ritual items, or prohibited spell/gamification patterns.
7. Broken internal links across calendar phases, hotspots, journey stages/branches, lexicon entries, and notebook essays.

### Stage 3 — Cultural & Scholarly Review (Pre-Public Institutional Edition)
See the [source audit](SOURCE_AUDIT.md) and [paid collaboration brief](TROBRIAND_COLLABORATION.md). Both require human review before an expanded institutional edition.
- Establish compensated advisory agreements with Trobriand scholars, Kilivila language specialists, and community representatives in Papua New Guinea.
- Review all terminology, illustrations, regional generalizations, and ritual descriptions with advisers, honouring requests to revise, recontextualize, or remove sensitive material.

### Stage 4 — Ongoing Corrections & Concerns Process
- Every entity (`/entity/<id>/`) and passage (`p-*`) carries a stable identifier cited in the Field Notebook.
- Community members, educators, and researchers can flag orthographic corrections, regional nuances, or cultural concerns against specific IDs; verified revisions update `src/content/*.json` under version control with transparent changelog notes.

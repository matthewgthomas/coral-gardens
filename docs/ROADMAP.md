# Development Roadmap

This roadmap charts how **Coral Gardens & Their Magic: An Interactive Ethnographic Atlas** can grow from its verified v0.1 MVP into a multi-vocal, community-partnered platform for interactive ethnography (Section 20 and Deliverable 11 of `SPEC.md`).

---

## Baseline: v0.1 MVP & Complete Vertical Slice (Current Release)

The current static-first web application delivers:
- **Six Interconnected Perspectives**: *The Living Garden*, *The Turning Year*, *The Journey of a Yam*, *The Web of Relations*, *Words and Worlds*, and *The Field Notebook*, backed by one shared TypeScript/JSON dataset.
- **Complete Vertical Slice**: Verified navigation across *Yam (`taytu`) → Garden plot (`baleko`) → Cultivation (`sopu` / `kavatam`) → Agricultural calendar (`kousisuwa`) → Social obligation (`urigubu`) → Recipient (`sister-household`) → Yam house (`bwayma`) → Source passage (`p-v1-12`)*.
- **Verified Initial Corpus**: 56 entities, 117 typed relationships, 40 source passages, 20 spatial hotspots, 10 Kiriwinian seasonal phases, 7 narrative stages with 3 transfer branches, 35 lexical entries, 6 framing essays, and 16 bibliographic sources—validated automatically by `scripts/validate-content.mjs`.
- **Static & Accessible Delivery**: Prerendered clean deep-link routes (`/garden/`, `/year/`, `/journey/<slug>/`, `/entity/<id>/`, etc.) deployable on GitHub Pages with WCAG 2.2 AA textual explorer equivalents and reduced-motion support.

---

## Phase 2: A Richer Ethnographic World

**Goal:** Expand empirical depth across districts, garden types, and kinship networks documented across both 1935 volumes without altering core navigation.

- **Inter-District Comparative Landscapes**: Add toggleable spatial views comparing inland Northern Kiriwina (Omarakana's *taytu* plains) with lagoon Sinaketa, southern Vakuta, and damp *tapopu* taro gardens (Vol. I Chapter IX).
- **Expanded Kinship & Tenure Diagrams**: Model detailed *dala* sub-clan emergence charters, virilocal marriage links, father-to-son nurturing gifts (*pokala* / *kaykadiga*), and multi-plot household layouts from Malinowski's Omarakana garden map (Vol. I Figs. 3–5).
- **Richer Botanical & Material Corpus**: Grow the dataset to 120+ verified entities covering named *taytu* and *kuvi* cultivars, orchard trees of the *kaboma* (Vol. II Part V Div. IV), and seasonal maritime-agricultural exchanges (*wasi* fish-for-yam partnerships).

---

## Phase 3: Multiple Voices & Community Partnership

**Goal:** Transform a single-monograph companion into a genuinely polyvocal dialogue with living Trobriand scholars, language experts, and archival collections.

- **Compensated Trobriand Editorial Collaboration**: Establish funded partnerships with Trobriand anthropologists, Kilivila educators, and lineage knowledge holders in Milne Bay Province and Papua New Guinea universities to review entries, record approved contemporary pronunciations of everyday agricultural terms, and author contemporary essays on gardening today.
- **Side-by-Side Interpretive Comparison**: Extend the schema with multi-author perspective cards so visitors can compare Malinowski (1935), Leach (1965), Tambiah (1968), Weiner (1976, 1988), Senft (1986, 2010), Mosko (2017), and contemporary Trobriand commentary directly on any entity—preserving disagreement rather than forcing artificial consensus.
- **Licensed Archival Photography**: Subject to archival copyright (LSE Library / Polish Academy of Sciences) and Trobriand cultural review, pair bespoke botanical SVG illustrations with contextualized 1915–1918 field plates.

---

## Phase 4: Explore the System

**Goal:** Support deeper student, educator, and researcher inquiry across complex social systems.

- **Personal Annotated Inquiry Maps**: Allow visitors to bookmark, group, and annotate custom subgraphs in `localStorage` and export shareable static URLs or seminar reading packets.
- **Guided Anthropological Enquiries**: Curate thematic inquiry trails beyond *The Journey of a Yam*—for example, *"What does 'ownership' mean on a coral island?"*, *"How do women's wealth and men's yams intersect across life and death?"*, and *"How did a Trobriand garden reshape modern linguistics?"*.
- **Multi-Hop Relationship Lens**: Add comparative matrix and temporal-overlay filters showing how obligations shift between years of plenty (*malia*) and drought (*molu*).

---

## Phase 5: The Living Monograph Toolkit

**Goal:** Generalize the underlying architecture into a reusable open-source toolkit for digital humanities and public anthropology.

- **Decoupled Interactive Ethnography Package**: Extract the JSON schema validator (`validate-content.mjs`), six-category evidentiary badge system, pan-and-zoom SVG layer engine, accessible textual explorer patterns, and D3 organic pathfinder into a standalone template.
- **Cultural Governance Templates**: Publish reusable editorial and cultural-stewardship workflows helping digital museum and university teams distinguish copyright clearance from Indigenous cultural permissions when reinterpreting historical ethnographies.

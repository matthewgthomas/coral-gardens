# Coral Gardens & Their Magic

## An interactive ethnographic atlas

**Product design and development specification — v0.1**

---

## 1. Vision

Create a beautiful, immersive, interactive reinterpretation of Bronisław Malinowski's 1935 ethnographic monograph, *Coral Gardens and Their Magic: A Study of the Methods of Tilling the Soil and of Agricultural Rites in the Trobriand Islands*.

The experience should allow visitors to explore the interconnected material, social, economic, linguistic and symbolic worlds documented in the two volumes.

It should communicate something that conventional books struggle to convey: the simultaneous existence and interdependence of different aspects of social life.

A yam is never merely a yam. It can be food, the product of skilled labour, an obligation, a gift, a manifestation of social relationships and an expression of prestige.

The visitor should come away with a richer appreciation of how these different meanings coexist.

### What are we building?

A hybrid of:

- An interactive ethnographic atlas.
- An illustrated digital museum.
- A spatial and temporal exploration environment.
- A knowledge graph of social and cultural relationships.
- A companion to the original monograph.
- A playful, contemplative learning experience.

It is not primarily a game, an academic database, a chatbot or a simulation of contemporary Trobriand society.

Its defining quality should be the joy of discovering connections.

---

## 2. Audience

The experience should appeal to:

- People curious about anthropology but unfamiliar with the discipline.
- Anthropology students, researchers and educators.
- Readers of Malinowski and other classical ethnographies.
- People interested in gardening, mythology, language, kinship and alternative economic systems.
- People interested in systems thinking and the interconnectedness of human societies.
- Visitors interested in experimental forms of digital storytelling.

No prior anthropological knowledge should be necessary.

The experience should reward both five minutes of curious exploration and several hours of sustained investigation.

---

## 3. Experience principles

### 3.1 Explore rather than consume

The visitor should discover information through movement, curiosity and interaction rather than progressing through a linear sequence of articles.

There should be no single correct route through the experience.

### 3.2 Everything connects

Every substantive object, concept, place or practice should connect to others.

Selecting a garden plot might reveal relationships with land tenure, cultivation techniques, ritual specialists, kinship and the agricultural calendar.

Those relationships should be explorable in turn.

### 3.3 Reveal the invisible

The central interaction is revealing aspects of social reality that are not immediately visible.

An apparently ordinary landscape becomes increasingly rich as visitors discover the systems of meaning and relationship associated with it.

### 3.4 Wonder without exoticisation

The aesthetic should evoke wonder, complexity, natural beauty and intellectual discovery.

It must not portray Trobriand Islanders as mystical, primitive, timeless or exotic.

Magic should be presented as an ethnographic subject worthy of serious attention, not as supernatural entertainment or a sign of irrationality.

### 3.5 Playfulness without gamification

There should be satisfying discoveries, delightful interactions and unexpected connections.

Avoid points, leaderboards, collectible spells, achievement badges and other mechanics that trivialise cultural practices.

### 3.6 Evidence is always accessible

Every substantive ethnographic claim should be traceable to its source.

The experience should distinguish clearly between documented observations, reported accounts, Malinowski's interpretations, later scholarship and the design team's illustrative reconstructions.

---

## 4. Creative direction: The Invisible Garden

The visual identity should draw inspiration from the meeting of three worlds:

1. **The coral atoll:** branching structures, limestone textures, reef-like geometries, turquoise waters and organic networks.
2. **The cultivated garden:** vines, roots, tubers, soil, leaves, growth, seasons and geometric arrangements of land.
3. **The world of meaning:** relationships, spoken words, ritual, knowledge, social obligations and invisible connections.

The entire interface should feel as though it has grown rather than been assembled.

The branching structure of coral, plant roots and social networks provides a shared visual grammar across the experience.

### The central visual metaphor

The visible garden is only the surface.

As the visitor explores, fine threads of connection emerge from objects, spread through the landscape and reveal relationships with people, places, practices and concepts.

These connections might resemble:

- Roots spreading through soil.
- Branching coral formations.
- Vines winding around supports.
- Ripples passing across water.
- Delicate filaments of light.
- Hand-drawn annotations extending from a botanical illustration.

The visual metaphor must also function as an understandable information architecture.

Different relationships should be visually distinguishable, navigable and explained.

---

## 5. Visual design system

### 5.1 Art direction

Create an original illustrated world that combines the qualities of:

- A nineteenth-century botanical illustration.
- A beautifully printed ethnographic field notebook.
- A contemporary editorial illustration.
- An organic, interactive map.
- A subtly animated natural history museum installation.

The result should feel neither antiquarian nor futuristic, but like a new medium for experiencing ethnography.

Use textured, layered illustrations, fine linework, generous typography, organic shapes and restrained animation.

Avoid generic AI-generated tropical imagery, conventional dashboard aesthetics and fantasy-game visual conventions.

### 5.2 Colour palette

| Colour | Hex | Primary use |
|---|---|---|
| Deep lagoon | #102E32 | Immersive backgrounds |
| Reef turquoise | #54B9B2 | Water and spatial relationships |
| Garden green | #527B50 | Plants and cultivation |
| Young leaf | #B6CB87 | Growth and emerging connections |
| Coral pink | #DD826D | Highlights and discoveries |
| Volcanic earth | #795648 | Soil and material practices |
| Warm limestone | #F1E9D6 | Reading surfaces |
| Night indigo | #242C4B | Linguistic and symbolic exploration |
| Luminous gold | #E8C879 | Ritual relationships and significant details |

These colours are proposed design tokens, not claims about traditional Trobriand aesthetics or symbolism.

The interface should transition between light and dark visual environments according to context.

Use luminous colours sparingly so that moments of revelation feel special.

### 5.3 Typography

Use expressive editorial typography alongside highly legible interface text.

Suggested open-source fonts:

- **Fraunces:** expressive headings and chapter titles.
- **Literata:** long-form reading and ethnographic passages.
- **DM Sans:** navigation, labels and interactive controls.

Where needed, use a supplementary font that reliably supports all relevant linguistic characters and diacritics.

Allow Indigenous-language terms to occupy a prominent place in the visual hierarchy rather than treating them as secondary annotations.

### 5.4 Illustration

Commission or develop a consistent library of illustrated assets, including:

- Garden plots and paths.
- Village layouts.
- Yam houses.
- Yams and other crops.
- Vines, roots and vegetation.
- Gardening implements.
- Baskets and storage objects.
- Coral and coastal landscapes.
- Spatial relationships and land divisions.

Historical objects and architectural forms should be researched using documented illustrations, photographs and appropriate contemporary expertise.

Do not invent cultural motifs or decorative patterns and present them as authentic Trobriand designs.

### 5.5 Motion

Animation should be gentle, meaningful and organic.

Examples include roots growing to reveal connections, leaves unfurling as concepts are explored, ripples spreading across a network, and annotations appearing as though drawn by an invisible pen.

Motion should communicate information, not simply decorate it.

The experience must respect reduced-motion accessibility preferences.

### 5.6 Sound

Optional sound design could include appropriately sourced environmental recordings and subtle original ambient compositions.

Sound should be off by default.

Do not generate supposedly authentic chants, ritual performances or spoken magical formulae.

Any culturally specific audio must have appropriate provenance and permissions.

---

## 6. Information architecture

The experience should provide six interconnected ways of exploring the material.

| Area | Central question |
|---|---|
| The Living Garden | How is a garden connected to the rest of society? |
| The Turning Year | How do practices and relationships unfold through time? |
| The Journey of a Yam | What happens as an object moves through society? |
| The Web of Relations | How are people, places and obligations interconnected? |
| Words and Worlds | How do language, ritual and action relate? |
| The Field Notebook | How do we know what we think we know? |

All six areas should use the same underlying content and relationship model.

They are different perspectives on one world, not separate microsites.

---

## 7. The opening experience

### Arrival

The visitor arrives at a full-screen illustrated landscape.

A coral island emerges from deep turquoise water. Moving inland, the eye encounters vegetation, paths, cultivated plots and buildings.

The illustration should be informed by historical material but clearly labelled as an artistic reconstruction.

The title appears:

**Coral Gardens & Their Magic**

*Every garden contains a world.*

A short invitation explains:

> Explore a garden in the Trobriand Islands as documented in a remarkable ethnography. Discover how plants, people, land, language and magic become woven into a world of relationships.

Primary action: **Enter the garden**

Secondary action: **About this world**

### The first discovery

The visitor enters an illustrated garden and is invited to select a yam.

A botanical illustration and a short explanation appear.

A fine thread extends from the yam towards a second object or concept.

The visitor follows the thread and discovers a social relationship.

Additional connections emerge.

Within the first minute, the visitor should understand the fundamental premise: this is not simply a garden, but an entry point into a complex social world.

Do not introduce a lengthy tutorial before the first discovery.

---

## 8. Core experience: The Living Garden

The Living Garden is the central hub and signature interaction.

### 8.1 Illustrated landscape

Create a richly illustrated, zoomable environment based on a carefully selected historical example, ideally drawing on Malinowski's documentation of Omarakana.

The landscape should include:

- Cultivated plots.
- Paths and boundaries.
- Crops at different stages of growth.
- Gardening structures and implements.
- Village buildings and storage structures.
- Relevant places associated with agricultural and ritual practices.

Distinguish documented geographical details from schematic reconstruction.

### 8.2 Interactive objects

Selectable elements should be integrated into the illustration itself.

Hovering or focusing on an interactive element reveals a subtle outline and label.

Selecting it opens a contextual panel containing:

- Its name.
- Relevant Indigenous-language terminology.
- A concise explanation.
- Its significance within the ethnography.
- Connected objects, concepts, people or practices.
- Relevant source passages.
- Any important interpretive uncertainties.

The panel should feel like opening an illustrated page rather than a software modal.

### 8.3 Layers of meaning

Visitors can reveal different layers over the landscape.

| Layer | Reveals |
|---|---|
| Land | Plots, boundaries, tenure and access |
| Growth | Crops, soil, cultivation and techniques |
| People | Social roles, work and relationships |
| Exchange | Produce, gifts, obligations and prestige |
| Words | Terminology, linguistic distinctions and speech |
| Magic | Documented ritual relationships and practices |

The layers can be combined.

For example, activating Land and People should reveal relationships between territory and social organisation.

Activating Growth and Magic should reveal how ritual and cultivation are associated within Malinowski's account, without asserting supernatural causation.

### 8.4 Connection trails

When an object is selected, show its relevant relationships as fine, labelled threads.

Initially reveal only a small number of meaningful connections.

Allow the visitor to follow each connection, progressively expanding their exploration.

A breadcrumb-like trail records their journey and permits them to retrace their steps.

### 8.5 A world that grows

As visitors explore, a small organic map of their discoveries grows in the corner of the screen.

It resembles a branching root or coral structure.

This is a personal record of exploration, not a completion score.

Selecting a branch returns the visitor to a previously discovered concept.

---

## 9. The Turning Year

Create an interactive agricultural calendar that reveals the temporal organisation of gardening.

### Interaction

The centrepiece is a circular or spiral calendar, surrounded by illustrated vegetation at different stages of growth.

Visitors can move through the documented agricultural cycle.

The Living Garden changes accordingly.

Show relationships between:

- Preparation of land.
- Planting.
- Tending and weeding.
- Growth.
- Harvest.
- Storage.
- Distribution.
- Associated ceremonies.
- Changes in collective activity and social obligations.

Use a source-specific agricultural chronology. Do not impose a universal Western month-by-month calendar where the evidence does not justify one.

### Multiple temporal rhythms

Allow the visitor to toggle between overlapping timelines:

- Ecological processes.
- Agricultural labour.
- Ritual practices.
- Social organisation.
- Exchange and distribution.

The aim is to show how a society coordinates different kinds of activity through time.

Where chronology varies between places or accounts, make this visible.

---

## 10. The Journey of a Yam

This is the flagship guided narrative and the recommended starting point for newcomers.

### Concept

Follow an illustrative yam through a sequence of documented contexts.

A possible route is:

Seed yam → Garden plot → Cultivation → Harvest → Gift or transfer → Yam house → Consumption

The route is illustrative rather than a claim that every yam follows the same path.

### Experience

At each stage, the visitor sees the yam in a different physical and social context.

New relationships are revealed:

- Who has access to the land?
- Who cultivates it?
- What knowledge and practices are involved?
- Who may receive the produce?
- What relationships are expressed through its transfer?
- How might its storage or display become socially significant?

As the yam moves, the surrounding network becomes more complex.

The same physical object acquires different social meanings.

### Narrative design

Each stage should contain:

- A beautiful illustration.
- A short piece of explanatory writing.
- One or two meaningful interactions.
- Links into the wider atlas.
- Direct references to relevant ethnographic evidence.

Where multiple pathways are documented, allow the visitor to choose which one to follow.

Do not invent biographies, dialogue or individual motives to make the story more entertaining.

Target duration: approximately five to eight minutes.

---

## 11. The Web of Relations

Create an organic, interactive knowledge graph.

The graph should resemble a living root system or coral colony rather than a conventional network analysis dashboard.

### Nodes

Nodes may represent:

- People and documented social roles.
- Kinship concepts.
- Social groups.
- Places.
- Objects and plants.
- Gardening practices.
- Rituals.
- Linguistic concepts.
- Rights and obligations.
- Historical events or periods.
- Ethnographic interpretations.

### Relationships

Edges should represent explicitly defined relationships such as:

- Cultivates.
- Gives to.
- Receives from.
- Has access to.
- Is associated with.
- Precedes.
- Takes place at.
- Is described by.
- Is interpreted as.
- Is disputed by.

Relationship labels should be visible on selection.

Do not use an undifferentiated “related to” relationship when a more meaningful description is possible.

### Navigation

Visitors can:

- Focus on a concept and its immediate relationships.
- Expand or collapse branches.
- Filter by relationship type.
- Compare two concepts.
- Follow a documented path between them.
- Return to the associated spatial or temporal context.

### Special interaction: Connect two things

Allow visitors to select two apparently unrelated concepts, such as a yam house and a kinship relationship.

Reveal one or more documented paths connecting them.

Provide a short explanation of why the connection matters.

Graph paths must be treated as chains of documented associations, not automatically as evidence of causal relationships.

This feature should encourage visitors to ask increasingly interesting questions.

---

## 12. Words and Worlds

This area draws primarily on Volume II of the monograph.

Its purpose is to explore the relationship between language, meaning, context and action.

### 12.1 The garden lexicon

Create an explorable illustrated lexicon of gardening-related terminology.

Each entry should contain, where available:

- The original term and spelling.
- Alternative or contemporary spellings.
- Translation or gloss.
- Relevant context.
- Malinowski's interpretation.
- Connected objects and practices.
- Later linguistic commentary.
- Source references.

Where words lack a straightforward English equivalent, preserve this complexity.

### 12.2 Words in context

Allow visitors to move between a term and the situation in which it is used.

For example, a word referring to a gardening unit can lead back to the corresponding spatial representation.

Language should be integrated into the world rather than confined to a glossary.

### 12.3 The ethnography of magic

Create a contemplative visual environment exploring the documented relationships between ritual, words, objects, authority, knowledge and agricultural activity.

A possible interface uses delicately illuminated connections between associated concepts.

The aim is to understand the place of magical practices in social life and Malinowski's interpretation of language, not to reproduce magic as an executable system.

Do not publish, translate, animate or invite visitors to perform culturally restricted formulae without appropriate permission.

Provide meaningful contextual interpretation even when particular materials cannot be reproduced.

---

## 13. The Field Notebook

Make the scholarly foundations of the experience visible.

The Field Notebook is both a standalone research area and a contextual panel available throughout the atlas.

### Contents

Include:

- A searchable index of source passages.
- Historical photographs and illustrations, subject to permissions.
- A glossary.
- A bibliography.
- Notes on historical and colonial context.
- Explanations of interpretive choices.
- A methodology for constructing the atlas.
- A record of corrections and revisions.
- Contributions and critiques from later scholarship.

### Layers of interpretation

Use clearly labelled categories to distinguish:

**Documented account** — material recorded in the historical sources.

**Reported knowledge** — accounts attributed to particular people or communities, where documented.

**Malinowski's interpretation** — his theoretical or explanatory claims.

**Later scholarship** — subsequent research, critiques or reinterpretations.

**Illustrative reconstruction** — visual or narrative choices made by the project team.

**Uncertainty** — unresolved questions, variation or conflicting evidence.

Selecting a claim should allow the visitor to inspect the source behind it.

The project should not treat Malinowski as an infallible narrator.

---

## 14. Navigation and interface

### Persistent navigation

Provide understated but consistently accessible navigation:

- Garden
- Year
- Journey
- Relations
- Words
- Notebook

The Living Garden serves as the default home.

Global search should be available from every area.

### Contextual navigation

The primary way of navigating should be through the content itself.

A yam selected in the graph should be the same conceptual entity as a yam selected in the garden or encountered in the guided narrative.

Where practical, retain the selected entity when changing perspectives.

### Search

Visitors should be able to search using:

- English terminology.
- Documented Indigenous-language terminology.
- Places.
- Objects.
- Social concepts.
- Practices.
- Source passages.

### Deep linking

Every entity and guided narrative stage should have a shareable URL.

The back button should work predictably.

A visitor should be able to send someone directly to a particular concept or relationship.

### Mobile design

Do not simply shrink the desktop experience.

Use simplified illustrations, touch-friendly hotspots, bottom sheets and focused relationship trails.

Preserve the sense of exploration on smaller screens.

---

## 15. Content and data architecture

The underlying content model is central to the success of the project.

Build the experience around a curated knowledge graph supported by a structured source corpus.

### 15.1 Source passages

Digitise, structure and verify relevant material from both volumes.

Each passage should record:

- Unique identifier.
- Source and edition.
- Volume.
- Part and chapter.
- Printed page number.
- Digital scan location, where available.
- Text or permitted excerpt.
- OCR verification status.
- Reproduction permissions.
- Editorial notes.

Preserve original spelling and terminology where appropriate.

OCR-derived text, especially Indigenous-language material, must be checked before publication.

### 15.2 Entities

Each entity should have:

- Stable unique identifier and URL slug.
- Entity type.
- Display name.
- Indigenous-language name or names, where appropriate.
- Alternative names and spellings.
- Short public-facing summary.
- Extended explanation.
- Spatial context.
- Temporal context.
- Associated visual assets.
- Source references.
- Interpretive and cultural-sensitivity notes.
- Review status.

### 15.3 Relationships

Each relationship should have:

- Stable unique identifier.
- Source and target entity identifiers.
- Relationship type.
- Plain-language explanation.
- Supporting passage or passages.
- Relevant historical and geographical scope.
- Evidence or interpretation category.
- Uncertainty or competing interpretations.
- Publication and review status.

Relationships are first-class content, not merely visual connections.

### 15.4 Other structured content

Maintain separate data structures for:

- Agricultural events and sequences.
- Spatial features and illustration coordinates.
- Guided narrative stages.
- Historical and contemporary sources.
- Editorial contributions.
- Glossary entries.
- Asset metadata and permissions.

### 15.5 Content authoring

Use version-controlled Markdown, JSON or YAML files for the prototype.

Content should be editable independently of application code.

Include automated checks for:

- Broken relationships.
- Missing source references.
- Duplicate identifiers.
- Invalid entity types.
- Missing asset attribution.
- Unreviewed or culturally restricted material.
- Broken internal links.

---

## 16. Responsible use of AI

AI can accelerate the construction of the knowledge graph but must not become the authority behind the ethnography.

### Appropriate uses

- Proposing entities and relationships from source passages.
- Assisting with corpus segmentation.
- Suggesting glossary cross-references.
- Identifying potentially connected passages.
- Drafting accessible summaries for human review.
- Flagging possible inconsistencies.

### Restrictions

- Do not publish unverified AI-extracted relationships.
- Do not invent ethnographic facts.
- Do not generate supposedly authentic cultural artefacts.
- Do not create conversational agents impersonating Trobriand Islanders.
- Do not simulate culturally sensitive rituals.
- Do not assume that AI-generated translations of Indigenous-language material are reliable.

If a conversational research assistant is introduced later, it should answer using approved source material, cite passages and acknowledge uncertainty.

A live AI service is not necessary for the MVP.

---

## 17. Ethnographic integrity and cultural responsibility

The project represents a historical ethnographic account of a living culture.

It must not confuse the society described in the early twentieth century with contemporary Trobriand life.

### Requirements

- Clearly communicate the historical scope of the material.
- Acknowledge the colonial conditions in which the ethnography was produced.
- Avoid presenting the culture as homogeneous or unchanging.
- Recognise variation, disagreement and uncertainty.
- Include subsequent anthropological and linguistic scholarship.
- Seek meaningful collaboration with Trobriand scholars, community representatives and cultural knowledge holders.
- Budget for their time, expertise and editorial participation.
- Respect restrictions on the reproduction and interpretation of cultural knowledge.
- Establish an accessible corrections and concerns process.
- Verify copyright, archival permissions and cultural permissions separately.

Public availability of a historical source does not automatically confer permission to reproduce all the knowledge contained within it.

A publicly released edition should be subject to an appropriate cultural and editorial review.

---

## 18. Technical approach

### Suggested architecture

Build a responsive, static-first web application.

Recommended technologies:

| Component | Suggested technology |
|---|---|
| Application | Astro with TypeScript |
| Interactive components | Svelte or React islands |
| Illustrated garden | SVG with interactive hotspots |
| Data visualisation | D3.js |
| Knowledge graph | D3.js, with precomputed layouts where useful |
| Content | Markdown, JSON and YAML |
| Search | MiniSearch or equivalent |
| Animation | CSS, SVG and the Web Animations API |
| Hosting | GitHub Pages or Cloudflare Pages |
| Testing | Playwright and automated accessibility checks |

Alternative frameworks are acceptable where they materially simplify implementation.

### Architecture principles

- No user account requirement.
- No server dependency for core exploration.
- No API key required by visitors.
- Keep the graph independent of the presentation layer.
- Lazy-load large illustrations.
- Use SVG where it enables accessible interaction.
- Use local storage for optional personal exploration history.
- Support direct links to individual entities.
- Maintain a version-controlled content corpus.

The MVP should be deployable on inexpensive or free static hosting.

### Accessibility

Target WCAG 2.2 AA.

All essential content must be accessible without relying on colour, animation, spatial navigation or graph visualisation alone.

Provide keyboard navigation, descriptive text alternatives, reduced-motion support and an equivalent textual explorer.

---

## 19. Minimum viable product

The MVP should be a small, exquisitely crafted world rather than an incomplete representation of the entire book.

### Required features

1. A distinctive illustrated landing page.
2. One explorable garden environment.
3. Four functioning layers of meaning.
4. Approximately 15–20 interactive landscape hotspots.
5. Approximately 40–60 reviewed knowledge graph entities.
6. Approximately 80–120 meaningful, source-backed relationships.
7. A guided Journey of a Yam narrative.
8. A simplified agricultural calendar.
9. A focused interactive relationship explorer.
10. A small illustrated glossary.
11. Source references and the Field Notebook.
12. Responsive and accessible navigation.
13. Clear historical, editorial and cultural framing.

These content quantities are indicative targets, subordinate to evidence quality.

### The vertical slice

Before constructing the full MVP, implement one complete exploration pathway:

**Yam → Garden plot → Cultivation → Agricultural calendar → Social obligation → Recipient → Yam house → Source passage**

This pathway should demonstrate the complete experience architecture:

- Spatial exploration.
- Movement between perspectives.
- Relationships revealed through interaction.
- Beautiful visual design.
- Source-backed interpretation.
- Return navigation.

The vertical slice should use verified material; placeholders must be clearly labelled and excluded from public release.

### Out of scope for the MVP

- Complete digitisation of both volumes.
- Photorealistic 3D reconstruction.
- An agricultural simulation.
- AI-generated characters.
- Multiplayer interactions.
- User accounts.
- Live conversational AI.
- Full coverage of every island and village.
- Reproduction of restricted cultural material.

---

## 20. Future development

### Phase 2: A richer ethnographic world

Expand the number of documented places, agricultural practices, objects, terms and relationships.

Add comparisons between places and gardening systems.

Develop richer views of kinship, authority and land tenure.

### Phase 3: Multiple voices

Introduce contemporary scholarship, authorised contributions from Trobriand people, historical critiques and alternative interpretations.

Allow visitors to compare accounts from different periods and perspectives.

Where accounts disagree, represent disagreement rather than forcing a synthesis.

### Phase 4: Explore the system

Introduce richer ways to investigate relationships.

Potential features include:

- Finding connections between arbitrary concepts.
- Building and annotating personal knowledge maps.
- Guided enquiries into particular anthropological questions.
- Comparing different theories of social and cultural organisation.
- Exploring how different descriptions relate to one another.

### Phase 5: The living monograph

Generalise the underlying platform so that other ethnographic monographs can be transformed into similarly explorable worlds.

Potentially develop an open-source toolkit for interactive ethnography, including shared content schemas, spatial exploration components and evidence management.

---

## 21. Success criteria

### Experience

Visitors should:

- Understand the central premise within one minute.
- Find the environment beautiful and inviting.
- Discover meaningful connections without needing extensive instructions.
- Feel encouraged to explore beyond their initial question.
- Be able to navigate without becoming disoriented.

### Learning

After a short exploration, visitors should be able to explain:

- Why a garden is more than an agricultural space.
- How material objects can embody social relationships.
- How gardening, exchange, land, language and ritual intersect.
- Why historical ethnographies require contextual and critical interpretation.

### Technical quality

- All published substantive claims have source references.
- All published graph relationships have documented support.
- No restricted or unapproved material is publicly exposed.
- Every major perspective is navigable by keyboard.
- Core functionality works on mobile and desktop.
- All substantive content can be updated without changing application code.
- Deep links and return navigation work reliably.

### Qualitative testing

Test the prototype with people unfamiliar with anthropology, anthropology students or researchers, and appropriate cultural advisers.

Observe whether visitors discover relationships, understand the distinction between evidence and reconstruction, and feel curious rather than overwhelmed.

---

## 22. Deliverables

The designer and developer should provide:

1. A distinctive visual identity and design system.
2. Desktop and mobile designs for all MVP views.
3. A reusable illustrated asset library.
4. A working vertical-slice prototype.
5. A structured and documented content schema.
6. A verified initial content dataset.
7. A responsive, deployable MVP.
8. Automated tests and accessibility checks.
9. Documentation for extending the atlas.
10. An editorial, cultural review and publication workflow.
11. A roadmap for subsequent development.

The project should be designed so that its content can continue growing without requiring a fundamental redesign.

---

## 23. Initial source material

Primary sources:

- Bronisław Malinowski (1935), *Coral Gardens and Their Magic*, Volume I: The Description of Gardening.
- Bronisław Malinowski (1935), *Coral Gardens and Their Magic*, Volume II: The Language and the Magic of Gardening.

Digital resources:

- [Volume I — Polish Academy of Sciences digital collection](https://rcin.org.pl/dlibra/publication/20340/edition/42199)
- [Volume II — Polish Academy of Sciences digital collection](https://www.rcin.org.pl/ifis/dlibra/publication/20341/edition/31535/content)
- [eHRAF World Cultures — Volume I](https://ehrafworldcultures.yale.edu/cultures/ol06/documents/002)
- [eHRAF World Cultures — Volume II](https://ehrafworldcultures.yale.edu/cultures/ol06/documents/003)

Subsequent research should identify relevant contemporary Trobriand scholarship, linguistic research, archival photographs, maps, illustrations and appropriate community collaborators.

These resources are research starting points, not blanket permissions for republication.

---

## 24. The creative north star

Imagine a visitor entering an illustrated garden.

They select a yam.

A tiny thread of light emerges from its roots.

They follow the thread and discover a relationship between people. From that relationship emerges a connection to a place, then to a practice, then to a word, then to a passage written a century ago.

They return to the garden.

Nothing physical has changed, yet the garden now looks different. It is richer, denser and more meaningful than it was before.

That transformation in the visitor's perception is what we are designing for.

**Make the invisible visible.**

import { normalizeSearch } from '../../lib/search';
import { useEffect, useId, useMemo, useState } from 'react';
import type { JSX, KeyboardEvent } from 'react';
import type {
  AtlasEntity,
  AtlasRelationship,
  AtlasViewProps,
  EvidenceCategory,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { RELATIONSHIP_META } from '../relations/graphHelpers';
import './FieldNotebookView.css';

type NotebookTab = 'passages' | 'layers' | 'essays' | 'bibliography';

const TAB_ORDER: NotebookTab[] = ['passages', 'layers', 'essays', 'bibliography'];

interface InterpretationLayerSpec {
  id: EvidenceCategory;
  label: string;
  shortDesc: string;
  extendedNote: string;
}

const SIX_INTERPRETATION_LAYERS: InterpretationLayerSpec[] = [
  {
    id: 'documented_account',
    label: 'Documented account',
    shortDesc: 'Material recorded directly in the historical sources.',
    extendedNote:
      'Concrete practices, spatial layouts, tools, crop sequences, and public events recorded by Malinowski in Kiriwina (1915–1918) or verified archival records.',
  },
  {
    id: 'reported_knowledge',
    label: 'Reported knowledge',
    shortDesc: 'Accounts attributed to Trobriand speakers or communities.',
    extendedNote:
      'Statements, classifications, local charters, and explanations explicitly attributed in the ethnography to Kiriwinian interlocutors, garden magicians, or community traditions.',
  },
  {
    id: 'malinowski_interpretation',
    label: "Malinowski's interpretation",
    shortDesc: 'His theoretical or functionalist explanatory claims.',
    extendedNote:
      'Malinowski’s own analytical models — such as psychological confidence theories of magic, functional integration, or his reading of urigubu as marriage tribute — distinguished from primary observation.',
  },
  {
    id: 'later_scholarship',
    label: 'Later scholarship',
    shortDesc: 'Subsequent research, critiques, or reinterpretations.',
    extendedNote:
      'Reassessments by Annette Weiner (women’s doba wealth), Stanley Tambiah (performative speech acts), Edmund Leach, Gunter Senft (Kilivila linguistics), and historians of colonial Papua.',
  },
  {
    id: 'illustrative_reconstruction',
    label: 'Illustrative reconstruction',
    shortDesc: 'Visual, spatial, or narrative synthesis by the atlas team.',
    extendedNote:
      'Bespoke botanical drawings, composite Omarakana landscape zones, and illustrative yam pathways crafted for clarity where historical plans are schematic or archival photo permissions are restricted.',
  },
  {
    id: 'uncertainty',
    label: 'Uncertainty',
    shortDesc: 'Unresolved questions, district variation, or conflicting evidence.',
    extendedNote:
      'Places where inland Omarakana differs from coastal Vakuta or Sinaketa, where accounts diverge across decades, or where historical colonial documentation leaves open questions.',
  },
];

const PRIMARY_DIGITAL_EDITIONS = [
  {
    title: 'Volume I — Polish Academy of Sciences (RCIN Digital Collection)',
    detail: 'Coral Gardens and Their Magic, Vol. I: The Description of Gardening (1935)',
    url: 'https://rcin.org.pl/dlibra/publication/20340/edition/42199',
  },
  {
    title: 'Volume II — Polish Academy of Sciences (RCIN Digital Collection)',
    detail:
      'Coral Gardens and Their Magic, Vol. II: The Language and the Magic of Gardening (1935)',
    url: 'https://www.rcin.org.pl/ifis/dlibra/publication/20341/edition/31535/content',
  },
  {
    title: 'eHRAF World Cultures — Volume I (OL06 Trobriands)',
    detail: 'Indexed ethnographic corpus record at Yale Human Relations Area Files',
    url: 'https://ehrafworldcultures.yale.edu/cultures/ol06/documents/002',
  },
  {
    title: 'eHRAF World Cultures — Volume II (OL06 Trobriands)',
    detail: 'Indexed linguistic and ritual analysis record at Yale eHRAF',
    url: 'https://ehrafworldcultures.yale.edu/cultures/ol06/documents/003',
  },
];

export function FieldNotebookView(
  props: AtlasViewProps & { highlightedPassageId?: string | null },
): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    highlightedPassageId,
    notebookSection,
    onSelectEntity,
    onNavigate,
    onInspectPassage,
  } = props;

  const uid = useId();
  const [activeTab, setActiveTab] = useState<NotebookTab>('passages');
  const [localHighlightId, setLocalHighlightId] = useState<string | null>(
    highlightedPassageId ?? null,
  );

  // Source Passage Index filters
  const [passageQuery, setPassageQuery] = useState<string>('');
  const [volumeFilter, setVolumeFilter] = useState<'all' | 'vol1' | 'vol2' | 'later'>('all');
  const [passageLayerFilter, setPassageLayerFilter] = useState<EvidenceCategory | 'all'>(
    'all',
  );

  // Six Layers of Interpretation Explorer active category
  const [activeLayerCategory, setActiveLayerCategory] = useState<EvidenceCategory>(
    'documented_account',
  );

  // Critical Essays active essay
  const [activeEssayId, setActiveEssayId] = useState<string>(
    () => dataset.essays[0]?.id ?? '',
  );

  // Bibliography search
  const [bibQuery, setBibQuery] = useState<string>('');

  const entityMap = useMemo(
    () => new Map(dataset.entities.map((e) => [e.id, e])),
    [dataset.entities],
  );

  useEffect(() => {
    if (!notebookSection || highlightedPassageId) return;
    if (notebookSection === 'sources') setActiveTab('passages');
    const frame = requestAnimationFrame(() => {
      document.getElementById(notebookSection === 'sources' ? `${uid}-passage-search` : 'gift-readings')?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [notebookSection, highlightedPassageId, uid]);

  const glossary = useMemo(() => new Map([
    ...dataset.lexicon.flatMap(entry =>
      entry.altSpellings.map(spelling => [normalizeSearch(spelling), entry.entityId] as const)),
    ...dataset.lexicon.map(entry => [normalizeSearch(entry.term), entry.entityId] as const),
  ]), [dataset.lexicon]);

  // Sync incoming highlightedPassageId prop
  useEffect(() => {
    setLocalHighlightId(highlightedPassageId ?? null);
    if (!highlightedPassageId) return;
    setActiveTab('passages');
    setPassageQuery('');
    setVolumeFilter('all');
    setPassageLayerFilter('all');

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`notebook-passage-${highlightedPassageId}`);
      if (el) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedPassageId]);

  const jumpToPassageInNotebook = (passageId: string) => {
    setLocalHighlightId(passageId);
    setActiveTab('passages');
    setPassageQuery('');
    setVolumeFilter('all');
    setPassageLayerFilter('all');
    onInspectPassage(passageId);

    window.setTimeout(() => {
      const el = document.getElementById(`notebook-passage-${passageId}`);
      if (el) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    }, 50);
  };

  // Reverse index: passageId -> backed entities & relationships
  const backedByPassage = useMemo(() => {
    const map = new Map<
      string,
      { entities: AtlasEntity[]; relationships: AtlasRelationship[] }
    >();
    for (const p of dataset.passages) {
      map.set(p.id, { entities: [], relationships: [] });
    }
    for (const ent of dataset.entities) {
      for (const pid of ent.passageIds) {
        map.get(pid)?.entities.push(ent);
      }
    }
    for (const rel of dataset.relationships) {
      for (const pid of rel.passageIds) {
        map.get(pid)?.relationships.push(rel);
      }
    }
    return map;
  }, [dataset.passages, dataset.entities, dataset.relationships]);

  // Counts & grouped claims per EvidenceCategory
  const layerStats = useMemo(() => {
    const map = new Map<
      EvidenceCategory,
      {
        entities: AtlasEntity[];
        relationships: AtlasRelationship[];
        passagesCount: number;
        reconstructionHotspotsCount: number;
        totalClaims: number;
      }
    >();

    for (const spec of SIX_INTERPRETATION_LAYERS) {
      const ents = dataset.entities.filter((e) =>
        spec.id === 'uncertainty'
          ? e.evidenceCategory === 'uncertainty' || Boolean(e.uncertainties)
          : e.evidenceCategory === spec.id,
      );
      const rels = dataset.relationships.filter((r) =>
        spec.id === 'uncertainty'
          ? r.evidenceCategory === 'uncertainty' || Boolean(r.uncertaintyNote)
          : r.evidenceCategory === spec.id,
      );
      const pCount = dataset.passages.filter(
        (p) => p.evidenceCategory === spec.id,
      ).length;
      const hCount =
        spec.id === 'illustrative_reconstruction'
          ? dataset.hotspots.filter((h) => h.isReconstruction).length
          : 0;

      map.set(spec.id, {
        entities: ents,
        relationships: rels,
        passagesCount: pCount,
        reconstructionHotspotsCount: hCount,
        totalClaims: ents.length + rels.length + hCount,
      });
    }
    return map;
  }, [dataset.entities, dataset.relationships, dataset.passages, dataset.hotspots]);

  const filteredPassages = useMemo(() => {
    const q = passageQuery.trim().toLowerCase();
    const list = dataset.passages.filter((p) => {
      if (volumeFilter === 'vol1' && p.volume !== 1) return false;
      if (volumeFilter === 'vol2' && p.volume !== 2) return false;
      if (volumeFilter === 'later' && p.volume !== null) return false;
      if (passageLayerFilter !== 'all' && p.evidenceCategory !== passageLayerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.sourceTitle.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        String(p.year).includes(q) ||
        p.chapter.toLowerCase().includes(q) ||
        p.pages.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.contextSummary.toLowerCase().includes(q) ||
        p.editorialNotes.toLowerCase().includes(q) ||
        p.indigenousTerms.some((t) => t.toLowerCase().includes(q))
      );
    });

    // Put highlighted passage at top only if not scrolling, or preserve natural order so scroll works predictably
    return list;
  }, [dataset.passages, passageQuery, volumeFilter, passageLayerFilter]);

  const filteredBibliography = useMemo(() => {
    const q = bibQuery.trim().toLowerCase();
    if (!q) return dataset.bibliography;
    return dataset.bibliography.filter(
      (b) =>
        b.authors.toLowerCase().includes(q) ||
        String(b.year).includes(q) ||
        b.title.toLowerCase().includes(q) ||
        b.publication.toLowerCase().includes(q) ||
        b.roleInAtlas.toLowerCase().includes(q),
    );
  }, [dataset.bibliography, bibQuery]);

  const activeEssay =
    dataset.essays.find((e) => e.id === activeEssayId) ?? dataset.essays[0];

  const activeLayerSpec =
    SIX_INTERPRETATION_LAYERS.find((s) => s.id === activeLayerCategory) ??
    SIX_INTERPRETATION_LAYERS[0];

  const activeLayerGroup = layerStats.get(activeLayerSpec.id);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, current: NotebookTab) => {
    const idx = TAB_ORDER.indexOf(current);
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TAB_ORDER.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TAB_ORDER.length - 1;
    else return;

    e.preventDefault();
    const next = TAB_ORDER[nextIdx];
    setActiveTab(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  const selectedEntity = selectedEntityId ? entityMap.get(selectedEntityId) : undefined;

  return (
    <section className="cg-nb-root" aria-labelledby={`${uid}-title`}>
      <div className="cg-nb-container">
        {/* Scholarly Archive Header */}
        <header className="cg-nb-header">
          <h1 id={`${uid}-title`} className="cg-nb-title">
            The Field Notebook
          </h1>
          <button type="button" className="source-link" onClick={() => {
            setActiveTab('passages');
            requestAnimationFrame(() => document.getElementById(`${uid}-passage-search`)?.focus());
          }}>Search sources</button>
        </header>
        <section className="notebook-reading" aria-labelledby="gift-readings">
          <h2 id="gift-readings" tabIndex={-1}>Who receives the harvest?</h2>
          <div className="reading-pair">
            {['p-v1-12', 'p-ls-02'].map((id) => {
              const source = dataset.passages.find((item) => item.id === id);
              if (!source) return null;
              return (
                <article key={id}>
                  <h3>{source.author}<span>{source.year}</span></h3>
                  <p>{id === 'p-v1-12'
                    ? 'Malinowski described brothers carrying yams to their married sisters’ households. Following the baskets shows how a harvest brings two households together.'
                    : 'Weiner followed what happened after the yams arrived. She traced the claims created through marriage and the part women’s wealth played in later exchanges.'}</p>
                  <button className="source-link" onClick={() => onInspectPassage(id)}>Read the source<span className="sr-only"> by {source.author}</span></button>
                  <cite>{source.sourceTitle}{source.volume ? ', vol. I' : ''}, {source.pages}</cite>
                </article>
              );
            })}
          </div>
        </section>

        {/* Always-Visible Six Layers of Interpretation Key (SPEC Section 13) */}
        <section
          className="cg-nb-layers-ribbon"
          aria-labelledby={`${uid}-six-layers-heading`}
        >
          <div className="cg-nb-ribbon-header">
            <h2 id={`${uid}-six-layers-heading`} className="cg-nb-ribbon-title">
              Six Layers of Interpretation
            </h2>
            <p className="cg-nb-ribbon-note">
              Malinowski is not treated as an infallible narrator — select any category to
              inspect how claims are classified:
            </p>
          </div>

          <div className="cg-nb-six-grid">
            {SIX_INTERPRETATION_LAYERS.map((layer) => {
              const stats = layerStats.get(layer.id);
              const isSelectedInExplorer =
                activeTab === 'layers' && activeLayerCategory === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  className="cg-nb-layer-chip"
                  data-active={isSelectedInExplorer ? 'true' : 'false'}
                  onClick={() => {
                    setActiveLayerCategory(layer.id);
                    setActiveTab('layers');
                  }}
                >
                  <span className="cg-nb-layer-chip-name">
                    <span>{layer.label}</span>
                    <span>({stats?.totalClaims ?? 0})</span>
                  </span>
                  <span className="cg-nb-layer-chip-desc">{layer.shortDesc}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary 4-Section Tablist */}
        <div
          className="cg-nb-tablist"
          role="tablist"
          aria-label="Field Notebook sections"
        >
          <button
            type="button"
            role="tab"
            id={`${uid}-tab-passages`}
            className="cg-nb-tab"
            aria-selected={activeTab === 'passages'}
            aria-controls={`${uid}-panel-passages`}
            tabIndex={activeTab === 'passages' ? 0 : -1}
            onClick={() => setActiveTab('passages')}
            onKeyDown={(e) => handleTabKeyDown(e, 'passages')}
          >
            Source Passage Index ({dataset.passages.length})
          </button>
          <button
            type="button"
            role="tab"
            id={`${uid}-tab-layers`}
            className="cg-nb-tab"
            aria-selected={activeTab === 'layers'}
            aria-controls={`${uid}-panel-layers`}
            tabIndex={activeTab === 'layers' ? 0 : -1}
            onClick={() => setActiveTab('layers')}
            onKeyDown={(e) => handleTabKeyDown(e, 'layers')}
          >
            Six Layers Explorer
          </button>
          <button
            type="button"
            role="tab"
            id={`${uid}-tab-essays`}
            className="cg-nb-tab"
            aria-selected={activeTab === 'essays'}
            aria-controls={`${uid}-panel-essays`}
            tabIndex={activeTab === 'essays' ? 0 : -1}
            onClick={() => setActiveTab('essays')}
            onKeyDown={(e) => handleTabKeyDown(e, 'essays')}
          >
            Context, Methodology &amp; Ethics ({dataset.essays.length})
          </button>
          <button
            type="button"
            role="tab"
            id={`${uid}-tab-bibliography`}
            className="cg-nb-tab"
            aria-selected={activeTab === 'bibliography'}
            aria-controls={`${uid}-panel-bibliography`}
            tabIndex={activeTab === 'bibliography' ? 0 : -1}
            onClick={() => setActiveTab('bibliography')}
            onKeyDown={(e) => handleTabKeyDown(e, 'bibliography')}
          >
            Bibliography &amp; Editions ({dataset.bibliography.length})
          </button>
        </div>

        {/* SECTION 1: SOURCE PASSAGE INDEX */}
        <div
          role="tabpanel"
          id={`${uid}-panel-passages`}
          aria-labelledby={`${uid}-tab-passages`}
          hidden={activeTab !== 'passages'}
          className="cg-nb-passage-list"
        >
        {activeTab === 'passages' && (
          <>
            <div className="cg-nb-toolbar">
              <div className="cg-nb-field">
                <label htmlFor={`${uid}-passage-search`} className="cg-nb-label">
                  Search Excerpts, Chapters, Authors, or Kilivila Terms
                </label>
                <input
                  id={`${uid}-passage-search`}
                  type="search"
                  className="cg-nb-input"
                  placeholder="e.g. Omarakana, urigubu, kamkokola, Weiner, Tambiah, Vol. II…"
                  value={passageQuery}
                  onChange={(e) => setPassageQuery(e.target.value)}
                />
              </div>

              <div className="cg-nb-field">
                <span className="cg-nb-label">Filter by Corpus Volume</span>
                <div className="cg-nb-pills" role="group" aria-label="Volume filter">
                  <button
                    type="button"
                    className="cg-nb-pill"
                    aria-pressed={volumeFilter === 'all'}
                    onClick={() => setVolumeFilter('all')}
                  >
                    All Sources
                  </button>
                  <button
                    type="button"
                    className="cg-nb-pill"
                    aria-pressed={volumeFilter === 'vol1'}
                    onClick={() => setVolumeFilter('vol1')}
                  >
                    Vol. I (1935): Gardening
                  </button>
                  <button
                    type="button"
                    className="cg-nb-pill"
                    aria-pressed={volumeFilter === 'vol2'}
                    onClick={() => setVolumeFilter('vol2')}
                  >
                    Vol. II (1935): Language &amp; Magic
                  </button>
                  <button
                    type="button"
                    className="cg-nb-pill"
                    aria-pressed={volumeFilter === 'later'}
                    onClick={() => setVolumeFilter('later')}
                  >
                    Later Scholarship
                  </button>
                </div>
              </div>
            </div>

            {/* Category sub-filter pills */}
            <div className="cg-nb-pills" role="group" aria-label="Filter passages by evidence layer">
              <button
                type="button"
                className="cg-nb-pill"
                aria-pressed={passageLayerFilter === 'all'}
                onClick={() => setPassageLayerFilter('all')}
              >
                All 6 Evidence Categories ({dataset.passages.length})
              </button>
              {SIX_INTERPRETATION_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  className="cg-nb-pill"
                  aria-pressed={passageLayerFilter === layer.id}
                  onClick={() =>
                    setPassageLayerFilter(
                      passageLayerFilter === layer.id ? 'all' : layer.id,
                    )
                  }
                >
                  {layer.label}
                </button>
              ))}
              {selectedEntity && (
                <button
                  type="button"
                  className="cg-nb-pill"
                  aria-pressed={passageQuery === (selectedEntity.kilivila ?? selectedEntity.name)}
                  onClick={() =>
                    setPassageQuery(
                      passageQuery
                        ? ''
                        : (selectedEntity.kilivila ?? selectedEntity.name),
                    )
                  }
                >
                  Active concept: {selectedEntity.kilivila ?? selectedEntity.name}
                </button>
              )}
            </div>

            {filteredPassages.map((passage) => {
              const isHighlighted = localHighlightId === passage.id;
              const backed = backedByPassage.get(passage.id);
              const layerLabel =
                SIX_INTERPRETATION_LAYERS.find(
                  (l) => l.id === passage.evidenceCategory,
                )?.label ?? passage.evidenceCategory;

              return (
                <article
                  key={passage.id}
                  id={`notebook-passage-${passage.id}`}
                  className="cg-nb-passage-card"
                  data-highlighted={isHighlighted ? 'true' : 'false'}
                  aria-label={`Source passage ${passage.id}: ${passage.sourceTitle}`}
                >
                  {isHighlighted && (
                    <div className="cg-nb-highlight-banner">
                      Highlighted Citation · {passage.id}
                    </div>
                  )}

                  <div className="cg-nb-passage-top">
                    <div>
                      <h3 className="cg-nb-citation-title">
                        {passage.author} ({passage.year}) —{' '}
                        <em>{passage.sourceTitle}</em>
                        {passage.volume
                          ? `, Volume ${passage.volume === 1 ? 'I' : 'II'}`
                          : ''}
                      </h3>
                      <p className="cg-nb-citation-sub">
                        {passage.part ? `${passage.part} · ` : ''}
                        {passage.chapter} · <strong>{passage.pages}</strong> ({passage.edition})
                      </p>
                    </div>

                    <div className="cg-nb-badges">
                      <span className="cg-nb-seal">{layerLabel}</span>
                      {passage.ocrVerified && (
                        <span className="cg-nb-seal cg-nb-seal-verified">
                          Text &amp; Orthography Verified
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="cg-nb-excerpt">
                    <strong>Atlas paraphrase</strong>
                    <p>{passage.excerpt}</p>
                  </div>

                  <p className="cg-nb-prose">
                    <strong>Contextual summary:</strong> {passage.contextSummary}
                  </p>

                  {passage.indigenousTerms.length > 0 && (
                    <div className="cg-nb-pills" aria-label="Attested Kilivila terms">
                      {passage.indigenousTerms.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="cg-nb-btn"
                          onClick={() => {
                            const id = glossary.get(normalizeSearch(term));
                            onNavigate('words', id ? { entityId: id } : { wordQuery: term });
                          }}
                        >
                          <em>{term}</em>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="cg-nb-meta-grid">
                    <div>
                      <strong>Editorial note:</strong> {passage.editorialNotes}
                    </div>
                    <div>
                      <strong>Permissions &amp; cultural scope:</strong>{' '}
                      {passage.permissionsNote}
                      {passage.scanUrl && (
                        <div style={{ marginTop: '0.3rem' }}>
                          <a
                            href={passage.scanUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cg-nb-link"
                          >
                            Consult archival digital edition ↗
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {backed &&
                    (backed.entities.length > 0 || backed.relationships.length > 0) && (
                      <div className="cg-nb-backed-row">
                        <span className="cg-nb-label" style={{ marginRight: '0.3rem' }}>
                          Backs {backed.entities.length} entities &amp;{' '}
                          {backed.relationships.length} relationships:
                        </span>
                        {backed.entities.slice(0, 8).map((ent) => (
                          <button
                            key={ent.id}
                            type="button"
                            className="cg-nb-btn"
                            onClick={() => onSelectEntity(ent.id, { openDrawer: true })}
                          >
                            {ent.kilivila ?? ent.name}
                          </button>
                        ))}
                        {backed.relationships.slice(0, 4).map((rel) => {
                          const s = entityMap.get(rel.source);
                          const t = entityMap.get(rel.target);
                          return (
                            <button
                              key={rel.id}
                              type="button"
                              className="cg-nb-btn"
                              onClick={() =>
                                onNavigate('relations', { entityId: rel.source })
                              }
                            >
                              {s?.kilivila ?? s?.name ?? rel.source}{' '}
                              {rel.label || RELATIONSHIP_META[rel.type].label}{' '}
                              {t?.kilivila ?? t?.name ?? rel.target}
                            </button>
                          );
                        })}
                      </div>
                    )}
                </article>
              );
            })}
          </>
        )}
        </div>

        {/* SECTION 2: SIX LAYERS OF INTERPRETATION EXPLORER */}
        <div
          role="tabpanel"
          id={`${uid}-panel-layers`}
          aria-labelledby={`${uid}-tab-layers`}
          hidden={activeTab !== 'layers'}
          className="cg-nb-passage-list"
        >
        {activeTab === 'layers' && (
          <>
            <article className="cg-nb-panel-box">
              <span className="cg-nb-eyebrow">Active Epistemological Layer</span>
              <h2 className="cg-nb-panel-title">{activeLayerSpec.label}</h2>
              <p className="cg-nb-prose">{activeLayerSpec.extendedNote}</p>
            </article>

            <div className="cg-nb-layers-explorer">
              {/* Entities in this category */}
              <section
                className="cg-nb-panel-box"
                aria-label={`Entities classified under ${activeLayerSpec.label}`}
              >
                <h3 className="cg-nb-panel-title">
                  Entities &amp; Reconstructions (
                  {(activeLayerGroup?.entities.length ?? 0) +
                    (activeLayerGroup?.reconstructionHotspotsCount ?? 0)}
                  )
                </h3>

                {activeLayerSpec.id === 'illustrative_reconstruction' &&
                  dataset.hotspots
                    .filter((h) => h.isReconstruction)
                    .slice(0, 6)
                    .map((hotspot) => (
                      <div key={hotspot.id} className="cg-nb-claim-card">
                        <strong>
                          Landscape Hotspot Reconstruction: {hotspot.label}
                          {hotspot.kilivila ? ` (${hotspot.kilivila})` : ''}
                        </strong>
                        <p className="cg-nb-prose">{hotspot.caption}</p>
                        <div>
                          <button
                            type="button"
                            className="cg-nb-btn cg-nb-btn-primary"
                            onClick={() =>
                              onNavigate('garden', { entityId: hotspot.entityId })
                            }
                          >
                            View in Living Garden
                          </button>
                        </div>
                      </div>
                    ))}

                {activeLayerGroup?.entities.map((ent) => (
                  <div key={ent.id} className="cg-nb-claim-card">
                    <div className="cg-nb-claim-entity-row">
                      <div className="cg-nb-mini-art">
                        <BotanicalArt name={ent.illustration} size={34} />
                      </div>
                      <div>
                        <strong>
                          {ent.kilivila ? `${ent.kilivila} — ${ent.name}` : ent.name}
                        </strong>
                        <div className="cg-nb-citation-sub">{ent.summary}</div>
                      </div>
                    </div>

                    {ent.uncertainties && (
                      <p className="cg-nb-prose">
                        <em>Documented uncertainty / variation:</em> {ent.uncertainties}
                      </p>
                    )}

                    <div className="cg-nb-pills">
                      <button
                        type="button"
                        className="cg-nb-btn cg-nb-btn-primary"
                        onClick={() => onSelectEntity(ent.id, { openDrawer: true })}
                      >
                        Open Folio
                      </button>
                      {ent.passageIds.map((pid) => (
                        <button
                          key={pid}
                          type="button"
                          className="cg-nb-btn"
                          onClick={() => jumpToPassageInNotebook(pid)}
                        >
                          Source: {pid}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </section>

              {/* Relationships in this category */}
              <section
                className="cg-nb-panel-box"
                aria-label={`Relationships classified under ${activeLayerSpec.label}`}
              >
                <h3 className="cg-nb-panel-title">
                  Typed Relationships ({activeLayerGroup?.relationships.length ?? 0})
                </h3>

                {activeLayerGroup && activeLayerGroup.relationships.length > 0 ? (
                  activeLayerGroup.relationships.map((rel) => {
                    const s = entityMap.get(rel.source);
                    const t = entityMap.get(rel.target);
                    return (
                      <div key={rel.id} className="cg-nb-claim-card">
                        <strong>
                          {s?.kilivila ?? s?.name ?? rel.source} →{' '}
                          <em>{rel.label || RELATIONSHIP_META[rel.type].label}</em> →{' '}
                          {t?.kilivila ?? t?.name ?? rel.target}
                        </strong>
                        <p className="cg-nb-prose">{rel.explanation}</p>
                        {rel.uncertaintyNote && (
                          <p className="cg-nb-prose">
                            <em>Competing reading / scope note:</em> {rel.uncertaintyNote}
                          </p>
                        )}
                        <div className="cg-nb-pills">
                          <button
                            type="button"
                            className="cg-nb-btn"
                            onClick={() =>
                              onNavigate('relations', { entityId: rel.source })
                            }
                          >
                            Trace in Web
                          </button>
                          {rel.passageIds.map((pid) => (
                            <button
                              key={pid}
                              type="button"
                              className="cg-nb-btn"
                              onClick={() => jumpToPassageInNotebook(pid)}
                            >
                              Inspect source ({pid})
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="cg-nb-prose">
                    Claims in this category are represented primarily through entity
                    records, landscape reconstructions, and critical apparatus notes on the
                    left.
                  </p>
                )}
              </section>
            </div>
          </>
        )}
        </div>

        {/* SECTION 3: CRITICAL ESSAYS, COLONIAL CONTEXT & ACCOUNTABILITY */}
        <div
          role="tabpanel"
          id={`${uid}-panel-essays`}
          aria-labelledby={`${uid}-tab-essays`}
          hidden={activeTab !== 'essays'}
          className="cg-nb-essays-layout"
        >
        {activeTab === 'essays' && (
          <>
            <nav className="cg-nb-essay-nav" aria-label="Critical essays table of contents">
              <span className="cg-nb-label" style={{ padding: '0.2rem 0.5rem' }}>
                Editorial Essays
              </span>
              {dataset.essays.map((essay) => (
                <button
                  key={essay.id}
                  type="button"
                  className="cg-nb-essay-nav-btn"
                  aria-current={activeEssay?.id === essay.id ? 'true' : undefined}
                  onClick={() => setActiveEssayId(essay.id)}
                >
                  {essay.title}
                </button>
              ))}
            </nav>

            {activeEssay && (
              <article className="cg-nb-essay-article">
                <header>
                  <p className="cg-nb-eyebrow">
                    Editorial &amp; Historical Framing ·{' '}
                    {activeEssay.category.replace(/_/g, ' ')}
                  </p>
                  <h2 className="cg-nb-essay-title">{activeEssay.title}</h2>
                  <p className="cg-nb-essay-subtitle">{activeEssay.subtitle}</p>
                </header>

                {activeEssay.paragraphs.map((para, idx) => (
                  <p key={idx} className="cg-nb-essay-para">
                    {para}
                  </p>
                ))}

                {activeEssay.passageIds.length > 0 && (
                  <div className="cg-nb-backed-row">
                    <span className="cg-nb-label">Referenced Source Passages:</span>
                    {activeEssay.passageIds.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        className="cg-nb-btn"
                        onClick={() => jumpToPassageInNotebook(pid)}
                      >
                        Inspect {pid}
                      </button>
                    ))}
                  </div>
                )}

                <aside
                  className="cg-nb-excerpt"
                  aria-label="Standing record on archival provenance, AI boundaries, and corrections"
                >
                  <strong>
                    Standing Editorial &amp; Cultural Review Commitment (v0.1):
                  </strong>{' '}
                  This digital atlas documents early twentieth-century Kiriwinian gardening
                  as recorded between 1915 and 1918 under British/Australian colonial
                  administration in Papua, and must never be conflated with contemporary
                  Trobriand life. All visual plates are original botanical and spatial
                  reconstructions (labelled <em>Illustrative Reconstruction</em>) rather
                  than unpermissioned archival photographs or invented cultural motifs; no
                  restricted magical spells are reproduced, voiced, or simulated; and every
                  graph relationship is human-verified against cited sources. Trobriand
                  scholars, cultural knowledge holders, and researchers are invited to
                  submit corrections, orthographic updates, or cultural-sensitivity review
                  requests via the project repository’s documented editorial workflow.
                </aside>
              </article>
            )}
          </>
        )}
        </div>

        {/* SECTION 4: BIBLIOGRAPHY & ARCHIVAL EDITIONS */}
        <div
          role="tabpanel"
          id={`${uid}-panel-bibliography`}
          aria-labelledby={`${uid}-tab-bibliography`}
          hidden={activeTab !== 'bibliography'}
          className="cg-nb-passage-list"
        >
        {activeTab === 'bibliography' && (
          <>
            <section
              className="cg-nb-panel-box"
              aria-labelledby={`${uid}-editions-heading`}
            >
              <h2 id={`${uid}-editions-heading`} className="cg-nb-panel-title">
                Primary 1935 Editions &amp; Digital Research Collections
              </h2>
              <p className="cg-nb-prose">
                Digital collections provide scholarly verification of page citations; as
                noted in the specification, public archival access is a research starting
                point rather than blanket cultural permission to republish restricted
                ritual material.
              </p>

              <div className="cg-nb-bib-grid">
                {PRIMARY_DIGITAL_EDITIONS.map((ed) => (
                  <div key={ed.url} className="cg-nb-claim-card">
                    <strong>{ed.title}</strong>
                    <p className="cg-nb-prose">{ed.detail}</p>
                    <a
                      href={ed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cg-nb-link"
                    >
                      Open digital collection ↗
                    </a>
                  </div>
                ))}
              </div>
            </section>

            <div className="cg-nb-field" style={{ maxWidth: '480px' }}>
              <label htmlFor={`${uid}-bib-search`} className="cg-nb-label">
                Filter Bibliography ({filteredBibliography.length} works)
              </label>
              <input
                id={`${uid}-bib-search`}
                type="search"
                className="cg-nb-input"
                placeholder="Filter by author, year, or topic (e.g. Weiner, Tambiah, Senft)…"
                value={bibQuery}
                onChange={(e) => setBibQuery(e.target.value)}
              />
            </div>

            <div className="cg-nb-bib-grid">
              {filteredBibliography.map((item) => (
                <article key={item.id} className="cg-nb-passage-card">
                  <div>
                    <span className="cg-nb-seal">{item.year}</span>
                    <h3
                      className="cg-nb-citation-title"
                      style={{ marginTop: '0.45rem' }}
                    >
                      {item.authors} — <em>{item.title}</em>
                    </h3>
                    <p className="cg-nb-citation-sub">{item.publication}</p>
                  </div>

                  <p className="cg-nb-prose">
                    <strong>Role in atlas:</strong> {item.roleInAtlas}
                  </p>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cg-nb-link"
                    >
                      Reference link ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
        </div>
      </div>
    </section>
  );
}

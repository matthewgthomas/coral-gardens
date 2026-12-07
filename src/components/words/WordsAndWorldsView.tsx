import { useEffect, useId, useMemo, useState } from 'react';
import type { JSX, KeyboardEvent } from 'react';
import type { AtlasViewProps, LexiconDomain } from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import {
  LEXICON_DOMAIN_META,
  MAGIC_CONSTELLATION_NODES,
  SPATIAL_CONTEXT_STATIONS,
  YAM_CLASSIFICATION_STAGES,
} from './wordsData';
import './WordsAndWorldsView.css';

type WordsMode = 'lexicon' | 'context' | 'magic';

const ALL_DOMAINS: LexiconDomain[] = [
  'land_space',
  'crops_growth',
  'labour_tools',
  'exchange_kinship',
  'magic_speech',
];

const MODE_ORDER: WordsMode[] = ['lexicon', 'context', 'magic'];

export function WordsAndWorldsView(props: AtlasViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    onSelectEntity,
    onNavigate,
    onInspectPassage,
  } = props;

  const uid = useId();
  const [mode, setMode] = useState<WordsMode>('lexicon');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [domainFilter, setDomainFilter] = useState<LexiconDomain | 'all'>('all');

  // Words in Context state
  const [activeStationId, setActiveStationId] = useState<string>(
    SPATIAL_CONTEXT_STATIONS[3]?.id ?? 'station-baleko',
  );

  // Ethnography of Magic constellation state
  const [activeConstellationId, setActiveConstellationId] = useState<string>('mc-megwa');

  const entityMap = useMemo(
    () => new Map(dataset.entities.map((e) => [e.id, e])),
    [dataset.entities],
  );

  const passageMap = useMemo(
    () => new Map(dataset.passages.map((p) => [p.id, p])),
    [dataset.passages],
  );

  const lexiconByEntity = useMemo(
    () => new Map(dataset.lexicon.map((l) => [l.entityId, l])),
    [dataset.lexicon],
  );

  // Sync incoming selectedEntityId with constellation or station when relevant
  useEffect(() => {
    if (!selectedEntityId) return;
    const matchStation = SPATIAL_CONTEXT_STATIONS.find(
      (s) => s.entityId === selectedEntityId,
    );
    if (matchStation) {
      setActiveStationId(matchStation.id);
    }
    const matchMagic = MAGIC_CONSTELLATION_NODES.find(
      (n) => n.entityId === selectedEntityId,
    );
    if (matchMagic) {
      setActiveConstellationId(matchMagic.id);
    }
  }, [selectedEntityId]);

  const domainCounts = useMemo(() => {
    const counts: Record<LexiconDomain, number> = {
      land_space: 0,
      crops_growth: 0,
      labour_tools: 0,
      exchange_kinship: 0,
      magic_speech: 0,
    };
    for (const entry of dataset.lexicon) {
      counts[entry.domain] = (counts[entry.domain] ?? 0) + 1;
    }
    return counts;
  }, [dataset.lexicon]);

  const filteredLexicon = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = dataset.lexicon.filter((entry) => {
      if (domainFilter !== 'all' && entry.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.altSpellings.some((s) => s.toLowerCase().includes(q)) ||
        entry.gloss.toLowerCase().includes(q) ||
        entry.untranslatabilityNote.toLowerCase().includes(q) ||
        entry.contextOfUse.toLowerCase().includes(q) ||
        entry.malinowskiInterpretation.toLowerCase().includes(q) ||
        entry.laterCommentary.toLowerCase().includes(q)
      );
    });

    // Place entry matching selectedEntityId first when unfiltered by query so context is immediate
    return [...list].sort((a, b) => {
      if (!q && selectedEntityId) {
        if (a.entityId === selectedEntityId && b.entityId !== selectedEntityId) return -1;
        if (b.entityId === selectedEntityId && a.entityId !== selectedEntityId) return 1;
      }
      return a.term.localeCompare(b.term);
    });
  }, [dataset.lexicon, domainFilter, searchQuery, selectedEntityId]);

  const activeStation =
    SPATIAL_CONTEXT_STATIONS.find((s) => s.id === activeStationId) ??
    SPATIAL_CONTEXT_STATIONS[0];

  const activeMagicNode =
    MAGIC_CONSTELLATION_NODES.find((n) => n.id === activeConstellationId) ??
    MAGIC_CONSTELLATION_NODES[0];

  const magicCorpusEntity = entityMap.get(activeMagicNode.entityId);
  const magicCorpusRelationships = useMemo(() => {
    if (!magicCorpusEntity) return [];
    return dataset.relationships.filter(
      (r) => r.source === magicCorpusEntity.id || r.target === magicCorpusEntity.id,
    );
  }, [dataset.relationships, magicCorpusEntity]);

  // Build unique constellation edges
  const constellationLinks = useMemo(() => {
    const nodeLookup = new Map(MAGIC_CONSTELLATION_NODES.map((n) => [n.id, n]));
    const seen = new Set<string>();
    const pairs: { id: string; a: (typeof MAGIC_CONSTELLATION_NODES)[0]; b: (typeof MAGIC_CONSTELLATION_NODES)[0] }[] = [];

    for (const node of MAGIC_CONSTELLATION_NODES) {
      for (const targetId of node.connectedNodeIds) {
        const target = nodeLookup.get(targetId);
        if (!target) continue;
        const key = [node.id, target.id].sort().join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push({ id: key, a: node, b: target });
      }
    }
    return pairs;
  }, []);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, current: WordsMode) => {
    const idx = MODE_ORDER.indexOf(current);
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MODE_ORDER.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MODE_ORDER.length - 1;
    else return;

    e.preventDefault();
    const nextMode = MODE_ORDER[nextIdx];
    setMode(nextMode);
    document.getElementById(`${uid}-tab-${nextMode}`)?.focus();
  };

  return (
    <section className="cg-words-root" aria-labelledby={`${uid}-title`}>
      <div className="cg-words-container">
        {/* Header & Primary 3-Tab Navigation */}
        <header className="cg-words-header">
          <div>
            <p className="cg-words-eyebrow">
              Volume II: Language, Pragmatics &amp; Ritual · Perspective V
            </p>
            <h1 id={`${uid}-title`} className="cg-words-title">
              Words and Worlds
            </h1>
            <p className="cg-words-subtitle">
              In Trobriand gardening, speech is woven into soil, boundaries, obligations, and
              ritual authority. Explore Kilivila terminology in its lived context of situation —
              and examine how Malinowski and later scholars interpreted agricultural magic.
            </p>
          </div>

          <div
            className="cg-words-tablist"
            role="tablist"
            aria-label="Words and Worlds sections"
          >
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-lexicon`}
              className="cg-words-tab"
              aria-selected={mode === 'lexicon'}
              aria-controls={`${uid}-panel-lexicon`}
              tabIndex={mode === 'lexicon' ? 0 : -1}
              onClick={() => setMode('lexicon')}
              onKeyDown={(e) => handleTabKeyDown(e, 'lexicon')}
            >
              The Garden Lexicon ({dataset.lexicon.length})
            </button>
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-context`}
              className="cg-words-tab"
              aria-selected={mode === 'context'}
              aria-controls={`${uid}-panel-context`}
              tabIndex={mode === 'context' ? 0 : -1}
              onClick={() => setMode('context')}
              onKeyDown={(e) => handleTabKeyDown(e, 'context')}
            >
              Words in Context
            </button>
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-magic`}
              className="cg-words-tab"
              aria-selected={mode === 'magic'}
              aria-controls={`${uid}-panel-magic`}
              tabIndex={mode === 'magic' ? 0 : -1}
              onClick={() => setMode('magic')}
              onKeyDown={(e) => handleTabKeyDown(e, 'magic')}
            >
              The Ethnography of Magic
            </button>
          </div>
        </header>

        {/* TAB 1: THE GARDEN LEXICON */}
        <div
          role="tabpanel"
          id={`${uid}-panel-lexicon`}
          aria-labelledby={`${uid}-tab-lexicon`}
          hidden={mode !== 'lexicon'}
          className="cg-words-context-stack"
        >
        {mode === 'lexicon' && (
          <>
            <div className="cg-words-lex-toolbar">
              <div className="cg-words-field">
                <label htmlFor={`${uid}-lex-search`} className="cg-words-label">
                  Search Kilivila Terms, Orthography, or English Glosses
                </label>
                <input
                  id={`${uid}-lex-search`}
                  type="search"
                  className="cg-words-search-input"
                  placeholder="Search taytu, urigubu, baleko, kamkokola, Senft, Weiner…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="cg-words-field">
                <span className="cg-words-label">Semantic Domain</span>
                <div
                  className="cg-words-domain-pills"
                  role="group"
                  aria-label="Filter lexicon by semantic domain"
                >
                  <button
                    type="button"
                    className="cg-words-pill"
                    aria-pressed={domainFilter === 'all'}
                    onClick={() => setDomainFilter('all')}
                  >
                    All ({dataset.lexicon.length})
                  </button>
                  {ALL_DOMAINS.map((dom) => (
                    <button
                      key={dom}
                      type="button"
                      className="cg-words-pill"
                      aria-pressed={domainFilter === dom}
                      onClick={() =>
                        setDomainFilter(domainFilter === dom ? 'all' : dom)
                      }
                    >
                      {LEXICON_DOMAIN_META[dom].shortLabel} ({domainCounts[dom]})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="cg-words-lex-meta">
              <span>
                Showing <strong>{filteredLexicon.length}</strong> of{' '}
                <strong>{dataset.lexicon.length}</strong> illustrated Kilivila entries.
                Indigenous terminology holds primary typographic prominence alongside historical
                and modern linguistic commentary.
              </span>
              {(searchQuery || domainFilter !== 'all') && (
                <button
                  type="button"
                  className="cg-words-dark-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setDomainFilter('all');
                  }}
                >
                  Clear lexicon filters
                </button>
              )}
            </div>

            <div className="cg-words-lex-grid">
              {filteredLexicon.map((entry) => {
                const isSelected = selectedEntityId === entry.entityId;
                return (
                  <article
                    key={entry.id}
                    className="cg-words-lex-card"
                    data-selected={isSelected ? 'true' : 'false'}
                    aria-label={`Kilivila term ${entry.term}`}
                  >
                    <div className="cg-words-lex-top">
                      <div>
                        <span className="cg-words-domain-tag">
                          {LEXICON_DOMAIN_META[entry.domain].shortLabel}
                        </span>
                        <h2 className="cg-words-term">{entry.term}</h2>
                        {entry.altSpellings.length > 0 && (
                          <p className="cg-words-spellings">
                            <strong>Alternative / modern spellings:</strong>{' '}
                            {entry.altSpellings.join(', ')}
                          </p>
                        )}
                        <p className="cg-words-gloss">{entry.gloss}</p>
                      </div>

                      <div className="cg-words-art-frame">
                        <BotanicalArt name={entry.illustration} size={62} />
                      </div>
                    </div>

                    <div className="cg-words-untranslatable">
                      <strong>Why a single English word falls short:</strong>{' '}
                      {entry.untranslatabilityNote}
                    </div>

                    <div className="cg-words-prose-block">
                      <h3 className="cg-words-prose-heading">Context of Use</h3>
                      <p className="cg-words-prose-text">{entry.contextOfUse}</p>
                    </div>

                    <div className="cg-words-prose-block">
                      <h3 className="cg-words-prose-heading">
                        Malinowski’s Volume II Analysis
                      </h3>
                      <p className="cg-words-prose-text">
                        {entry.malinowskiInterpretation}
                      </p>
                    </div>

                    <div className="cg-words-prose-block">
                      <h3 className="cg-words-prose-heading">
                        Later Linguistic &amp; Anthropological Commentary
                      </h3>
                      <p className="cg-words-prose-text">{entry.laterCommentary}</p>
                    </div>

                    <footer className="cg-words-card-footer">
                      <div className="cg-words-btn-row">
                        <button
                          type="button"
                          className="cg-words-paper-btn cg-words-paper-btn-primary"
                          onClick={() =>
                            onSelectEntity(entry.entityId, { openDrawer: true })
                          }
                        >
                          Inspect Entity
                        </button>
                        <button
                          type="button"
                          className="cg-words-paper-btn"
                          onClick={() =>
                            onNavigate('garden', { entityId: entry.entityId })
                          }
                        >
                          Locate in Garden
                        </button>
                        <button
                          type="button"
                          className="cg-words-paper-btn"
                          onClick={() =>
                            onNavigate('relations', { entityId: entry.entityId })
                          }
                        >
                          Web of Relations
                        </button>
                      </div>

                      <div className="cg-words-btn-row">
                        {entry.passageIds.map((pid) => {
                          const p = passageMap.get(pid);
                          return (
                            <button
                              key={pid}
                              type="button"
                              className="cg-words-paper-btn"
                              onClick={() => onInspectPassage(pid)}
                            >
                              {p
                                ? `${p.volume ? `Vol. ${p.volume === 1 ? 'I' : 'II'}` : p.author} (${p.pages})`
                                : pid}
                            </button>
                          );
                        })}
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          </>
        )}
        </div>

        {/* TAB 2: WORDS IN CONTEXT */}
        <div
          role="tabpanel"
          id={`${uid}-panel-context`}
          aria-labelledby={`${uid}-tab-context`}
          hidden={mode !== 'context'}
          className="cg-words-context-stack"
        >
        {mode === 'context' && (
          <>
            {/* Diagram 1: Spatial Transect Across the Coral Island */}
            <section
              className="cg-words-context-card"
              aria-labelledby={`${uid}-spatial-heading`}
            >
              <div>
                <h2 id={`${uid}-spatial-heading`} className="cg-words-section-title">
                  Spatial Words Across the Coral Island: From Fallow Bush to Yam House
                </h2>
                <p className="cg-words-section-lead">
                  In Volume II, Malinowski argued that Kilivila spatial terms cannot be grasped
                  from a detached dictionary: moving from uncultivated <em>odila</em> across the{' '}
                  <em>kali</em> fence into a consecrated <em>buyagu</em> and its named{' '}
                  <em>baleko</em> plots transforms how people speak, walk, work, and invoke
                  authority. Select any station along the transect below.
                </p>
              </div>

              <div role="region" aria-label="Interactive Kilivila spatial transect">
                <svg
                  className="cg-words-transect-svg"
                  viewBox="0 0 980 280"
                  role="group"
                  aria-label="Cross-section from odila bush through buyagu and baleko to village bwayma"
                >
                  {/* Stylized island profile & enclosure lines */}
                  <g aria-hidden="true">
                    <path
                      d="M 20 225 Q 110 205 215 168 Q 305 182 420 198 L 760 198 Q 855 184 960 192 L 960 265 L 20 265 Z"
                      fill="#1D2B44"
                      stroke="#54B9B2"
                      strokeOpacity="0.35"
                      strokeWidth="1.5"
                    />
                    {/* Connecting speech arc */}
                    <path
                      d="M 95 195 C 165 140, 225 135, 375 175 C 455 195, 525 190, 685 155 C 770 138, 825 140, 865 145"
                      fill="none"
                      stroke="#E8C879"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                      strokeOpacity="0.65"
                    />
                    {/* Fence & architectural cues */}
                    <line
                      x1="315"
                      y1="145"
                      x2="315"
                      y2="215"
                      stroke="#B6CB87"
                      strokeWidth="2.5"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="315"
                      y="135"
                      textAnchor="middle"
                      fill="#B6CB87"
                      fontSize="10"
                    >
                      kali boundary
                    </text>
                  </g>

                  {SPATIAL_CONTEXT_STATIONS.map((station) => {
                    const isActive = station.id === activeStation.id;
                    return (
                      <g
                        key={station.id}
                        className="cg-words-svg-node"
                        transform={`translate(${station.x}, ${station.y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${station.term}: ${station.english}`}
                        onClick={() => setActiveStationId(station.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveStationId(station.id);
                          }
                        }}
                      >
                        {isActive && (
                          <circle
                            r="26"
                            fill="none"
                            stroke="#E8C879"
                            strokeWidth="2.2"
                            strokeOpacity="0.9"
                          />
                        )}
                        <circle
                          r="18"
                          fill={isActive ? '#E8C879' : '#242C4B'}
                          stroke={isActive ? '#181E36' : '#6FD0C9'}
                          strokeWidth="2"
                        />
                        <circle
                          r="5"
                          fill={isActive ? '#181E36' : '#E8C879'}
                        />
                        <g transform="translate(0, -30)">
                          <rect
                            x={-(station.term.length * 4 + 12)}
                            y="-13"
                            width={station.term.length * 8 + 24}
                            height="22"
                            rx="8"
                            fill={isActive ? '#E8C879' : '#14192E'}
                            stroke="#E8C879"
                            strokeOpacity={isActive ? 1 : 0.45}
                          />
                          <text
                            x="0"
                            y="2"
                            textAnchor="middle"
                            fill={isActive ? '#181E36' : '#F1E9D6'}
                            fontSize="11.5"
                            fontWeight="700"
                            fontStyle="italic"
                          >
                            {station.term}
                          </text>
                        </g>
                        <text
                          x="0"
                          y="38"
                          textAnchor="middle"
                          fill="#D2D9F0"
                          fontSize="10"
                        >
                          {station.zoneTag}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Spatial Station Utterance Detail */}
              {activeStation && (
                <article
                  className="cg-words-station-detail"
                  aria-label={`Context of use for ${activeStation.term}`}
                >
                  <div className="cg-words-art-frame">
                    <BotanicalArt name={activeStation.illustration} size={62} />
                  </div>
                  <div className="cg-words-prose-block" style={{ gap: '0.5rem' }}>
                    <div>
                      <span className="cg-words-domain-tag">{activeStation.zoneTag}</span>
                      <h3 className="cg-words-term" style={{ fontSize: '1.45rem' }}>
                        {activeStation.term}{' '}
                        <span
                          style={{
                            fontStyle: 'normal',
                            fontSize: '1rem',
                            fontWeight: 600,
                            color: '#1F3336',
                          }}
                        >
                          — {activeStation.english}
                        </span>
                      </h3>
                    </div>

                    <p className="cg-words-prose-text">
                      <strong>Speech in action:</strong> {activeStation.speechInAction}
                    </p>
                    <p className="cg-words-prose-text">
                      <strong>Pragmatic significance:</strong> {activeStation.pragmaticInsight}
                    </p>

                    {lexiconByEntity.get(activeStation.entityId) && (
                      <p className="cg-words-prose-text">
                        <strong>Lexicon note:</strong>{' '}
                        {lexiconByEntity.get(activeStation.entityId)?.untranslatabilityNote}
                      </p>
                    )}

                    <div className="cg-words-btn-row" style={{ marginTop: '0.25rem' }}>
                      <button
                        type="button"
                        className="cg-words-paper-btn cg-words-paper-btn-primary"
                        onClick={() =>
                          onNavigate('garden', { entityId: activeStation.entityId })
                        }
                      >
                        Locate in Living Garden
                      </button>
                      <button
                        type="button"
                        className="cg-words-paper-btn"
                        onClick={() =>
                          onSelectEntity(activeStation.entityId, { openDrawer: true })
                        }
                      >
                        Inspect Entity Folio
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </section>

            {/* Diagram 2: Shifting Yam Terminology */}
            <section
              className="cg-words-context-card"
              aria-labelledby={`${uid}-yam-words-heading`}
            >
              <div>
                <h2 id={`${uid}-yam-words-heading`} className="cg-words-section-title">
                  One Tuber, Many Social Realities: How Language Follows the Yam
                </h2>
                <p className="cg-words-section-lead">
                  English speakers say “yam” across seed bin, garden plot, harvest basket, and
                  storehouse. Kilivila reclassifies the tuber at each threshold so every speaker
                  knows its reproductive role and social obligation.
                </p>
              </div>

              <div className="cg-words-yam-stages">
                {YAM_CLASSIFICATION_STAGES.map((stage) => (
                  <article key={stage.id} className="cg-words-yam-card">
                    <div className="cg-words-lex-top">
                      <div>
                        <h3 className="cg-words-term" style={{ fontSize: '1.4rem' }}>
                          {stage.term}
                        </h3>
                        <p className="cg-words-gloss">{stage.gloss}</p>
                      </div>
                      <div className="cg-words-art-frame">
                        <BotanicalArt name={stage.illustration} size={56} />
                      </div>
                    </div>

                    <p className="cg-words-prose-text">{stage.situation}</p>
                    <div className="cg-words-untranslatable">{stage.contrastNote}</div>

                    <div className="cg-words-btn-row" style={{ marginTop: 'auto' }}>
                      <button
                        type="button"
                        className="cg-words-paper-btn cg-words-paper-btn-primary"
                        onClick={() =>
                          onNavigate('journey', { entityId: stage.entityId })
                        }
                      >
                        Follow in Journey of a Yam
                      </button>
                      <button
                        type="button"
                        className="cg-words-paper-btn"
                        onClick={() =>
                          onSelectEntity(stage.entityId, { openDrawer: true })
                        }
                      >
                        Inspect
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
        </div>

        {/* TAB 3: THE ETHNOGRAPHY OF MAGIC */}
        <div
          role="tabpanel"
          id={`${uid}-panel-magic`}
          aria-labelledby={`${uid}-tab-magic`}
          hidden={mode !== 'magic'}
          className="cg-words-context-stack"
        >
        {mode === 'magic' && (
          <>
            {/* Strict Cultural Responsibility & Non-Reproduction Framing (SPEC 12.3 & 17) */}
            <aside
              className="cg-words-ethics-banner"
              aria-label="Cultural responsibility notice on restricted ritual formulae"
            >
              <h2 className="cg-words-ethics-title">
                Cultural Responsibility &amp; Why Magical Formulae Are Not Reproduced as
                Executable Texts
              </h2>
              <p className="cg-words-ethics-text">
                In Trobriand society, agricultural magical formulae (<em>megwa</em>) are not
                generic public poems: they are hereditary cultural knowledge belonging to
                specific matrilineal <em>dala</em> sub-clans and entrusted to authorized{' '}
                <em>towosi</em> garden magicians. Although Malinowski printed transcriptions in
                1935 under colonial administration, public availability of a historical book
                does not confer permission to publish, translate verbatim, animate, or invite
                visitors to perform culturally restricted formulae. This atlas therefore presents
                magic seriously as a documented social and linguistic institution — never as an
                executable spell system or supernatural entertainment.
              </p>
            </aside>

            <div className="cg-words-magic-grid">
              {/* Illuminated Constellation SVG */}
              <div
                className="cg-words-context-card"
                role="region"
                aria-label="Illuminated constellation of agricultural magic, speech, and labour"
              >
                <div>
                  <h2 className="cg-words-section-title">
                    The Constellation of Ritual, Speech, Authority, and Skill
                  </h2>
                  <p className="cg-words-section-lead">
                    Select any illuminated node to inspect how hereditary authority (
                    <em>towosi</em>), matrilineal charter (<em>dala</em>), empirical agronomic
                    labour, sacred speech registers, and later critiques by Stanley Tambiah and
                    Annette Weiner connect.
                  </p>
                </div>

                <svg
                  className="cg-words-constellation-svg"
                  viewBox="0 0 960 520"
                  role="group"
                  aria-label="Constellation linking megwa, towosi, dala, context of situation, practical labour, and later scholarship"
                >
                  <g aria-hidden="true">
                    <circle
                      cx="480"
                      cy="255"
                      r="195"
                      fill="none"
                      stroke="#E8C879"
                      strokeOpacity="0.14"
                      strokeDasharray="3 9"
                    />
                    <circle
                      cx="480"
                      cy="255"
                      r="112"
                      fill="none"
                      stroke="#6FD0C9"
                      strokeOpacity="0.14"
                      strokeDasharray="2 7"
                    />
                  </g>

                  {/* Illuminated Filaments */}
                  <g aria-hidden="true">
                    {constellationLinks.map((link) => {
                      const touchesActive =
                        link.a.id === activeMagicNode.id ||
                        link.b.id === activeMagicNode.id;
                      const mx = (link.a.x + link.b.x) / 2;
                      const my = (link.a.y + link.b.y) / 2 - 18;
                      const d = `M ${link.a.x} ${link.a.y} Q ${mx} ${my} ${link.b.x} ${link.b.y}`;
                      return (
                        <path
                          key={link.id}
                          d={d}
                          fill="none"
                          className={
                            touchesActive ? 'cg-words-constellation-filament' : undefined
                          }
                          stroke={touchesActive ? '#E8C879' : '#6FD0C9'}
                          strokeWidth={touchesActive ? 2.6 : 1.2}
                          strokeOpacity={touchesActive ? 0.92 : 0.25}
                        />
                      );
                    })}
                  </g>

                  {/* Constellation Nodes */}
                  <g>
                    {MAGIC_CONSTELLATION_NODES.map((node) => {
                      const isActive = node.id === activeMagicNode.id;
                      const isLinked =
                        activeMagicNode.connectedNodeIds.includes(node.id) ||
                        node.connectedNodeIds.includes(activeMagicNode.id);

                      return (
                        <g
                          key={node.id}
                          className="cg-words-svg-node"
                          transform={`translate(${node.x}, ${node.y})`}
                          role="button"
                          tabIndex={0}
                          aria-label={`${node.title} (${node.roleTag})`}
                          onClick={() => setActiveConstellationId(node.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveConstellationId(node.id);
                            }
                          }}
                        >
                          {isActive && (
                            <circle
                              r="30"
                              fill="none"
                              stroke="#E8C879"
                              strokeWidth="2.2"
                              strokeOpacity="0.9"
                            />
                          )}
                          <circle
                            r="20"
                            fill={isActive ? '#E8C879' : '#181E36'}
                            stroke={isActive ? '#181E36' : node.accent}
                            strokeWidth={isActive || isLinked ? 2.4 : 1.5}
                          />
                          <path
                            d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z"
                            fill={isActive ? '#181E36' : node.accent}
                          />
                          <g transform="translate(0, 34)">
                            <rect
                              x={-(node.title.length * 3.4 + 10)}
                              y="-11"
                              width={node.title.length * 6.8 + 20}
                              height="19"
                              rx="7"
                              fill="#12172B"
                              fillOpacity="0.92"
                            />
                            <text
                              x="0"
                              y="2"
                              textAnchor="middle"
                              fill={isActive ? '#E8C879' : '#F1E9D6'}
                              fontSize="10.8"
                              fontWeight={isActive ? '700' : '600'}
                            >
                              {node.title}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              {/* Active Constellation Inspector */}
              <article
                className="cg-words-magic-inspector"
                aria-label={`Analysis of ${activeMagicNode.title}`}
              >
                <div className="cg-words-lex-top">
                  <div>
                    <span className="cg-words-domain-tag">{activeMagicNode.roleTag}</span>
                    {activeMagicNode.kilivila && (
                      <p className="cg-words-term" style={{ fontSize: '1.35rem' }}>
                        {activeMagicNode.kilivila}
                      </p>
                    )}
                    <h3 className="cg-words-gloss" style={{ fontSize: '1.2rem' }}>
                      {activeMagicNode.title}
                    </h3>
                  </div>
                  <div className="cg-words-art-frame">
                    <BotanicalArt name={activeMagicNode.illustration} size={60} />
                  </div>
                </div>

                <div className="cg-words-prose-block">
                  <h4 className="cg-words-prose-heading">Ethnographic Place in Gardening</h4>
                  <p className="cg-words-prose-text">{activeMagicNode.synthesis}</p>
                </div>

                <div className="cg-words-untranslatable">
                  <strong>Analytical lens:</strong> {activeMagicNode.analyticalLens}
                </div>

                {magicCorpusEntity && (
                  <div className="cg-words-prose-block">
                    <h4 className="cg-words-prose-heading">
                      Verified Corpus Record ({magicCorpusRelationships.length} relationships)
                    </h4>
                    <p className="cg-words-prose-text">{magicCorpusEntity.summary}</p>
                  </div>
                )}

                <footer className="cg-words-card-footer">
                  <div className="cg-words-btn-row">
                    {magicCorpusEntity && (
                      <>
                        <button
                          type="button"
                          className="cg-words-paper-btn cg-words-paper-btn-primary"
                          onClick={() =>
                            onSelectEntity(magicCorpusEntity.id, { openDrawer: true })
                          }
                        >
                          Open Entity Folio
                        </button>
                        <button
                          type="button"
                          className="cg-words-paper-btn"
                          onClick={() =>
                            onNavigate('relations', { entityId: magicCorpusEntity.id })
                          }
                        >
                          Trace in Web of Relations
                        </button>
                      </>
                    )}
                  </div>

                  {magicCorpusEntity && magicCorpusEntity.passageIds.length > 0 && (
                    <div className="cg-words-btn-row">
                      {magicCorpusEntity.passageIds.map((pid) => {
                        const p = passageMap.get(pid);
                        return (
                          <button
                            key={pid}
                            type="button"
                            className="cg-words-paper-btn"
                            onClick={() => onInspectPassage(pid)}
                          >
                            {p
                              ? `${p.volume ? `Vol. ${p.volume === 1 ? 'I' : 'II'}` : p.author} (${p.pages})`
                              : pid}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </footer>
              </article>
            </div>
          </>
        )}
        </div>
      </div>
    </section>
  );
}

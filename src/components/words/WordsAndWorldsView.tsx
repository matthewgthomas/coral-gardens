import { normalizeSearch } from '../../lib/search';
import { landscapeAnchors } from '../../lib/focus';
import { subjectArt } from '../illustrations/plates';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { JSX, KeyboardEvent } from 'react';
import type { AtlasViewProps, LexiconDomain, LexiconEntry } from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import {
  LEXICON_DOMAIN_META, MAGIC_CONSTELLATION_NODES, SPATIAL_CONTEXT_STATIONS, YAM_CLASSIFICATION_STAGES,
} from './wordsData';
import './WordsAndWorldsView.css';

const MODE_LABELS = {
  lexicon: 'The Garden Lexicon',
  context: 'Words in Context',
  magic: 'The Ethnography of Magic',
} as const;
type WordsMode = keyof typeof MODE_LABELS;
const MODE_ORDER = Object.keys(MODE_LABELS) as WordsMode[];
const ALL_DOMAINS = Object.keys(LEXICON_DOMAIN_META) as LexiconDomain[];

const YAM_JOURNEY_STAGES: Record<string, string> = {
  yagogu: 'seed-yam',
  taytu: 'harvest',
  urigubu: 'gift-transfer',
  taytumwala: 'gift-transfer',
};

function matchWord(entry: LexiconEntry, query: string) {
  if (!query) return 1;
  const spellings = [entry.term, ...entry.altSpellings].map(normalizeSearch);
  if (spellings.includes(query)) return 5;
  if (spellings.some((spelling) => spelling.startsWith(query))) return 4;
  if (spellings.some((spelling) => spelling.includes(query))) return 3;
  if (normalizeSearch(entry.gloss).includes(query)) return 2;
  const notes = [entry.contextOfUse, entry.untranslatabilityNote, entry.malinowskiInterpretation, entry.laterCommentary];
  return notes.some((note) => normalizeSearch(note).includes(query)) ? 1 : 0;
}

export function WordsAndWorldsView({
  dataset, selectedEntityId, activeViewMode, wordQuery, onViewMode, onSelectEntity, onNavigate, onInspectPassage,
}: AtlasViewProps): JSX.Element {
  const uid = useId();
  const entryHeadingRef = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const mode: WordsMode = activeViewMode === 'context' || activeViewMode === 'magic' ? activeViewMode : 'lexicon';
  const [searchQuery, setSearchQuery] = useState(wordQuery ?? '');
  useEffect(() => { setSearchQuery(wordQuery ?? ''); }, [wordQuery]);
  const [domain, setDomain] = useState<LexiconDomain | 'all'>('all');

  const entityMap = useMemo(() => new Map(dataset.entities.map((entity) => [entity.id, entity])), [dataset.entities]);
  const passageMap = useMemo(() => new Map(dataset.passages.map((passage) => [passage.id, passage])), [dataset.passages]);
  const lexiconByEntity = useMemo(() => new Map(dataset.lexicon.map((word) => [word.entityId, word])), [dataset.lexicon]);

  const results = useMemo(() => {
    const query = normalizeSearch(searchQuery);
    return dataset.lexicon
      .filter((entry) => domain === 'all' || entry.domain === domain)
      .map((entry) => ({ entry, match: matchWord(entry, query) }))
      .filter(({ match }) => match > 0)
      .sort((a, b) => b.match - a.match || a.entry.term.localeCompare(b.entry.term))
      .map(({ entry }) => entry);
  }, [dataset.lexicon, domain, searchQuery]);

  const linkedEntry = lexiconByEntity.get(selectedEntityId ?? '');
  const relatedWords = selectedEntityId && !linkedEntry ? [...new Set(dataset.relationships.flatMap(r =>
    r.source === selectedEntityId ? [r.target] : r.target === selectedEntityId ? [r.source] : []
  ))].filter(id => lexiconByEntity.has(id)) : [];
  const entry = selectedEntityId || wordQuery ? linkedEntry : lexiconByEntity.get('taytu') ?? dataset.lexicon[0];
  const wordPlate = entry && subjectArt[entry.entityId];
  const wordStation = SPATIAL_CONTEXT_STATIONS.find((item) => item.entityId === entry?.entityId);
  const wordTopic = MAGIC_CONSTELLATION_NODES.find((item) => item.entityId === entry?.entityId);

  const activeStation = SPATIAL_CONTEXT_STATIONS.find((station) => station.entityId === selectedEntityId) ?? SPATIAL_CONTEXT_STATIONS[0];
  const activeMagicNode = MAGIC_CONSTELLATION_NODES.find((node) => node.entityId === selectedEntityId) ?? MAGIC_CONSTELLATION_NODES[0];
  const magicCorpusEntity = entityMap.get(activeMagicNode.entityId);
  const magicCorpusRelationships = useMemo(() => magicCorpusEntity ? dataset.relationships.filter(
    (relationship) => relationship.source === magicCorpusEntity.id || relationship.target === magicCorpusEntity.id,
  ) : [], [dataset.relationships, magicCorpusEntity]);

  const constellationLinks = useMemo(() => {
    const nodes = new Map(MAGIC_CONSTELLATION_NODES.map((node) => [node.id, node]));
    const links = new Map<string, { a: typeof activeMagicNode; b: typeof activeMagicNode }>();
    for (const node of MAGIC_CONSTELLATION_NODES) {
      for (const targetId of node.connectedNodeIds) {
        const target = nodes.get(targetId);
        if (target) links.set([node.id, target.id].sort().join(':'), { a: node, b: target });
      }
    }
    return [...links.entries()].map(([id, link]) => ({ id, ...link }));
  }, []);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, current: WordsMode) {
    const index = MODE_ORDER.indexOf(current);
    let nextIndex: number;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % MODE_ORDER.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = MODE_ORDER.length - 1;
    else return;

    event.preventDefault();
    const next = MODE_ORDER[nextIndex];
    onViewMode(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

  function readWord(id: string, focusEntry: boolean) {
    if (mode === 'lexicon') onSelectEntity(id, { openDrawer: false });
    else onNavigate('words', { entityId: id });
    if (focusEntry) requestAnimationFrame(() => entryHeadingRef.current?.focus());
  }

  function showContext() {
    if (!wordStation) return;
    onNavigate('words', { entityId: wordStation.entityId, mode: 'context' });
    requestAnimationFrame(() => document.getElementById(`${uid}-tab-context`)?.focus());
  }

  function showMagic() {
    if (!wordTopic) return;
    onNavigate('words', { entityId: wordTopic.entityId, mode: 'magic' });
    requestAnimationFrame(() => document.getElementById(`${uid}-tab-magic`)?.focus());
  }

  function citations(ids: string[]) {
    return ids.map((id) => {
      const passage = passageMap.get(id);
      if (!passage) return null;
      const reference = passage.volume ? `Vol. ${passage.volume === 1 ? 'I' : 'II'}` : passage.author;
      return (
        <button key={id} type="button" className="atlas-study__action" aria-label={`Read source, ${reference}, ${passage.pages}`}
          onClick={() => onInspectPassage(id)}>{reference} ({passage.pages})</button>
      );
    });
  }

  const wordIndex = (
    <section key="index" className="cg-words-index" aria-labelledby={`${uid}-index`}>
      <h2 id={`${uid}-index`}>Word index</h2>
      <div className="cg-words-controls">
        <label className="atlas-study__field">Find a word
          <input ref={searchRef} type="search" placeholder="Kilivila or English" value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)} />
        </label>
        <label className="atlas-study__field">Subject
          <select value={domain} onChange={(event) => setDomain(event.target.value as LexiconDomain | 'all')}>
            <option value="all">All subjects</option>
            {ALL_DOMAINS.map((item) => <option key={item} value={item}>{LEXICON_DOMAIN_META[item].shortLabel}</option>)}
          </select>
        </label>
      </div>
      <div className="cg-words-results">
        <p role="status" className="atlas-study__status">
          {results.length ? `${results.length} ${results.length === 1 ? 'word' : 'words'}` : 'No words match.'}
        </p>
        {(searchQuery || domain !== 'all') && (
          <button type="button" className="atlas-study__action" onClick={() => {
            if (wordQuery) onNavigate('words', { entityId: selectedEntityId });
            setSearchQuery('');
            setDomain('all');
            searchRef.current?.focus();
          }}>Show all words</button>
        )}
      </div>
      {results.length > 0 && (
        <ul role="list" aria-label="Word index" className="cg-words-index-list">
          {results.map((word) => (
            <li key={word.id}>
              <button type="button" aria-pressed={word.entityId === entry?.entityId}
                onClick={() => readWord(word.entityId, window.matchMedia('(max-width: 780px)').matches)}>
                <strong>{word.term}</strong><span>{word.gloss}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
  const wordCard = entry ? (
    <article key={entry.id} className="cg-words-lex-card" aria-labelledby={`${uid}-entry`}>
      <div className="cg-words-lex-top">
        <div>
          <p className="cg-words-domain-tag">{LEXICON_DOMAIN_META[entry.domain].shortLabel}</p>
          <h2 id={`${uid}-entry`} ref={entryHeadingRef} tabIndex={-1} className="cg-words-term">{entry.term}</h2>
          <p className="cg-words-gloss">{entry.gloss}</p>
          {entry.altSpellings.length > 0 && (
            <p className="cg-words-spellings">Also spelled {entry.altSpellings.join(', ')}.</p>
          )}
          {wordStation && <button type="button" className="atlas-study__action" onClick={showContext}>See this word in context</button>}
          <button type="button" className="atlas-study__action cg-words-back" onClick={() => searchRef.current?.focus()}>
            Back to word index
          </button>
        </div>
        {wordPlate && <div className="cg-words-art-frame"><img src={wordPlate} alt="" /></div>}
      </div>
      <div className="cg-words-prose-block">
        <h3 className="cg-words-prose-heading">Context of use</h3>
        <p className="cg-words-prose-text">{entry.contextOfUse}</p>
      </div>
      <p className="cg-words-untranslatable"><strong>Why a single English word falls short</strong><br />{entry.untranslatabilityNote}</p>
      <div className="cg-words-sources">
        <h3 className="cg-words-prose-heading">Sources</h3>
        <div className="atlas-study__actions">{citations(entry.passageIds)}</div>
      </div>
      <div className="cg-words-commentary">
        <details>
          <summary>Malinowski’s interpretation</summary>
          <p className="cg-words-prose-text">{entry.malinowskiInterpretation}</p>
        </details>
        <details>
          <summary>Later readings</summary>
          <p className="cg-words-prose-text">{entry.laterCommentary}</p>
        </details>
      </div>
      <footer className="atlas-study__actions">
        {wordTopic && <button type="button" className="atlas-study__action" onClick={showMagic}>Explore this topic in magic</button>}
        <button type="button" className="atlas-study__action" onClick={() => onNavigate('relations', { entityId: entry.entityId })}>View connections</button>
        {(landscapeAnchors[entry.entityId] || dataset.hotspots.some((item) => item.entityId === entry.entityId)) && (
          <button type="button" className="atlas-study__action" onClick={() => onNavigate('garden', { entityId: entry.entityId })}>View in the Garden</button>
        )}
        <button type="button" className="atlas-study__action"
          onClick={() => onSelectEntity(entry.entityId, { openDrawer: true })}>Open folio</button>
      </footer>
    </article>
  ) : selectedEntityId ? (
    <article key="no-entry">
      <h2>{entityMap.get(selectedEntityId)?.name}</h2>
      <p className="atlas-study__status">This subject has no separate entry in the lexicon.</p>
      {relatedWords.length > 0 && <>
        <h3>Related words</h3>
        <div className="atlas-study__actions">{relatedWords.map(id =>
          <button className="atlas-study__action" key={id} onClick={() => readWord(id,true)}>{lexiconByEntity.get(id)?.term}</button>
        )}</div>
      </>}
      <button className="atlas-study__action" onClick={() => onNavigate('relations',{entityId:selectedEntityId})}>Trace the connections</button>
    </article>
  ) : null;

  return (
    <section className="atlas-study cg-words-root" aria-labelledby={`${uid}-title`}>
      <div className="atlas-study__container">
        <header className="atlas-study__header">
          <div>
            <h1 id={`${uid}-title`} className="atlas-study__title">Words and Worlds</h1>
            <p className="atlas-study__lead">Kilivila words for the crops, places and exchanges of the garden.</p>
          </div>
          <div className="atlas-study__actions" role="tablist" aria-label="Words and Worlds sections">
            {MODE_ORDER.map((tab) => (
              <button key={tab} type="button" role="tab" id={`${uid}-tab-${tab}`} className="atlas-study__tab"
                aria-selected={mode === tab} aria-controls={`${uid}-panel-${tab}`} tabIndex={mode === tab ? 0 : -1}
                onClick={() => onViewMode(tab)} onKeyDown={(event) => handleTabKeyDown(event, tab)}>
                {MODE_LABELS[tab]}
              </button>
            ))}
          </div>
        </header>

        <div role="tabpanel" id={`${uid}-panel-lexicon`} aria-labelledby={`${uid}-tab-lexicon`}
          hidden={mode !== 'lexicon'} className="cg-words-lexicon">
          {linkedEntry ? [wordCard, wordIndex] : [wordIndex, wordCard]}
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
                  From fallow bush to yam house
                </h2>
                <p className="cg-words-section-lead">
                  In Volume II, Malinowski argued that Kilivila spatial terms cannot be grasped
                  from a detached dictionary: moving from uncultivated <em>odila</em> across the{' '}
                  <em>kali</em> fence into a consecrated <em>buyagu</em> and its named{' '}
                  <em>baleko</em> plots transforms how people speak, walk, work, and invoke
                  authority. Choose a place along the transect to follow these distinctions.
                </p>
              </div>

              <div role="region" aria-label="Interactive Kilivila spatial transect">
                <svg
                  className="cg-words-transect-svg"
                  viewBox="0 0 980 280"
                  role="img"
                  aria-label="Cross-section from odila bush through buyagu and baleko to village bwayma"
                >
                  {/* Stylized island profile & enclosure lines */}
                  <g aria-hidden="true">
                    <path
                      d="M 20 225 Q 110 205 215 168 Q 305 182 420 198 L 760 198 Q 855 184 960 192 L 960 265 L 20 265 Z"
                      fill="#dce4d5"
                      stroke="#315C70"
                      strokeOpacity="0.35"
                      strokeWidth="1.5"
                    />
                    {/* Connecting speech arc */}
                    <path
                      d="M 95 195 C 165 140, 225 135, 375 175 C 455 195, 525 190, 685 155 C 770 138, 825 140, 865 145"
                      fill="none"
                      stroke="#886315"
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
                      stroke="#405D42"
                      strokeWidth="2.5"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="315"
                      y="135"
                      textAnchor="middle"
                      fill="#405D42"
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
                        onClick={() => onNavigate('words', { entityId: station.entityId, mode: 'context' })}
                      >
                        {isActive && (
                          <circle
                            r="26"
                            fill="none"
                            stroke="#886315"
                            strokeWidth="2.2"
                            strokeOpacity="0.9"
                          />
                        )}
                        <circle
                          r="18"
                          fill={isActive ? '#e6d8b0' : '#F4F5EE'}
                          stroke={isActive ? '#302C28' : '#315C70'}
                          strokeWidth="2"
                        />
                        <circle
                          r="5"
                          fill={isActive ? '#302C28' : '#886315'}
                        />
                        <g transform="translate(0, -30)">
                          <rect
                            x={-(station.term.length * 4 + 12)}
                            y="-13"
                            width={station.term.length * 8 + 24}
                            height="22"
                            rx="8"
                            fill={isActive ? '#e6d8b0' : '#F4F5EE'}
                            stroke="#886315"
                            strokeOpacity={isActive ? 1 : 0.45}
                          />
                          <text
                            x="0"
                            y="2"
                            textAnchor="middle"
                            fill="#302C28"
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
                          fill="#515a50"
                          fontSize="10"
                        >
                          {station.zoneTag}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="cg-words-diagram-options atlas-study__actions" role="group" aria-label="Places in the transect">
                {SPATIAL_CONTEXT_STATIONS.map((station) => (
                  <button key={station.id} type="button" className="atlas-study__tab"
                    aria-pressed={station.id === activeStation.id} onClick={() => onNavigate('words', { entityId: station.entityId, mode: 'context' })}>
                    {station.term}
                  </button>
                ))}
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
                  <div className="cg-words-prose-block">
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

                    <div className="atlas-study__actions">
                      {lexiconByEntity.has(activeStation.entityId) && (
                        <button type="button" className="atlas-study__action"
                          onClick={() => readWord(activeStation.entityId, true)}>Read lexicon entry</button>
                      )}
                      <button
                        type="button"
                        className="atlas-study__action"
                        onClick={() =>
                          onNavigate('garden', { entityId: activeStation.entityId })
                        }
                      >
                        Locate in Living Garden
                      </button>
                      <button
                        type="button"
                        className="atlas-study__action"
                        onClick={() =>
                          onSelectEntity(activeStation.entityId, { openDrawer: true })
                        }
                      >
                        Open folio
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
                  How language follows the yam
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

                    <div className="atlas-study__actions">
                      {lexiconByEntity.has(stage.entityId) && (
                        <button type="button" className="atlas-study__action"
                          onClick={() => readWord(stage.entityId, true)}>Read lexicon entry</button>
                      )}
                      <button
                        type="button"
                        className="atlas-study__action"
                        onClick={() =>
                          onNavigate('journey', { entityId: stage.entityId, journeySlug: YAM_JOURNEY_STAGES[stage.entityId] })
                        }
                      >
                        Follow in Journey of a Yam
                      </button>
                      <button
                        type="button"
                        className="atlas-study__action"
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
                Custodianship of ritual knowledge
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
                    Ritual, speech, authority and skill
                  </h2>
                  <p className="cg-words-section-lead">
                    Choose a topic to see how hereditary authority (
                    <em>towosi</em>), matrilineal charter (<em>dala</em>), empirical agronomic
                    labour, sacred speech registers, and later critiques by Stanley Tambiah and
                    Annette Weiner connect.
                  </p>
                </div>

                <svg
                  className="cg-words-constellation-svg"
                  viewBox="0 0 960 520"
                  role="img"
                  aria-label="Constellation linking megwa, towosi, dala, context of situation, practical labour, and later scholarship"
                >
                  <g aria-hidden="true">
                    <circle
                      cx="480"
                      cy="255"
                      r="195"
                      fill="none"
                      stroke="#886315"
                      strokeOpacity="0.14"
                      strokeDasharray="3 9"
                    />
                    <circle
                      cx="480"
                      cy="255"
                      r="112"
                      fill="none"
                      stroke="#315C70"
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
                          strokeDasharray={touchesActive ? undefined : "4 5"}
                          stroke={touchesActive ? '#886315' : '#315C70'}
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
                      const ink = `color-mix(in srgb, ${node.accent} 44%, var(--soil-ink))`;
                      const isLinked =
                        activeMagicNode.connectedNodeIds.includes(node.id) ||
                        node.connectedNodeIds.includes(activeMagicNode.id);

                      return (
                        <g
                          key={node.id}
                          className="cg-words-svg-node"
                          transform={`translate(${node.x}, ${node.y})`}
                          onClick={() => onNavigate('words', { entityId: node.entityId, mode: 'magic' })}
                        >
                          {isActive && (
                            <circle
                              r="30"
                              fill="none"
                              stroke="#886315"
                              strokeWidth="2.2"
                              strokeOpacity="0.9"
                            />
                          )}
                          <circle
                            r="20"
                            fill={isActive ? '#e6d8b0' : '#F4F5EE'}
                            stroke={isActive ? '#302C28' : ink}
                            strokeWidth={isActive || isLinked ? 2.4 : 1.5}
                          />
                          <path
                            d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z"
                            fill={isActive ? '#302C28' : ink}
                          />
                          <g transform="translate(0, 34)">
                            <rect
                              x={-(node.title.length * 3.4 + 10)}
                              y="-11"
                              width={node.title.length * 6.8 + 20}
                              height="19"
                              rx="7"
                              fill="#F4F5EE"
                              fillOpacity="0.92"
                            />
                            <text
                              x="0"
                              y="2"
                              textAnchor="middle"
                              fill={isActive ? '#684b10' : '#302C28'}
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
                <div className="cg-words-diagram-options atlas-study__actions" role="group" aria-label="Topics in garden magic">
                  {MAGIC_CONSTELLATION_NODES.map((node) => (
                    <button key={node.id} type="button" className="atlas-study__tab"
                      aria-pressed={node.id === activeMagicNode.id} onClick={() => onNavigate('words', { entityId: node.entityId, mode: 'magic' })}>
                      {node.kilivila ?? node.title}
                    </button>
                  ))}
                </div>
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
                  <h4 className="cg-words-prose-heading">In the garden</h4>
                  <p className="cg-words-prose-text">{activeMagicNode.synthesis}</p>
                </div>

                <div className="cg-words-untranslatable">
                  {activeMagicNode.analyticalLens}
                </div>

                {magicCorpusEntity && (
                  <div className="cg-words-prose-block">
                    <h4 className="cg-words-prose-heading">
                      Explore the {magicCorpusRelationships.length} connections
                    </h4>
                    <p className="cg-words-prose-text">{magicCorpusEntity.summary}</p>
                  </div>
                )}

                <footer className="cg-words-card-footer">
                  <div className="atlas-study__actions">
                    {lexiconByEntity.has(activeMagicNode.entityId) && (
                      <button type="button" className="atlas-study__action"
                        onClick={() => readWord(activeMagicNode.entityId, true)}>Read lexicon entry</button>
                    )}
                    {activeMagicNode.entityId === 'megwa' && lexiconByEntity.has('baloma') && (
                      <button type="button" className="atlas-study__action"
                        onClick={() => readWord('baloma', true)}>Read about <em>baloma</em></button>
                    )}
                    {magicCorpusEntity && (
                      <>
                        <button
                          type="button"
                          className="atlas-study__action"
                          onClick={() =>
                            onSelectEntity(magicCorpusEntity.id, { openDrawer: true })
                          }
                        >
                          Open folio
                        </button>
                        <button
                          type="button"
                          className="atlas-study__action"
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
                    <div className="atlas-study__actions">
                      {citations(magicCorpusEntity.passageIds)}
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

import { useId, useMemo, useRef, useState } from 'react';
import type { JSX, KeyboardEvent } from 'react';
import type { AtlasEntity, AtlasRelationship, AtlasViewProps, EvidenceCategory, LayerId, RelationshipType } from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import {
  EVIDENCE_META, ENTITY_TYPE_META, LAYER_META, RELATIONSHIP_META,
  compareConcepts, computeCoralGraphLayout, findDocumentedPaths, getCuratedPairs,
} from './graphHelpers';
import { RelationsMap } from './RelationsMap';
import './WebOfRelationsView.css';

const SCOPE_LABELS = { nearby: 'Nearby', expanded: 'Two steps out', all: 'Full map' } as const;
type MapScope = keyof typeof SCOPE_LABELS;
type ToolTab = 'connect' | 'compare';

const term = (entity: AtlasEntity | undefined) => entity?.kilivila ?? entity?.name ?? '';

function includesEntity(relationship: AtlasRelationship, id: string) {
  return relationship.source === id || relationship.target === id;
}

export function WebOfRelationsView({
  dataset, selectedEntityId, onSelectEntity, onNavigate, onInspectPassage,
}: AtlasViewProps): JSX.Element {
  const uid = useId();
  const explorerRef = useRef<HTMLElement>(null);
  const filtersRef = useRef<HTMLDetailsElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const pathDestinationRef = useRef<HTMLSelectElement>(null);
  const pathHeadingRef = useRef<HTMLHeadingElement>(null);
  const [viewMode, setViewMode] = useState<'graph' | 'textual'>('graph');
  const [scope, setScope] = useState<MapScope>('nearby');
  const [railTab, setRailTab] = useState<ToolTab>('connect');
  const [layer, setLayer] = useState<LayerId | 'all'>('all');
  const [relationshipType, setRelationshipType] = useState<RelationshipType | 'all'>('all');
  const [evidence, setEvidence] = useState<EvidenceCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const { entities, relationships } = dataset;
  const entityMap = useMemo(() => new Map(entities.map((entity) => [entity.id, entity])), [entities]);
  const passageMap = useMemo(() => new Map(dataset.passages.map((passage) => [passage.id, passage])), [dataset.passages]);
  const sortedEntities = useMemo(() => [...entities].sort((a, b) => term(a).localeCompare(term(b))), [entities]);
  const entityOptions = sortedEntities.map((entity) => (
    <option key={entity.id} value={entity.id}>{entity.kilivila ? `${entity.kilivila} · ${entity.name}` : entity.name}</option>
  ));
  const focusedEntity = entityMap.get(selectedEntityId ?? '') ?? entityMap.get('taytu') ?? entities[0];
  const focusedId = focusedEntity?.id ?? '';
  const curatedPairs = useMemo(() => getCuratedPairs(dataset), [dataset]);

  const [pathStartId, setPathStartId] = useState(focusedId);
  const [pathEndId, setPathEndId] = useState(() => {
    if (focusedId === 'urigubu' && entityMap.has('sister-household')) return 'sister-household';
    const link = relationships.find((relationship) => includesEntity(relationship, focusedId));
    if (link) return link.source === focusedId ? link.target : link.source;
    return sortedEntities.find((entity) => entity.id !== focusedId)?.id ?? '';
  });
  const [pathRequested, setPathRequested] = useState(selectedEntityId === 'urigubu');
  const [selectedPathIndex, setSelectedPathIndex] = useState(0);
  const [compareIdA, setCompareIdA] = useState(entityMap.has('urigubu') ? 'urigubu' : sortedEntities[0]?.id ?? '');
  const [compareIdB, setCompareIdB] = useState(entityMap.has('doba-womens-wealth') ? 'doba-womens-wealth' : sortedEntities[1]?.id ?? '');

  const filteredRelationships = useMemo(() => relationships.filter((relationship) =>
    (layer === 'all' || relationship.layers.includes(layer)) &&
    (relationshipType === 'all' || relationship.type === relationshipType) &&
    (evidence === 'all' || relationship.evidenceCategory === evidence),
  ), [relationships, layer, relationshipType, evidence]);
  const filtersActive = layer !== 'all' || relationshipType !== 'all' || evidence !== 'all';

  const filteredConceptIds = useMemo(() => {
    if (!filtersActive) return new Set(entities.map((entity) => entity.id));
    return new Set(filteredRelationships.flatMap(({ source, target }) => [source, target]));
  }, [entities, filteredRelationships, filtersActive]);

  const listedConcepts = sortedEntities.filter((entity) => filteredConceptIds.has(entity.id) &&
    [entity.name, entity.kilivila, ...(entity.altSpellings ?? []), entity.summary]
      .some((text) => text?.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const focusedConnections = filteredRelationships.filter((relationship) => includesEntity(relationship, focusedId));

  const paths = useMemo(() => pathRequested ? findDocumentedPaths(dataset, pathStartId, pathEndId) : [],
    [dataset, pathRequested, pathStartId, pathEndId]);
  const activePath = paths[selectedPathIndex] ?? null;
  const curatedPair = curatedPairs.find((pair) =>
    pair.fromId === pathStartId && pair.toId === pathEndId);
  const comparison = useMemo(() => railTab === 'compare' && compareIdA !== compareIdB
    ? compareConcepts(dataset, compareIdA, compareIdB)
    : null, [dataset, railTab, compareIdA, compareIdB]);

  const layout = useMemo(() => viewMode === 'graph' ? computeCoralGraphLayout(entities, relationships) : null,
    [entities, relationships, viewMode]);
  const visibleGraph = useMemo(() => {
    const nearbyIds = new Set([focusedId]);
    const hops = scope === 'expanded' ? 2 : 1;
    for (let hop = 0; hop < hops; hop += 1) {
      const frontier = new Set(nearbyIds);
      for (const relationship of filteredRelationships) {
        if (frontier.has(relationship.source)) nearbyIds.add(relationship.target);
        if (frontier.has(relationship.target)) nearbyIds.add(relationship.source);
      }
    }
    const browsedIds = scope === 'all' ? filteredConceptIds : nearbyIds;
    const ids = new Set([...browsedIds, focusedId, ...(activePath?.entityIds ?? [])]);
    const edgeIds = new Set([
      ...filteredRelationships.filter(({ source, target }) => browsedIds.has(source) && browsedIds.has(target))
        .map((relationship) => relationship.id),
      ...(activePath?.relationshipIds ?? []),
    ]);
    return {
      nodes: layout?.nodes.filter((node) => ids.has(node.id)) ?? [],
      links: layout?.links.filter((link) => edgeIds.has(link.id)) ?? [],
    };
  }, [layout, scope, focusedId, filteredRelationships, filteredConceptIds, activePath]);

  function clearFilters() {
    setLayer('all');
    setRelationshipType('all');
    setEvidence('all');
    filtersRef.current?.querySelector('summary')?.focus();
  }

  function focusConcept(id: string) {
    onSelectEntity(id, { openDrawer: false });
  }

  function requestPath(fromId: string, toId: string) {
    setPathStartId(fromId);
    setPathEndId(toId);
    setSelectedPathIndex(0);
    setPathRequested(true);
    setRailTab('connect');
  }

  function startPathHere() {
    setPathStartId(focusedId);
    if (pathEndId === focusedId) setPathEndId('');
    setPathRequested(false);
    setRailTab('connect');
    requestAnimationFrame(() => pathDestinationRef.current?.focus());
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    let next: ToolTab;
    if (event.key === 'Home') next = 'connect';
    else if (event.key === 'End') next = 'compare';
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') next = railTab === 'connect' ? 'compare' : 'connect';
    else return;
    event.preventDefault();
    setRailTab(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

  function citations(ids: string[]) {
    return ids.map((id) => {
      const passage = passageMap.get(id);
      if (!passage) return null;
      const reference = passage.volume ? `Vol. ${passage.volume === 1 ? 'I' : 'II'}` : passage.author;
      return (
        <button key={id} type="button" className="atlas-study__action" onClick={() => onInspectPassage(id)}
          aria-label={`Read source, ${reference}, pages ${passage.pages}`}>
          {reference} ({passage.pages})
        </button>
      );
    });
  }

  function connectionDetails(relationship: AtlasRelationship) {
    return (
      <>
        <p>{relationship.explanation}</p>
        {relationship.uncertaintyNote && <p>{relationship.uncertaintyNote}</p>}
        <div className="cg-rel-evidence">{EVIDENCE_META[relationship.evidenceCategory].label}</div>
        <div className="atlas-study__actions">{citations(relationship.passageIds)}</div>
      </>
    );
  }

  function directTies(edges: AtlasRelationship[]) {
    return (
      <ul className="cg-rel-connections">
        {edges.map((relationship) => {
          const otherId = relationship.source === focusedId ? relationship.target : relationship.source;
          return (
            <li key={relationship.id}>
              <details>
                <summary>
                  {term(entityMap.get(relationship.source))} <span>{relationship.label}</span> {term(entityMap.get(relationship.target))}
                </summary>
                {connectionDetails(relationship)}
                <button type="button" className="atlas-study__action" onClick={() => onSelectEntity(otherId, {
                  openDrawer: false,
                  viaRelationLabel: relationship.source === focusedId ? relationship.label : RELATIONSHIP_META[relationship.type].inverseLabel,
                })}>Focus on {term(entityMap.get(otherId))}</button>
              </details>
            </li>
          );
                    })}
                  </ul>
    );
  }

  const phase = focusedEntity && dataset.calendar.find((item) => item.entityIds.includes(focusedEntity.id));
  const hasGardenContext = dataset.hotspots.some((item) => item.entityId === focusedId);
  const hasWord = dataset.lexicon.some((word) => word.entityId === focusedId);

  return (
    <section className="atlas-study cg-rel-root" aria-labelledby={`${uid}-heading`}>
      <div className="atlas-study__container">
        <header className="atlas-study__header">
          <div>
            <h1 id={`${uid}-heading`} className="atlas-study__title">The Web of Relations</h1>
            <p className="atlas-study__lead">Follow the ties among the plants, people, places and obligations of the garden.</p>
          </div>
          <div className="atlas-study__actions" role="group" aria-label="Explorer view">
            <button type="button" className="atlas-study__tab" aria-pressed={viewMode === 'graph'} onClick={() => setViewMode('graph')}>Map</button>
            <button type="button" className="atlas-study__tab" aria-pressed={viewMode === 'textual'} onClick={() => setViewMode('textual')}>List</button>
          </div>
        </header>

        <section ref={explorerRef} tabIndex={-1} className="cg-rel-explorer" aria-labelledby={`${uid}-explorer`}>
          <h2 id={`${uid}-explorer`} className="sr-only">Relationship explorer</h2>
          <div className="cg-rel-workbench">
            {focusedEntity && (
              <article className="cg-rel-inspector" aria-labelledby={`${uid}-concept`}>
                <div className="cg-rel-concept">
                  <div>
                    <h2 id={`${uid}-concept`}>{term(focusedEntity)}</h2>
                    {focusedEntity.kilivila && <p className="cg-rel-concept-name">{focusedEntity.name}</p>}
                  </div>
                  <div className="cg-rel-concept-art"><BotanicalArt name={focusedEntity.illustration} size={92} /></div>
                </div>
                <p className="cg-rel-concept-summary">{focusedEntity.summary}</p>
                <div className="atlas-study__actions">
                  <button type="button" className="atlas-study__action" onClick={() => onSelectEntity(focusedId, { openDrawer: true })}>Open folio</button>
                  <button type="button" className="atlas-study__action" onClick={startPathHere}>Start a path here</button>
                  <button type="button" className="atlas-study__action" onClick={() => {
                    setRailTab('compare');
                    pathHeadingRef.current?.focus();
                  }}>Compare concepts</button>
                  {hasGardenContext && <button type="button" className="atlas-study__action" onClick={() => onNavigate('garden', { entityId: focusedId })}>View in the Garden</button>}
                  {phase && <button type="button" className="atlas-study__action" onClick={() => onNavigate('year', { entityId: focusedId, seasonId: phase.id })}>View in the Turning Year</button>}
                  {hasWord && <button type="button" className="atlas-study__action" onClick={() => onNavigate('words', { entityId: focusedId })}>Read the lexicon entry</button>}
                </div>
                <h3 className="cg-rel-section-title">Direct connections <span>({focusedConnections.length})</span></h3>
                {focusedConnections.length ? (
                  <>
                    {directTies(focusedConnections.slice(0, 3))}
                    {focusedConnections.length > 3 && (
                      <details className="cg-rel-more-connections">
                        <summary>Show {focusedConnections.length - 3} more connections</summary>
                        {directTies(focusedConnections.slice(3))}
                      </details>
                    )}
                  </>
                ) : <p className="atlas-study__status">{filtersActive ? 'No direct connections match these filters.' : 'No direct connections are recorded for this concept.'}</p>}
              </article>
            )}

            <div className="cg-rel-browser">
              <div className="cg-rel-toolbar">
                {viewMode === 'graph' ? (
                  <label className="atlas-study__field">Find a concept
                    <select value={focusedId} onChange={(event) => focusConcept(event.target.value)}>{entityOptions}</select>
                  </label>
                ) : (
                  <label className="atlas-study__field">Search concepts
                    <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kilivila or English" />
                  </label>
                )}
                {viewMode === 'graph' && (
                  <div className="atlas-study__actions" role="group" aria-label="Map scope">
                    {(Object.keys(SCOPE_LABELS) as MapScope[]).map((item) => (
                      <button key={item} type="button" className="atlas-study__tab" aria-pressed={item === scope}
                        onClick={() => setScope(item)}>{SCOPE_LABELS[item]}</button>
                    ))}
                  </div>
                )}
              </div>
              <details ref={filtersRef} className="cg-rel-filters">
                <summary>Filters{filtersActive && ' · Active'}</summary>
                <div className="cg-rel-filter-fields">
                  <label className="atlas-study__field">Layer
                    <select value={layer} onChange={(event) => setLayer(event.target.value as LayerId | 'all')}>
                      <option value="all">All layers</option>
                      {(Object.keys(LAYER_META) as LayerId[]).map((id) => <option key={id} value={id}>{LAYER_META[id].label}</option>)}
                    </select>
                  </label>
                  <label className="atlas-study__field">Relationship type
                    <select value={relationshipType} onChange={(event) => setRelationshipType(event.target.value as RelationshipType | 'all')}>
                      <option value="all">All relationships</option>
                      {(Object.keys(RELATIONSHIP_META) as RelationshipType[]).map((id) => <option key={id} value={id}>{RELATIONSHIP_META[id].label}</option>)}
                    </select>
                  </label>
                  <label className="atlas-study__field">Evidence
                    <select value={evidence} onChange={(event) => setEvidence(event.target.value as EvidenceCategory | 'all')}>
                      <option value="all">All evidence</option>
                      {(Object.keys(EVIDENCE_META) as EvidenceCategory[]).map((id) => <option key={id} value={id}>{EVIDENCE_META[id].label}</option>)}
                    </select>
                  </label>
                </div>
              </details>
              <div className="cg-rel-results">
                <p className="atlas-study__status" role="status">
                  {viewMode === 'graph'
                    ? `${visibleGraph.nodes.length} ${visibleGraph.nodes.length === 1 ? 'concept' : 'concepts'}, ${visibleGraph.links.length} ${visibleGraph.links.length === 1 ? 'connection' : 'connections'}`
                    : `${listedConcepts.length} ${listedConcepts.length === 1 ? 'concept' : 'concepts'}`}
                </p>
                {filtersActive && <button type="button" className="atlas-study__action" onClick={clearFilters}>Clear filters</button>}
                {viewMode === 'textual' && query && <button type="button" className="atlas-study__action" onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}>Clear search</button>}
              </div>
              {viewMode === 'graph' && layout ? (
                <RelationsMap layout={layout} nodes={visibleGraph.nodes} links={visibleGraph.links}
                  focusedId={focusedId} activePath={activePath} onFocusConcept={focusConcept} />
              ) : (
                <>
                  {listedConcepts.length ? (
                    <ul className="cg-rel-index" role="list" aria-label="Concepts">
                      {listedConcepts.map((entity) => (
                        <li key={entity.id}>
                          <button type="button" aria-pressed={entity.id === focusedId} onClick={() => focusConcept(entity.id)}>
                            <strong>{term(entity)}</strong>
                            <span>{entity.kilivila ? entity.name : ENTITY_TYPE_META[entity.type].shortLabel}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="cg-rel-empty">No concepts match. Try another search or clear the filters.</p>}
                </>
              )}
            </div>

          </div>
        </section>

        <section className="cg-rel-tools" aria-labelledby={`${uid}-tools`}>
          <h2 id={`${uid}-tools`} ref={pathHeadingRef} tabIndex={-1}>Explore connections</h2>
          <div className="atlas-study__actions" role="tablist" aria-label="Relationship tools">
            {(['connect', 'compare'] as const).map((tab) => (
              <button key={tab} type="button" role="tab" id={`${uid}-tab-${tab}`} className="atlas-study__tab"
                aria-controls={`${uid}-panel-${tab}`} aria-selected={railTab === tab} tabIndex={railTab === tab ? 0 : -1}
                onClick={() => setRailTab(tab)} onKeyDown={handleTabKey}>
                {tab === 'connect' ? 'Connect Two Things' : 'Compare Two Concepts'}
              </button>
            ))}
          </div>
          <div id={`${uid}-panel-connect`} role="tabpanel" aria-labelledby={`${uid}-tab-connect`} hidden={railTab !== 'connect'}>
            <div className="cg-rel-tool-grid">
              <div>
                <form className="cg-rel-path-form" onSubmit={(event) => {
                  event.preventDefault();
                  requestPath(pathStartId, pathEndId);
                }}>
                  <div className="atlas-study__field">
                    <label htmlFor={`${uid}-from`}>From</label>
                    <select id={`${uid}-from`} value={pathStartId} onChange={(event) => {
                      setPathStartId(event.target.value);
                      setPathRequested(false);
                    }}>
                      <option value="">Choose a concept</option>
                      {entityOptions}
                    </select>
                  </div>
                  <div className="atlas-study__field">
                    <label htmlFor={`${uid}-to`}>To</label>
                    <select id={`${uid}-to`} ref={pathDestinationRef} value={pathEndId} onChange={(event) => {
                      setPathEndId(event.target.value);
                      setPathRequested(false);
                    }}>
                      <option value="">Choose a concept</option>
                      {entityOptions}
                    </select>
                  </div>
                  <div className="atlas-study__actions">
                    <button type="submit" className="atlas-study__control">Find path</button>
                    <button type="button" className="atlas-study__action" onClick={() => {
                      setPathStartId(pathEndId);
                      setPathEndId(pathStartId);
                      setPathRequested(false);
                    }}>Swap endpoints</button>
                    {activePath && <button type="button" className="atlas-study__action" onClick={() => setPathRequested(false)}>Clear path</button>}
                  </div>
                </form>
                <p className="cg-rel-caution-box" role="note">Paths trace documented ethnographic associations. A causal claim requires its own evidence.</p>
              </div>
              {curatedPairs.length > 0 && (
                <div>
                  <h3 className="cg-rel-section-title">Suggested connections</h3>
                  <ul className="cg-rel-examples">
                    {curatedPairs.map((pair) => (
                      <li key={pair.id}>
                        <button type="button" className="atlas-study__action cg-rel-pair-chip"
                          onClick={() => {
                            focusConcept(pair.fromId);
                            requestPath(pair.fromId, pair.toId);
                          }}>
                          {pair.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {pathRequested && (
              <p role="status" className="atlas-study__status">
                {!pathStartId || !pathEndId ? 'Choose a starting point and destination.'
                  : pathStartId === pathEndId ? 'Choose two different concepts.'
                  : paths.length ? `${paths.length} documented ${paths.length === 1 ? 'path' : 'paths'} found.`
                  : 'No documented path connects these concepts within six steps.'}
              </p>
            )}
            {activePath && (
              <div className="cg-rel-path-result">
                <h3 className="cg-rel-section-title">{term(entityMap.get(pathStartId))} to {term(entityMap.get(pathEndId))}</h3>
                {curatedPair && <p>{curatedPair.whyItMatters}</p>}
                <div className="atlas-study__actions" role="group" aria-label="Documented paths">
                  {paths.length > 1 && paths.map((path, index) => (
                    <button key={path.id} type="button" className="atlas-study__tab" aria-pressed={selectedPathIndex === index}
                      onClick={() => setSelectedPathIndex(index)}>Path {index + 1} ({path.steps.length} {path.steps.length === 1 ? 'step' : 'steps'})</button>
                  ))}
                  <button type="button" className="atlas-study__action" onClick={() => {
                    setViewMode('graph');
                    requestAnimationFrame(() => explorerRef.current?.focus());
                  }}>Show path on map</button>
                </div>
                <ol className="cg-rel-step-list" aria-label="Documented path steps">
                  {activePath.steps.map((step) => (
                    <li key={step.relationship.id}>
                      <p className="cg-rel-step-title"><strong>{term(step.from)}</strong> {step.verbLabel} <strong>{term(step.to)}</strong></p>
                      {connectionDetails(step.relationship)}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
          <div id={`${uid}-panel-compare`} role="tabpanel" aria-labelledby={`${uid}-tab-compare`} hidden={railTab !== 'compare'}>
            <div className="cg-rel-tool-grid">
              <label className="atlas-study__field">Concept A
                <select value={compareIdA} onChange={(event) => setCompareIdA(event.target.value)}>{entityOptions}</select>
              </label>
              <label className="atlas-study__field">Concept B
                <select value={compareIdB} onChange={(event) => setCompareIdB(event.target.value)}>{entityOptions}</select>
              </label>
            </div>
            {compareIdA === compareIdB && <p role="status">Choose two different concepts to compare.</p>}
            {comparison && (
              <>
                <div className="cg-rel-tool-grid cg-rel-comparison">
                  {[comparison.entityA, comparison.entityB].map((entity) => (
                    <article key={entity.id}>
                      <h3 className="cg-rel-section-title">{term(entity)}</h3>
                      <p>{entity.summary}</p>
                      <button type="button" className="atlas-study__action" onClick={() => onSelectEntity(entity.id, { openDrawer: true })}>Open {term(entity)} folio</button>
                    </article>
                  ))}
                </div>
                <div className="cg-rel-tool-grid">
                  <section>
                    <h3 className="cg-rel-section-title">Direct connections</h3>
                    {comparison.directLinks.length ? comparison.directLinks.map((relationship) => (
                      <details key={relationship.id}>
                        <summary>{term(entityMap.get(relationship.source))} {relationship.label} {term(entityMap.get(relationship.target))}</summary>
                        {connectionDetails(relationship)}
                      </details>
                    )) : (
                      <p>{comparison.shortestPath ? `A documented path connects these concepts in ${comparison.shortestPath.steps.length} steps.` : 'No documented path connects these concepts within six steps.'}</p>
                    )}
                    {comparison.shortestPath && (
                      <button type="button" className="atlas-study__action" onClick={() => {
                        requestPath(compareIdA, compareIdB);
                        requestAnimationFrame(() => pathHeadingRef.current?.focus());
                      }}>Find a path between these concepts</button>
                    )}
                  </section>
                  <section>
                    <h3 className="cg-rel-section-title">Shared connections and evidence</h3>
                    {comparison.sharedNeighbors.length > 0 && (
                      <div className="atlas-study__actions">
                        {comparison.sharedNeighbors.map(({ neighbor }) => (
                          <button key={neighbor.id} type="button" className="atlas-study__action"
                            onClick={() => onSelectEntity(neighbor.id, { openDrawer: true })}>{term(neighbor)}</button>
                        ))}
                      </div>
                    )}
                    <p>{comparison.sharedLayers.length ? `Shared layers: ${comparison.sharedLayers.map((id) => LAYER_META[id].label).join(', ')}.` : 'These concepts have distinct layers.'}</p>
                    {comparison.sharedPassageIds.length > 0 && <div className="atlas-study__actions">{citations(comparison.sharedPassageIds)}</div>}
                  </section>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

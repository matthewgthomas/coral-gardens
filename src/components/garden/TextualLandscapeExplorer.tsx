import { useRef, useState, type JSX, type ReactNode } from 'react';
import { normalizeSearch } from '../../lib/search';
import type {
  AtlasEntity,
  AtlasRelationship,
  GardenHotspot,
  GardenZone,
  LayerId,
} from '../../types/atlas';
import { formatRelationshipVerb, GARDEN_ZONES, LAYER_MAP } from './gardenConfig';
import './TextualLandscapeExplorer.css';

interface TextualLandscapeExplorerProps {
  hotspots: GardenHotspot[];
  entityMap: Map<string, AtlasEntity>;
  relationships: AtlasRelationship[];
  activeLayers: LayerId[];
  selectedEntityId: string | null;
  onSelectEntity: (entityId: string, opts?: { openDrawer?: boolean }) => void;
  onInspectPassage: (passageId: string) => void;
  onClearLayers: () => void;
  options: ReactNode;
}

export function TextualLandscapeExplorer({
  hotspots,
  entityMap,
  relationships,
  activeLayers,
  selectedEntityId,
  onSelectEntity,
  onInspectPassage,
  onClearLayers,
  options,
}: TextualLandscapeExplorerProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [zoneId, setZoneId] = useState<GardenZone | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const term = normalizeSearch(query);
  const filtered = Boolean(term || zoneId || activeLayers.length);

  // Some Kilivila names (such as baleko) also appear in a zone's title.
  const exactTerm = term && hotspots.some(item => normalizeSearch(item.kilivila ?? '') === term);
  // Keep counts for the other zones available while reading just one.
  const zones = GARDEN_ZONES.map(zone => ({
    ...zone,
    entries: hotspots.filter(hotspot => {
      if (hotspot.zone !== zone.id) return false;
      if (activeLayers.length && !hotspot.layers.some(layer => activeLayers.includes(layer))) return false;
      if (!term) return true;
      if (exactTerm) return normalizeSearch(hotspot.kilivila ?? '') === term;
      const entity = entityMap.get(hotspot.entityId);
      return [
        hotspot.kilivila, hotspot.label, entity?.name, ...(entity?.altSpellings ?? []),
        zone.name, zone.shortName, zone.kilivila,
      ].some(name => name && normalizeSearch(name).includes(term));
    }),
  }));
  const visible = zones.filter(zone => zone.entries.length && (!zoneId || zone.id === zoneId));
  const entries = visible.flatMap(zone => zone.entries);
  const count = entries.length;
  const selected = entries.find(item => item.entityId === selectedEntityId);

  function focusReading(heading: HTMLElement | null) {
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }

  function chooseZone(id: GardenZone | null) {
    setZoneId(id);
    requestAnimationFrame(() => focusReading(results.current?.querySelector('h3') ?? null));
  }

  function clearFilters() {
    setZoneId(null);
    setQuery('');
    if (activeLayers.length) onClearLayers();
    search.current?.focus();
    revealResultsStart();
  }

  function revealResultsStart() {
    // A sticky index can be used from far down the reading column.
    if (results.current && results.current.getBoundingClientRect().top < 0) {
      results.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  return (
    <section className="cg-textual-explorer" aria-labelledby="garden-index-heading">
      <div className="garden-index">
        <h2 id="garden-index-heading">
          <span className="sr-only">Textual Landscape Explorer. </span>From reef to village
        </h2>
        <label className="garden-index__search">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="10" cy="10" r="6.5" /><path d="m15 15 5 5" />
          </svg>
          <input
            ref={search}
            type="search"
            aria-label="Find a landmark in Kilivila or English"
            placeholder="Search Kilivila or English"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              revealResultsStart();
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                focusReading(results.current?.querySelector(count ? 'h4' : 'h3') ?? null);
              }
            }}
          />
        </label>
        <div className="garden-index__status">
          <span role="status">{count} {count === 1 ? 'landmark' : 'landmarks'}</span>
          {selected && count > 1 && (
            <button type="button"
              onClick={() => focusReading(document.getElementById(`entry-${selected.id}`))}>
              Jump to {selected.kilivila ?? selected.label}
            </button>
          )}
          {filtered && <button type="button" onClick={clearFilters}>Clear filters</button>}
        </div>
        <div className="garden-index__zones" role="group" aria-label="Filter by zone, west to east">
          <button type="button" aria-pressed={!zoneId} onClick={() => chooseZone(null)}>
            All zones
          </button>
          {zones.map(zone => (
            <button type="button" key={zone.id} aria-pressed={zoneId === zone.id}
              onClick={() => chooseZone(zoneId === zone.id ? null : zone.id)}>
              <span aria-hidden="true" className="garden-index__view" data-zone={zone.id} />
              {zone.shortName}
              <span className="garden-index__count">{zone.entries.length}</span>
            </button>
          ))}
        </div>
        <p className="garden-index__credit">Illustrative landscape made with AI.</p>
        {activeLayers.length > 0 && (
          <p className="garden-index__layers">Showing {activeLayers.map(id => LAYER_MAP[id].label).join(' or ')}</p>
        )}
        {options}
      </div>

      <div className="garden-readings" ref={results} role="region" aria-label="Garden landmarks">
        {!count && (
          <div className="garden-empty">
            <h3 tabIndex={-1}>No matching landmarks</h3>
            <p>Try another spelling or clear the filters to search the whole garden.</p>
            <button type="button" onClick={clearFilters}>Show all landmarks</button>
          </div>
        )}
        {visible.map(zone => (
          <section className="garden-zone" key={zone.id} aria-labelledby={`zone-${zone.id}`}>
            <header>
              <h3 id={`zone-${zone.id}`} tabIndex={-1}>{zone.name}</h3>
              <p className="kilivila-term">{zone.kilivila}</p>
              <p>{zone.summary}</p>
              <details>
                <summary>How this area was drawn</summary>
                <p>{zone.reconstructionNote}</p>
              </details>
            </header>
            {zone.entries.map(hotspot => (
              <Landmark
                key={hotspot.id}
                hotspot={hotspot}
                entityMap={entityMap}
                selected={selectedEntityId === hotspot.entityId}
                edges={relationships.filter(edge =>
                  edge.source === hotspot.entityId || edge.target === hotspot.entityId
                )}
                onSelectEntity={onSelectEntity}
                onInspectPassage={onInspectPassage}
              />
            ))}
            <button type="button" className="garden-zone__back" onClick={() => search.current?.focus()}>
              Back to garden index
            </button>
          </section>
        ))}
      </div>
    </section>
  );
}

type LandmarkProps = Pick<TextualLandscapeExplorerProps, 'entityMap' | 'onSelectEntity' | 'onInspectPassage'> & {
  hotspot: GardenHotspot;
  selected: boolean;
  edges: AtlasRelationship[];
};

function Landmark({ hotspot, selected, edges, entityMap, onSelectEntity, onInspectPassage }: LandmarkProps) {
  const [expanded, setExpanded] = useState(false);
  const entity = entityMap.get(hotspot.entityId);
  const passage = entity?.passageIds[0];
  const term = entity?.type === 'interpretation' ? null : hotspot.kilivila;
  const title = term ?? hotspot.label;
  return (
    <article className={`garden-entry-text${selected ? ' is-selected' : ''}`} aria-labelledby={`entry-${hotspot.id}`}>
      <header>
        <h4 id={`entry-${hotspot.id}`} tabIndex={-1}>
          {term && <i>{term}</i>}
          <span>{hotspot.label}</span>
        </h4>
        <span className="garden-entry-text__basis" data-reconstructed={hotspot.isReconstruction}>
          {hotspot.isReconstruction ? 'Illustrative reconstruction' : 'Documented layout principle'}
        </span>
      </header>
      <p>{hotspot.caption}</p>
      <div className="garden-entry-text__actions">
        <button type="button" aria-label={`Open folio for ${title}`}
          onClick={() => onSelectEntity(hotspot.entityId, { openDrawer: true })}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
          </svg>
          Open folio
        </button>
        {passage && (
          <button type="button" aria-label={`Source passage for ${title}`} onClick={() => onInspectPassage(passage)}>
            Source passage
          </button>
        )}
        <button type="button" aria-expanded={expanded} aria-controls={`notes-${hotspot.id}`}
          onClick={event => {
            const button = event.currentTarget;
            if (!expanded && button.getBoundingClientRect().bottom > window.innerHeight * .75) {
              requestAnimationFrame(() => button.scrollIntoView({ block: 'center' }));
            }
            setExpanded(!expanded);
          }}>
          Notes &amp; connections ({edges.length})<span className="sr-only"> for {title}</span>
        </button>
      </div>
      <div className="garden-entry-text__notes" id={`notes-${hotspot.id}`} hidden={!expanded}>
        <p>{entity?.summary}</p>
        <p className="garden-entry-text__layers"><strong>Layers</strong> {hotspot.layers.map(id => LAYER_MAP[id].label).join(', ')}</p>
        {edges.length > 0 && (
          <ul aria-label={`Connections for ${title}`}>
            {edges.map(edge => {
              const outgoing = edge.source === hotspot.entityId;
              const peerId = outgoing ? edge.target : edge.source;
              const peer = entityMap.get(peerId);
              const link = (
                <button type="button" onClick={() => onSelectEntity(peerId, { openDrawer: true })}>
                  {peer?.kilivila ?? peer?.name ?? peerId}
                </button>
              );
              return (
                <li key={edge.id}>
                  <span className="garden-entry-text__pair">
                    {outgoing ? title : link}
                    <span aria-hidden="true">→</span><span className="sr-only"> to </span>
                    {outgoing ? link : title}
                  </span>
                  <span>{formatRelationshipVerb(edge.type, edge.label)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </article>
  );
}

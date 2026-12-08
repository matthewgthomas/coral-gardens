import { useMemo, useRef, useState, type MouseEvent } from 'react';
import type { AtlasDataset, AtlasEntity } from '../../types/atlas';

import { getNormalizedBase, parseLocation } from '../../lib/router';
import { PERSPECTIVE_BY_ID } from '../../lib/labels';

export interface DiscoveryRootMapProps {
  discoveredEntityIds: string[];
  selectedEntityId: string | null;
  entityMap: Map<string, AtlasEntity>;
  onSelectEntity: (entityId: string) => void;
  onReset: () => void;
  dataset: AtlasDataset;
  recentStops: string[];
  sharedStops: string[];
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
}

interface BranchNode {
  entity: AtlasEntity;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
}

function describeStop(href: string, dataset: AtlasDataset, entities: Map<string, AtlasEntity>) {
  const base = getNormalizedBase();
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith(base) || url.pathname === base) return null;
  const route = parseLocation(url.pathname, url.search);
  url.searchParams.delete('stop');
  const entity = route.entityId && entities.get(route.entityId);
  const stage = dataset.journey.find(item => item.slug === route.journeySlug);
  const branch = stage?.branches?.find(item => item.id === route.branchId);
  const passage = dataset.passages.find(item => item.id === route.passageId);
  const phase = dataset.calendar.find(item => item.id === route.seasonId);
  const title = PERSPECTIVE_BY_ID[route.perspective].title;
  const label = passage?.chapter ?? branch?.title ?? stage?.title
    ?? (entity ? (entity.kilivila ?? entity.name) : null) ?? phase?.kilivila
    ?? (route.section === 'readings' ? 'Who receives the harvest?' : null) ?? title;
  return { href: url.pathname + url.search, label, title };
}

export function DiscoveryRootMap({
  discoveredEntityIds,
  selectedEntityId,
  entityMap,
  onSelectEntity,
  onReset,
  dataset, recentStops, sharedStops, onFollowLink,
}: DiscoveryRootMapProps): JSX.Element {
  const [expanded, setExpanded] = useState(sharedStops.length > 0);
  const [shareHref, setShareHref] = useState('');
  const [copied, setCopied] = useState(false);
  const stops = (sharedStops.length ? sharedStops : recentStops).flatMap(href => {
    try {
      const stop = describeStop(href, dataset, entityMap);
      return stop ? [stop] : [];
    } catch {
      return [];
    }
  });

  async function shareTrail() {
    const last = stops.at(-1);
    if (!last) return;
    const url = new URL(last.href, window.location.origin);
    for (const stop of stops) url.searchParams.append('stop', stop.href);
    setShareHref(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeMap = () => {
    setExpanded(false);
    triggerRef.current?.focus();
  };
  const revisit = (id: string) => {
    closeMap();
    onSelectEntity(id);
  };

  const discoveredEntities = useMemo(
    () =>
      discoveredEntityIds
        .map((id) => entityMap.get(id))
        .filter((e): e is AtlasEntity => Boolean(e)),
    [discoveredEntityIds, entityMap]
  );

  // Compute deterministic organic branching coral/root coordinates
  const branches = useMemo<BranchNode[]>(() => {
    const rootX = 160;
    const rootY = 172;
    const visible = discoveredEntities.slice(-18);
    const nodes: BranchNode[] = [];

    visible.forEach((entity, idx) => {
      const ring = Math.floor(idx / 5);
      const posInRing = idx % 5;
      const spreadAngles = [-68, -34, 0, 34, 68];
      const baseAngleDeg = spreadAngles[posInRing] + (ring % 2 === 1 ? 12 : -8);
      const rad = ((baseAngleDeg - 90) * Math.PI) / 180;
      const radius = 42 + ring * 34;

      const x = Math.max(24, Math.min(296, rootX + Math.cos(rad) * radius));
      const y = Math.max(22, Math.min(164, rootY + Math.sin(rad) * radius));

      const parentIdx = idx >= 5 ? idx - 5 : -1;
      const parentX = parentIdx >= 0 ? nodes[parentIdx].x : rootX;
      const parentY = parentIdx >= 0 ? nodes[parentIdx].y : rootY;

      nodes.push({ entity, x, y, parentX, parentY });
    });

    return nodes;
  }, [discoveredEntities]);

  const activePreview = hoveredId ? entityMap.get(hoveredId) : null;

  return (
    <div className="discovery-map" role="region" aria-label="Personal discovery root map"
      onKeyDown={(e) => {
        if (expanded && e.key === 'Escape') closeMap();
      }}>
        <button
          type="button"
          ref={triggerRef}
          className="discovery-map__trigger"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label="Your trail"
          title="Revisit objects and words you have explored"
        >
          <span><span className="discovery-map__your">Your </span>trail</span>
        </button>
      {expanded && (
        <div className="discovery-map__panel">
          <div className="discovery-map__header">
            <h2 className="discovery-map__title">Your Coral &amp; Root Map</h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              {discoveredEntities.length > 0 && (
                <button
                  type="button"
                  onClick={onReset}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--ink-on-dark-muted)',
                    fontSize: '0.73rem',
                    textDecoration: 'underline',
                    minHeight: '28px',
                    padding: '4px 8px',
                  }}
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={closeMap}
                aria-label="Minimize discovery root map"
                style={{
                  background: 'rgba(241, 233, 214, 0.12)',
                  border: '1px solid rgba(241, 233, 214, 0.25)',
                  color: 'var(--color-warm-limestone)',
                  borderRadius: '999px',
                  padding: '2px 10px',
                  fontSize: '0.75rem',
                  minHeight: '28px',
                }}
              >
                Minimize
              </button>
            </div>
          </div>

          {stops.length > 0 && (
            <section className="discovery-stops" aria-label={sharedStops.length ? 'Shared trail stops' : 'Recent trail stops'}>
              <ol>
                {stops.map((stop, index) => (
                  <li key={`${index}-${stop.href}`}>
                    <a href={stop.href} onClick={event => {
                      onFollowLink(event);
                      if (event.defaultPrevented) closeMap();
                    }}>{stop.label}</a>
                    {stop.title !== stop.label && <small>{stop.title}</small>}
                  </li>
                ))}
              </ol>
              <button type="button" onClick={shareTrail}>Share this trail</button>
              {shareHref && (
                <label>{copied ? 'Trail link copied' : 'Copy this trail link'}
                  <input readOnly value={shareHref} onFocus={event => event.currentTarget.select()} />
                </label>
              )}
            </section>
          )}
          <p className="discovery-map__note">
            A personal trace of concepts you have explored—select any branch to return.
          </p>

          <svg
            className="discovery-map__svg"
            viewBox="0 0 320 185"
            role="img"
            aria-label="Organic branching coral and root diagram of your visited concepts"
          >
            {/* Horizon soil line & central stem */}
            <path
              d="M20 172 Q 160 166 300 172"
              fill="none"
              stroke="#54B9B2"
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            <circle cx="160" cy="172" r="4" fill="#E8C879" />

            {branches.length === 0 ? (
              <text
                x="160"
                y="98"
                textAnchor="middle"
                fill="#AFC3C1"
                fontSize="11.5"
                fontFamily="var(--font-ui)"
              >
                Select any plant, plot, or word to grow a root.
              </text>
            ) : (
              branches.map((node) => {
                const isSelected = node.entity.id === selectedEntityId;
                const ctrlX = (node.parentX + node.x) / 2;
                const ctrlY = node.parentY - 18;
                return (
                  <g key={node.entity.id}>
                    <path
                      d={`M ${node.parentX} ${node.parentY} Q ${ctrlX} ${ctrlY} ${node.x} ${node.y}`}
                      fill="none"
                      stroke={isSelected ? '#E8C879' : '#54B9B2'}
                      strokeOpacity={isSelected ? 0.95 : 0.65}
                      strokeWidth={isSelected ? 2.2 : 1.5}
                      strokeLinecap="round"
                    />
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label={`Return to ${node.entity.kilivila || node.entity.name}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => revisit(node.entity.id)}
                      onMouseEnter={() => setHoveredId(node.entity.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(node.entity.id)}
                      onBlur={() => setHoveredId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          revisit(node.entity.id);
                        }
                      }}
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={13}
                        fill="transparent"
                      />
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? 6.5 : 5}
                        fill={isSelected ? '#E8C879' : '#DD826D'}
                        stroke="#F1E9D6"
                        strokeWidth="1.2"
                      />
                    </g>
                  </g>
                );
              })
            )}

            {activePreview && (
              <text
                x="160"
                y="16"
                textAnchor="middle"
                fill="#F1E9D6"
                fontSize="11"
                fontFamily="var(--font-ui)"
                fontWeight="600"
              >
                {activePreview.kilivila
                  ? `${activePreview.kilivila} · ${activePreview.name}`
                  : activePreview.name}
              </text>
            )}
          </svg>

          {discoveredEntities.length > 0 && (
            <div className="discovery-map__chips">
              {discoveredEntities
                .slice()
                .reverse()
                .map((ent) => (
                  <button
                    key={ent.id}
                    type="button"
                    className="discovery-map__chip"
                    onClick={() => revisit(ent.id)}
                  >
                    {ent.kilivila ? (
                      <>
                        <em>{ent.kilivila}</em> · {ent.name}
                      </>
                    ) : (
                      ent.name
                    )}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

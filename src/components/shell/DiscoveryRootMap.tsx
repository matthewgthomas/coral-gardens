import { useMemo, useState } from 'react';
import type { AtlasEntity } from '../../types/atlas';

export interface DiscoveryRootMapProps {
  discoveredEntityIds: string[];
  selectedEntityId: string | null;
  entityMap: Map<string, AtlasEntity>;
  onSelectEntity: (entityId: string) => void;
  onReset: () => void;
}

interface BranchNode {
  entity: AtlasEntity;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
}

export function DiscoveryRootMap({
  discoveredEntityIds,
  selectedEntityId,
  entityMap,
  onSelectEntity,
  onReset,
}: DiscoveryRootMapProps): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
    <div className="discovery-map" role="region" aria-label="Personal discovery root map">
      {!expanded ? (
        <button
          type="button"
          className="discovery-map__trigger"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
          title="Open your personal organic root map of explored concepts"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 21 L12 11 M12 15 C9 13, 7 11, 5 8 M12 13 C15 11, 17 9, 19 6 M12 11 C10 8, 10 6, 11 4"
              fill="none"
              stroke="#E8C879"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="5" cy="8" r="2" fill="#DD826D" />
            <circle cx="19" cy="6" r="2" fill="#54B9B2" />
            <circle cx="11" cy="4" r="2" fill="#B6CB87" />
          </svg>
          <span>
            {discoveredEntities.length === 0
              ? 'Root map'
              : `${discoveredEntities.length} ${
                  discoveredEntities.length === 1 ? 'root' : 'roots'
                } traced`}
          </span>
        </button>
      ) : (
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
                onClick={() => setExpanded(false)}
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
                      onClick={() => onSelectEntity(node.entity.id)}
                      onMouseEnter={() => setHoveredId(node.entity.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(node.entity.id)}
                      onBlur={() => setHoveredId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectEntity(node.entity.id);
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
                    onClick={() => onSelectEntity(ent.id)}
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

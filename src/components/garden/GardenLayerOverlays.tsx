import type { JSX, KeyboardEvent } from 'react';
import type {
  AtlasEntity,
  AtlasRelationship,
  GardenHotspot,
  LayerId,
} from '../../types/atlas';
import { LAYER_MAP } from './gardenConfig';

export interface SpatialConnectionThread {
  relationship: AtlasRelationship;
  fromHotspot: GardenHotspot;
  toHotspot: GardenHotspot;
  targetEntity: AtlasEntity | undefined;
  verbLabel: string;
}

interface GardenLayerOverlaysProps {
  hotspots: GardenHotspot[];
  entityMap: Map<string, AtlasEntity>;
  activeLayers: LayerId[];
  selectedEntityId: string | null;
  hoveredHotspotId: string | null;
  firstDiscoveryActive?: boolean;
  connectionThreads: SpatialConnectionThread[];
  onHoverHotspot: (hotspotId: string | null) => void;
  onSelectHotspot: (entityId: string, viaThread?: boolean) => void;
  onTrace: (otherId:string) => void;
  onFocusStepHotspot: (currentIndex: number, delta: number) => void;
  registerHotspotRef: (index: number, el: SVGGElement | null) => void;
}

function buildOrganicCurve(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  index: number
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const bendSign = index % 2 === 0 ? -1 : 1;
  const bendMag = Math.min(62, Math.max(24, dist * 0.18)) * bendSign;
  const nx = -dy / dist;
  const ny = dx / dist;
  const cx = (x1 + x2) / 2 + nx * bendMag;
  const cy = Math.max(46, Math.min(626, (y1 + y2) / 2 + ny * bendMag - 14));

  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export function renderInSituSpotGlyph(entity: AtlasEntity | undefined): JSX.Element {
  const type = entity?.type ?? 'place';
  switch (type) {
    case 'object_plant':
      return (
        <path
          d="M 0 5 L 0 -5 M 0 -1 C -4 -5, -7 -3, -5 1 M 0 -3 C 4 -7, 7 -5, 5 -1"
          fill="none"
          stroke="#B6CB87"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      );
    case 'ritual':
      return (
        <polygon
          points="0,-6 5.5,0 0,6 -5.5,0"
          fill="#E8C879"
          stroke="#102E32"
          strokeWidth="0.9"
        />
      );
    case 'obligation':
      return (
        <path
          d="M -5 1 C -2 -5, 2 -5, 5 1 M 2 -2 L 5 1 L 2 3"
          fill="none"
          stroke="#DD826D"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      );
    case 'person_role':
    case 'kinship':
    case 'social_group':
      return (
        <g>
          <circle cx="0" cy="-2.2" r="2.4" fill="#54B9B2" />
          <path
            d="M -4.5 4.5 C -4 1.2, 4 1.2, 4.5 4.5"
            fill="none"
            stroke="#54B9B2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );
    case 'linguistic_concept':
      return (
        <path
          d="M -4 -3 L 4 -3 M -5 0.5 L 3 0.5 M -3 4 L 5 4"
          stroke="#F1E9D6"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <circle
          cx="0"
          cy="0"
          r="3.8"
          fill="#F1E9D6"
          stroke="#102E32"
          strokeWidth="1"
        />
      );
  }
}

export function LayerPips({ layers }: { layers: LayerId[] }) {
  return (
    <g aria-hidden="true">
      {layers.map((id, index) => {
        const angle = (-60 + index * 40) * Math.PI / 180;
        return <circle key={id} cx={Math.cos(angle) * 12.2} cy={Math.sin(angle) * 12.2}
          r="2.4" fill={LAYER_MAP[id].color} stroke="#102E32" strokeWidth=".7" />;
      })}
    </g>
  );
}

export function GardenLayerOverlays({
  hotspots,
  entityMap,
  activeLayers,
  selectedEntityId,
  hoveredHotspotId,
  firstDiscoveryActive,
  connectionThreads,
  onHoverHotspot,
  onSelectHotspot, onTrace,
  onFocusStepHotspot,
  registerHotspotRef,
}: GardenLayerOverlaysProps): JSX.Element {
  const connectedEntityIds = new Set<string>();
  for (const thread of connectionThreads) {
    connectedEntityIds.add(thread.fromHotspot.entityId);
    connectedEntityIds.add(thread.toHotspot.entityId);
  }

  return (
    <g className="cg-layer-overlays">
      {/* ================================================================= */}
      {/* 2. RELATIONSHIP & FIRST DISCOVERY THREADS (SPEC 8.4) */}
      {/* ================================================================= */}
      {connectionThreads.length > 0 && (
        <g className="cg-connection-threads">
          {connectionThreads.map((thread, idx) => {
            const { fromHotspot: from, toHotspot: to, relationship } = thread;
            const curve = buildOrganicCurve(from.x, from.y, to.x, to.y, idx);
            const label = 'Trace in Relations · ' + relationship.label;
            return (
              <g key={relationship.id} className="cg-thread-group" role="button" tabIndex={0}
                aria-label={label}
                onClick={event => { event.stopPropagation(); onTrace(to.entityId); }}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    onTrace(to.entityId);
                  }
                }}>
                <title>{label}</title>
                <path d={curve} fill="none" stroke="transparent" strokeWidth="16"/>
                <path d={curve} fill="none" stroke="#283829" strokeOpacity=".75" strokeWidth="4" />
                <path d={curve} fill="none" stroke="#ffe4a0" strokeWidth="2" strokeLinecap="round" className="cg-thread-filament"/>
              </g>
            );
          })}
        </g>
      )}

      {/* ================================================================= */}
      {/* 3. INTERACTIVE LANDSCAPE HOTSPOTS (SPEC 8.2 & WCAG 2.2 AA)        */}
      {/* ================================================================= */}
      {hotspots.map((hotspot, index) => {
        const entity = entityMap.get(hotspot.entityId);
        const isSelected = selectedEntityId === hotspot.entityId;
        const isHovered = hoveredHotspotId === hotspot.id;
        const isConnectedPeer =
          !isSelected && connectedEntityIds.has(hotspot.entityId);
        const isTaytuFirstDiscovery =
          Boolean(firstDiscoveryActive) && !activeLayers.length && hotspot.entityId === 'taytu';

        const matchingLayers = activeLayers.filter((l) =>
          hotspot.layers.includes(l)
        );
        const isLayerMatch =
          activeLayers.length === 0 || matchingLayers.length > 0;

        const showFullLabel = isSelected || isHovered || isTaytuFirstDiscovery ||
          hotspot.entityId === connectionThreads[0]?.toHotspot.entityId;

        const displayTitle = hotspot.kilivila
          ? `${hotspot.kilivila} · ${hotspot.label}`
          : hotspot.label;
        const labelWidth = Math.min(196, Math.max(76, displayTitle.length * 5.6 + 22));
        // Clamp plaque horizontally & vertically so it never clips outside 0..1000 x 0..680
        const plaqueOffsetX =
          hotspot.x - labelWidth / 2 < 12
            ? 12 - (hotspot.x - labelWidth / 2)
            : hotspot.x + labelWidth / 2 > 988
              ? 988 - (hotspot.x + labelWidth / 2)
              : 0;
        const placeAbove = hotspot.y > 68;
        const plaqueY = placeAbove ? -40 : 20;

        const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onSelectHotspot(
              hotspot.entityId,
              Boolean(firstDiscoveryActive && selectedEntityId === 'taytu' && hotspot.entityId !== 'taytu')
            );
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            onFocusStepHotspot(index, 1);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            onFocusStepHotspot(index, -1);
          }
        };

        return (
          <g
            key={hotspot.id}
            ref={(el) => registerHotspotRef(index, el)}
            role="button"
            tabIndex={0}
            data-hotspot-id={hotspot.id}
            data-entity-id={hotspot.entityId}
            data-hotspot-entity={hotspot.entityId}
            aria-label={`${
              hotspot.kilivila ? `${hotspot.kilivila} (${hotspot.label})` : hotspot.label
            } — ${hotspot.caption}`}
            aria-pressed={isSelected}
            transform={`translate(${hotspot.x}, ${hotspot.y})`}
            className={[
              'cg-hotspot-node',
              isSelected ? 'is-selected' : '',
              isConnectedPeer ? 'is-connected' : '',
              !isLayerMatch && !isSelected && !isConnectedPeer ? 'is-dimmed' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onPointerEnter={() => onHoverHotspot(hotspot.id)}
            onPointerLeave={() => onHoverHotspot(null)}
            onFocus={() => onHoverHotspot(hotspot.id)}
            onBlur={() => onHoverHotspot(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(
                hotspot.entityId,
                Boolean(
                  firstDiscoveryActive &&
                    selectedEntityId === 'taytu' &&
                    hotspot.entityId !== 'taytu'
                )
              );
            }}
            onKeyDown={handleKeyDown}
          >
            {/* Generous WCAG 2.2 AA touch/pointer hit target (52x52 SVG units) */}
            <circle cx="0" cy="0" r="26" fill="transparent" />

            {/* First Discovery gentle Coral Pink + Luminous Gold pulse on taytu */}
            {isTaytuFirstDiscovery && (
              <g className="cg-first-discovery-pulse" pointerEvents="none">
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill="none"
                  stroke="#FFF0BC"
                  strokeWidth="1.6"
                  strokeDasharray="3 4"
                />
              </g>
            )}

            {/* Selected or Connected halo ring */}
            {(isSelected || isConnectedPeer || isHovered) && (
              <circle
                cx="0"
                cy="0"
                r={isSelected ? 16 : 13.5}
                fill={isSelected ? '#E8C879' : '#54B9B2'}
                fillOpacity="0.24"
                stroke={isSelected ? '#E8C879' : '#F1E9D6'}
                strokeWidth={isSelected ? 2 : 1.3}
              />
            )}

            {/* Integrated medallion collar & spot emblem */}
            <circle
              className="cg-hotspot-medallion"
              cx="0"
              cy="0"
              r="9.5"
              fill="#26382E"
              stroke={
                isSelected
                  ? '#FFE39A'
                  : isTaytuFirstDiscovery
                    ? '#F4D795'
                    : isConnectedPeer
                      ? '#54B9B2'
                      : '#F2E9D4'
              }
              strokeWidth={isSelected || isTaytuFirstDiscovery ? 2 : 1.25}
            />
            {renderInSituSpotGlyph(entity)}

            {matchingLayers.length > 0 && <LayerPips layers={matchingLayers} />}

            {/* Show the place name when it is active or in focus. */}
            {showFullLabel && (
              <g
                className="cg-landmark-plaque"
                transform={`translate(${plaqueOffsetX}, ${plaqueY})`}
                pointerEvents="none"
              >
                <path stroke="#fff0b4" strokeWidth="1.5" d={placeAbove ? 'M0 20V28' : 'M0 0V-8'} />
                <rect
                  x={-labelWidth / 2}
                  y="0"
                  width={labelWidth}
                  height="21"
                  rx="10.5"
                  fill="#F9F2DF"
                  stroke={isSelected ? '#8E682C' : '#66624B'}
                  strokeWidth="1.1"
                />
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fill="#29382D"
                  fontSize="10"
                  fontFamily="var(--font-display)"
                  fontWeight="520"
                >
                  {displayTitle.length > 31
                    ? `${displayTitle.slice(0, 29)}…`
                    : displayTitle}
                </text>
              </g>
            )}
          </g>
        );
      })}

    </g>
  );
}

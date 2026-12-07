import type { JSX, KeyboardEvent } from 'react';
import type {
  AtlasEntity,
  AtlasRelationship,
  GardenHotspot,
  LayerId,
} from '../../types/atlas';
import { formatRelationshipVerb, LAYER_MAP } from './gardenConfig';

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
  onFocusStepHotspot: (currentIndex: number, delta: number) => void;
  registerHotspotRef: (index: number, el: SVGGElement | null) => void;
}

function buildOrganicCurve(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  index: number
): { path: string; midX: number; midY: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const bendSign = index % 2 === 0 ? -1 : 1;
  const bendMag = Math.min(62, Math.max(24, dist * 0.18)) * bendSign;
  const nx = -dy / dist;
  const ny = dx / dist;
  const t = index % 3 === 0 ? 0.5 : index % 3 === 1 ? 0.43 : 0.57;
  const cx = (x1 + x2) / 2 + nx * bendMag;
  const cy = Math.max(46, Math.min(626, (y1 + y2) / 2 + ny * bendMag - 14));

  // Quadratic Bezier point at parameter t
  const oneMinusT = 1 - t;
  const midX =
    oneMinusT * oneMinusT * x1 + 2 * oneMinusT * t * cx + t * t * x2;
  const midY =
    oneMinusT * oneMinusT * y1 + 2 * oneMinusT * t * cy + t * t * y2;

  return {
    path: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
    midX: Math.max(76, Math.min(924, midX)),
    midY: Math.max(36, Math.min(628, midY)),
  };
}

function renderInSituSpotGlyph(entity: AtlasEntity | undefined): JSX.Element {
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

export function GardenLayerOverlays({
  hotspots,
  entityMap,
  activeLayers,
  selectedEntityId,
  hoveredHotspotId,
  firstDiscoveryActive,
  connectionThreads,
  onHoverHotspot,
  onSelectHotspot,
  onFocusStepHotspot,
  registerHotspotRef,
}: GardenLayerOverlaysProps): JSX.Element {
  const hasLand = activeLayers.includes('land');
  const hasGrowth = activeLayers.includes('growth');
  const hasPeople = activeLayers.includes('people');
  const hasExchange = activeLayers.includes('exchange');
  const hasWords = activeLayers.includes('words');
  const hasMagic = activeLayers.includes('magic');

  const connectedEntityIds = new Set<string>();
  for (const thread of connectionThreads) {
    connectedEntityIds.add(thread.fromHotspot.entityId);
    connectedEntityIds.add(thread.toHotspot.entityId);
  }

  return (
    <g className="cg-layer-overlays">
      {/* ================================================================= */}
      {/* 1. COMBINABLE MEANING LAYER VISUAL OVERLAYS (SPEC 8.3)            */}
      {/* ================================================================= */}

      {/* LAND LAYER: Tenure boundaries, baleko grid survey, uncut kaboma */}
      {hasLand && (
        <g className="cg-overlay-land" pointerEvents="none">
          {/* Odila fallow rotational land */}
          <rect
            x="252"
            y="124"
            width="84"
            height="444"
            rx="6"
            fill="#B6CB87"
            fillOpacity="0.08"
            stroke="#B6CB87"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {/* Consecrated Buyagu perimeter & showcase Leywota highlight */}
          <rect
            x="354"
            y="140"
            width="334"
            height="412"
            rx="6"
            fill="none"
            stroke="#B6CB87"
            strokeWidth="2"
            strokeDasharray="9 4"
          />
          <rect
            x="360"
            y="256"
            width="320"
            height="94"
            rx="4"
            fill="#B6CB87"
            fillOpacity="0.14"
            stroke="#E8C879"
            strokeWidth="1.6"
          />
          {/* Kaboma & Baku concentric tenure rings */}
          <ellipse
            cx="854"
            cy="364"
            rx="136"
            ry="212"
            fill="none"
            stroke="#B6CB87"
            strokeWidth="1.6"
            strokeDasharray="7 5"
          />
          <ellipse
            cx="854"
            cy="364"
            rx="62"
            ry="98"
            fill="#B6CB87"
            fillOpacity="0.1"
            stroke="#B6CB87"
            strokeWidth="1.6"
          />
          {[
            { x: 294, y: 114, text: 'ODILA · FALLOW DALA LAND' },
            { x: 520, y: 122, text: 'BUYAGU · ALLOCATED BALEKO PLOTS' },
            { x: 520, y: 249, text: 'LEYWOTA · STANDARD SHOWCASE PLOTS' },
            { x: 854, y: 142, text: 'KABOMA · UNCUT GROVE BOUNDARY' },
          ].map((tag) => (
            <g key={tag.text} transform={`translate(${tag.x}, ${tag.y})`}>
              <rect
                x="-96"
                y="-10"
                width="192"
                height="16"
                rx="8"
                fill="#102E32"
                fillOpacity="0.9"
                stroke="#B6CB87"
                strokeWidth="0.9"
              />
              <text
                x="0"
                y="1.5"
                textAnchor="middle"
                fill="#DCE9BE"
                fontSize="8"
                fontFamily="'DM Sans', system-ui, sans-serif"
                fontWeight="600"
                letterSpacing="0.06em"
              >
                {tag.text}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* GROWTH LAYER: Subterranean coral-humus pockets, root zones & vine spirals */}
      {hasGrowth && (
        <g className="cg-overlay-growth" pointerEvents="none">
          {/* Underground root & humus cross-section lenses */}
          {[
            { cx: 218, cy: 268, rx: 28, ry: 18, label: 'Deep coral humus pocket' },
            { cx: 536, cy: 308, rx: 46, ry: 26, label: 'Taytu sinistrorse vine & tubers' },
            { cx: 626, cy: 486, rx: 38, ry: 22, label: 'Damp uri (taro) hollow' },
            { cx: 472, cy: 332, rx: 40, ry: 22, label: 'Gridded baleko soil' },
          ].map((lens) => (
            <g key={lens.label} transform={`translate(${lens.cx}, ${lens.cy})`}>
              <ellipse
                cx="0"
                cy="0"
                rx={lens.rx}
                ry={lens.ry}
                fill="#203F2A"
                fillOpacity="0.48"
                stroke="#B6CB87"
                strokeWidth="1.3"
              />
              {/* Fine subterranean root hair diagram */}
              <path
                d="M 0 -8 L 0 12 M 0 0 L -14 10 M 0 2 L 15 11 M -7 5 L -18 13 M 8 6 L 19 13"
                fill="none"
                stroke="#E8C879"
                strokeWidth="1.05"
                strokeLinecap="round"
              />
              <rect
                x="-68"
                y={lens.ry + 4}
                width="136"
                height="15"
                rx="7.5"
                fill="#102E32"
                fillOpacity="0.9"
                stroke="#527B50"
                strokeWidth="0.9"
              />
              <text
                x="0"
                y={lens.ry + 14}
                textAnchor="middle"
                fill="#DCE9BE"
                fontSize="8"
                fontFamily="'DM Sans', system-ui, sans-serif"
              >
                {lens.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* PEOPLE LAYER: Social roles, skilled labour & household rings */}
      {hasPeople && (
        <g className="cg-overlay-people" pointerEvents="none">
          {[
            { x: 436, y: 204, role: 'tokwaybagula · Master gardener' },
            { x: 454, y: 416, role: 'pwakova · Women’s & household weeding' },
            { x: 608, y: 196, role: 'towosi · Hereditary garden magician' },
            { x: 854, y: 282, role: 'guyau · Paramount chief at baku' },
            { x: 794, y: 468, role: 'Sister’s household · Urigubu recipient' },
          ].map((marker) => (
            <g key={marker.role} transform={`translate(${marker.x}, ${marker.y})`}>
              <circle
                cx="0"
                cy="0"
                r="14"
                fill="#54B9B2"
                fillOpacity="0.22"
                stroke="#54B9B2"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="0" r="3.5" fill="#54B9B2" />
              <rect
                x="-78"
                y="-28"
                width="156"
                height="16"
                rx="8"
                fill="#102E32"
                fillOpacity="0.92"
                stroke="#54B9B2"
                strokeWidth="0.95"
              />
              <text
                x="0"
                y="-17.5"
                textAnchor="middle"
                fill="#D4F4F1"
                fontSize="8"
                fontFamily="'DM Sans', system-ui, sans-serif"
                fontWeight="600"
              >
                {marker.role}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* EXCHANGE LAYER: Animated urigubu harvest flow arcs & coastal wasi */}
      {hasExchange && (
        <g className="cg-overlay-exchange" pointerEvents="none">
          {/* Primary Urigubu arc: Baleko / Kalimomyo -> Sister's Household Bwayma */}
          <path
            d="M 488 334 C 600 220, 718 228, 804 294"
            fill="none"
            stroke="#DD826D"
            strokeWidth="2.8"
            strokeDasharray="8 5"
            className="cg-flow-path"
          />
          <polygon points="804,294 794,288 799,281" fill="#DD826D" />

          {/* Tribute Urigubu arc: Showcase plot -> Chief's Great Bwayma on Baku */}
          <path
            d="M 604 304 C 686 244, 772 252, 846 320"
            fill="none"
            stroke="#E8C879"
            strokeWidth="2.4"
            strokeDasharray="7 5"
            className="cg-flow-path"
          />
          <polygon points="846,320 835,316 840,309" fill="#E8C879" />

          {/* Coastal-Inland Wasi exchange arc: Reef Lagoon <-> Village Baku */}
          <path
            d="M 144 462 C 330 596, 610 598, 796 446"
            fill="none"
            stroke="#54B9B2"
            strokeWidth="2"
            strokeDasharray="6 5"
            className="cg-flow-path"
          />

          {[
            { x: 654, y: 242, text: 'urigubu · ~50% harvest to sister’s household' },
            { x: 734, y: 274, text: 'chiefly urigubu tribute → central bwayma' },
            { x: 472, y: 562, text: 'wasi · coastal fish ↔ inland yams' },
          ].map((arcLabel) => (
            <g key={arcLabel.text} transform={`translate(${arcLabel.x}, ${arcLabel.y})`}>
              <rect
                x="-96"
                y="-9"
                width="192"
                height="16"
                rx="8"
                fill="#102E32"
                fillOpacity="0.92"
                stroke="#DD826D"
                strokeWidth="0.95"
              />
              <text
                x="0"
                y="1.5"
                textAnchor="middle"
                fill="#FAD0C6"
                fontSize="8"
                fontFamily="'DM Sans', system-ui, sans-serif"
                fontWeight="600"
              >
                {arcLabel.text}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* WORDS LAYER: Prominent in-situ Kilivila spatial vocabulary */}
      {hasWords && (
        <g className="cg-overlay-words" pointerEvents="none">
          {[
            { x: 88, y: 142, term: 'bwarita / lumata', gloss: 'sea & reef flat' },
            { x: 214, y: 148, term: 'rayboag', gloss: 'coral ridge' },
            { x: 296, y: 210, term: 'odila', gloss: 'uncut / fallow bush' },
            { x: 354, y: 396, term: 'kali · pisila', gloss: 'fence & stile' },
            { x: 438, y: 172, term: 'baleko · gubwatala', gloss: 'plot & square' },
            { x: 604, y: 282, term: 'leywota', gloss: 'standard showcase plot' },
            { x: 604, y: 526, term: 'tukulumwala', gloss: 'boundary stone heap' },
            { x: 762, y: 204, term: 'kaboma', gloss: 'sacred uncut grove' },
            { x: 854, y: 436, term: 'baku · bwayma', gloss: 'central place & storehouse' },
          ].map((w) => (
            <g key={w.term} transform={`translate(${w.x}, ${w.y})`}>
              <rect
                x="-64"
                y="-13"
                width="128"
                height="25"
                rx="6"
                fill="#242C4B"
                fillOpacity="0.94"
                stroke="#E8C879"
                strokeWidth="0.95"
              />
              <text
                x="0"
                y="-2"
                textAnchor="middle"
                fill="#E8C879"
                fontSize="9.2"
                fontStyle="italic"
                fontFamily="'Fraunces', Georgia, serif"
                fontWeight="600"
              >
                {w.term}
              </text>
              <text
                x="0"
                y="8.5"
                textAnchor="middle"
                fill="#F1E9D6"
                fontSize="7.2"
                fontFamily="'DM Sans', system-ui, sans-serif"
              >
                {w.gloss}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* MAGIC LAYER: Documented Towosi Rite Sequence Constellation (Vol. I & II) */}
      {hasMagic && (
        <g className="cg-overlay-magic" pointerEvents="none">
          <path
            d="M 902 406 C 740 418, 490 402, 362 336 L 418 222 L 654 316 C 728 304, 782 294, 826 284"
            fill="none"
            stroke="#E8C879"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {[
            { step: 'I', x: 902, y: 406, label: 'Kayaku council' },
            { step: 'II', x: 362, y: 336, label: 'Yowota inauguration' },
            { step: 'III', x: 418, y: 222, label: 'Kamkokola corner rite' },
            { step: 'IV', x: 654, y: 316, label: 'Harvest rite' },
            { step: 'V', x: 826, y: 284, label: 'Vilamalia anchoring' },
          ].map((node) => (
            <g key={node.step} transform={`translate(${node.x}, ${node.y})`}>
              <circle
                cx="0"
                cy="0"
                r="16"
                fill="#E8C879"
                fillOpacity="0.18"
                stroke="#E8C879"
                strokeWidth="1"
              />
              <circle cx="0" cy="0" r="8.5" fill="#242C4B" stroke="#E8C879" strokeWidth="1.2" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#E8C879"
                fontSize="7.8"
                fontWeight="700"
                fontFamily="'DM Sans', system-ui, sans-serif"
              >
                {node.step}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* ================================================================= */}
      {/* 2. ORGANIC CONNECTION TRAILS & FIRST DISCOVERY THREADS (SPEC 8.4) */}
      {/* ================================================================= */}
      {connectionThreads.length > 0 && (
        <g className="cg-connection-threads">
          {connectionThreads.map((thread, idx) => {
            const { path, midX, midY } = buildOrganicCurve(
              thread.fromHotspot.x,
              thread.fromHotspot.y,
              thread.toHotspot.x,
              thread.toHotspot.y,
              idx
            );
            const pillText = `${thread.verbLabel} → ${
              thread.toHotspot.kilivila ?? thread.toHotspot.label
            }`;
            const pillWidth = Math.min(188, Math.max(88, pillText.length * 5.6 + 18));

            return (
              <g key={thread.relationship.id} className="cg-thread-group">
                {/* Soft outer root glow */}
                <path
                  d={path}
                  fill="none"
                  stroke="#E8C879"
                  strokeOpacity="0.34"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                {/* Fine coral-pink / gold root filament */}
                <path
                  d={path}
                  fill="none"
                  stroke={firstDiscoveryActive ? '#DD826D' : '#E8C879'}
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  className="cg-thread-filament"
                />
                {/* Clickable relationship verb badge along thread */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`Follow relationship: ${thread.fromHotspot.label} ${thread.verbLabel} ${thread.toHotspot.label}`}
                  transform={`translate(${midX}, ${midY})`}
                  className="cg-thread-pill"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHotspot(thread.toHotspot.entityId, true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      onSelectHotspot(thread.toHotspot.entityId, true);
                    }
                  }}
                >
                  {/* Minimum 24px accessible target cushion */}
                  <rect
                    x={-pillWidth / 2}
                    y="-15"
                    width={pillWidth}
                    height="30"
                    rx="15"
                    fill="transparent"
                  />
                  <rect
                    x={-pillWidth / 2}
                    y="-10"
                    width={pillWidth}
                    height="20"
                    rx="10"
                    fill="#102E32"
                    fillOpacity="0.95"
                    stroke={firstDiscoveryActive ? '#DD826D' : '#E8C879'}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="3.2"
                    textAnchor="middle"
                    fill="#F4EFE2"
                    fontSize="8.4"
                    fontFamily="'DM Sans', system-ui, sans-serif"
                    fontWeight="600"
                  >
                    {pillText.length > 31 ? `${pillText.slice(0, 29)}…` : pillText}
                  </text>
                </g>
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
          Boolean(firstDiscoveryActive) && hotspot.entityId === 'taytu';

        const matchingLayers = activeLayers.filter((l) =>
          hotspot.layers.includes(l)
        );
        const isLayerMatch =
          activeLayers.length === 0 || matchingLayers.length > 0;

        const showFullLabel =
          isSelected ||
          isHovered ||
          isConnectedPeer ||
          isTaytuFirstDiscovery ||
          (activeLayers.length > 0 && matchingLayers.length > 0);

        const displayTitle = hotspot.kilivila
          ? `${hotspot.kilivila} · ${hotspot.label}`
          : hotspot.label;
        const labelWidth = Math.min(186, Math.max(76, displayTitle.length * 5.7 + 18));
        // Clamp plaque horizontally & vertically so it never clips outside 0..1000 x 0..680
        const plaqueOffsetX =
          hotspot.x - labelWidth / 2 < 12
            ? 12 - (hotspot.x - labelWidth / 2)
            : hotspot.x + labelWidth / 2 > 988
              ? 988 - (hotspot.x + labelWidth / 2)
              : 0;
        const placeAbove = hotspot.y > 68;
        const plaqueY = placeAbove ? -29 : 17;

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
                  r="24"
                  fill="#DD826D"
                  fillOpacity="0.22"
                  stroke="#DD826D"
                  strokeWidth="1.6"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="17"
                  fill="none"
                  stroke="#E8C879"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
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
              cx="0"
              cy="0"
              r="9.5"
              fill="#102E32"
              fillOpacity="0.92"
              stroke={
                isSelected
                  ? '#E8C879'
                  : isTaytuFirstDiscovery
                    ? '#DD826D'
                    : isConnectedPeer
                      ? '#54B9B2'
                      : '#F1E9D6'
              }
              strokeWidth={isSelected || isTaytuFirstDiscovery ? 2 : 1.25}
            />
            {renderInSituSpotGlyph(entity)}

            {/* Layer color indicator pips around collar when layers are active */}
            {matchingLayers.slice(0, 4).map((layerId, lIdx) => {
              const angle = (-60 + lIdx * 40) * (Math.PI / 180);
              const px = Math.cos(angle) * 12.2;
              const py = Math.sin(angle) * 12.2;
              return (
                <circle
                  key={layerId}
                  cx={px}
                  cy={py}
                  r="2.4"
                  fill={LAYER_MAP[layerId].color}
                  stroke="#102E32"
                  strokeWidth="0.7"
                />
              );
            })}

            {/* Subtle compact Kilivila whisper when idle, or full plaque when active */}
            {showFullLabel ? (
              <g
                transform={`translate(${plaqueOffsetX}, ${plaqueY})`}
                pointerEvents="none"
              >
                <rect
                  x={-labelWidth / 2}
                  y="0"
                  width={labelWidth}
                  height="19"
                  rx="9.5"
                  fill="#102E32"
                  fillOpacity="0.95"
                  stroke={isSelected ? '#E8C879' : '#54B9B2'}
                  strokeWidth="1.1"
                />
                <text
                  x="0"
                  y="12.6"
                  textAnchor="middle"
                  fill="#F4EFE2"
                  fontSize="8.6"
                  fontFamily="'DM Sans', system-ui, sans-serif"
                  fontWeight="600"
                >
                  {displayTitle.length > 31
                    ? `${displayTitle.slice(0, 29)}…`
                    : displayTitle}
                </text>
              </g>
            ) : (
              <g transform={`translate(0, ${placeAbove ? -15 : 19})`} pointerEvents="none">
                <rect
                  x="-32"
                  y="-8"
                  width="64"
                  height="13"
                  rx="6.5"
                  fill="#102E32"
                  fillOpacity="0.82"
                />
                <text
                  x="0"
                  y="1.2"
                  textAnchor="middle"
                  fill="#F1E9D6"
                  fontSize="7.8"
                  fontStyle="italic"
                  fontFamily="'Fraunces', Georgia, serif"
                >
                  {(hotspot.kilivila ?? hotspot.label).slice(0, 13)}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Keep unused import helper referenced cleanly if needed */}
      {false && formatRelationshipVerb('cultivates')}
    </g>
  );
}

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { JSX } from 'react';
import * as d3 from 'd3';
import { subjectArt } from '../illustrations/plates';
import type { RelationshipType } from '../../types/atlas';
import {
  buildCoralFilamentPath,
  RELATIONSHIP_META,
  type CoralGraphLink,
  type CoralGraphNode,
  type DocumentedPath,
} from './graphHelpers';

const EDGE_INK: Record<RelationshipType, string> = {
  cultivates: '#b4f7b0',
  gives_to: '#ffb27d',
  receives_from: '#ffc698',
  has_access_to: '#aaddff',
  is_associated_with: '#84eddf',
  precedes: '#d8de89',
  takes_place_at: '#92d8ff',
  is_described_by: '#d5c4ff',
  is_interpreted_as: '#f0cd6c',
  is_disputed_by: '#ffad9d',
};

const MIN_SCALE = .12;
const MAX_SCALE = 4.5;

interface RelationsMapProps {
  nearby: boolean;
  nodes: CoralGraphNode[];
  links: CoralGraphLink[];
  focusedId: string;
  activePath: DocumentedPath | null;
  onFocusConcept: (id: string) => void;
}

export function RelationsMap({
  nearby, nodes: visibleNodes, links, focusedId, activePath, onFocusConcept,
}: RelationsMapProps): JSX.Element {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [size, setSize] = useState({ width: 680, height: 440 });
  const [transform, setTransform] = useState(d3.zoomIdentity);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // The local view uses the sky around one specimen. Keep the force layout
  // for larger networks, where there is no single centre.
  const orbit = nearby && visibleNodes.length <= 16;
  const nodes = useMemo(() => {
    if (!orbit) return visibleNodes;
    const count = visibleNodes.length - 1;
    const rx = Math.max(60, size.width / 2 - (size.width < 500 ? 43 : 88));
    const ry = Math.max(60, size.height / 2 - 54);
    let i = 0;
    return visibleNodes.map(node => {
      if (node.id === focusedId) return { ...node, x: 0, y: 0 };
      const angle = Math.PI * 2 * i++ / count - Math.PI / 2;
      const radius = count > 4 && i % 2 === 0 ? .84 : 1;
      return { ...node, x: Math.cos(angle) * rx * radius, y: Math.sin(angle) * ry * radius };
    });
  }, [orbit, visibleNodes, focusedId, size]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.max(1, Math.round(entry.contentRect.width));
      const height = Math.max(1, Math.round(entry.contentRect.height));
      setSize((current) => current.width === width && current.height === height ? current : { width, height });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const selection = d3.select<SVGSVGElement, unknown>(svg);
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .extent([[0, 0], [size.width, size.height]])
      .scaleExtent([MIN_SCALE, MAX_SCALE])
      .touchable(false)
      .filter((event: MouseEvent) => event.type === 'mousedown' && event.button === 0)
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => setTransform(event.transform));
    zoomRef.current = zoom;
    selection.call(zoom);
    return () => {
      selection.on('.zoom', null);
      zoomRef.current = null;
    };
  }, [size]);

  const fitMap = useCallback(() => {
    const svg = svgRef.current;
    const zoom = zoomRef.current;
    if (!svg || !zoom || nodes.length === 0) return;
    if (orbit) {
      zoom.transform(d3.select(svg), d3.zoomIdentity.translate(size.width / 2, size.height / 2 - 6));
      return;
    }
    const [left = 0, right = 0] = d3.extent(nodes, (node) => node.x);
    const [top = 0, bottom = 0] = d3.extent(nodes, (node) => node.y);
    const paddingX = Math.min(80, Math.max(40, size.width * .16));
    const paddingY = 42;
    const scale = Math.max(MIN_SCALE, Math.min(
      1.9,
      (size.width - paddingX * 2) / Math.max(right - left, 1),
      (size.height - paddingY * 2) / Math.max(bottom - top, 1),
    ));
    const fitted = d3.zoomIdentity
      .translate(size.width / 2, size.height / 2 - 8)
      .scale(scale)
      .translate(-(left + right) / 2, -(top + bottom) / 2);
    zoom.transform(d3.select(svg), fitted);
  }, [nodes, size, orbit]);

  useEffect(fitMap, [fitMap]);

  const filaments = useMemo(() => {
    const coordinates = new Map(nodes.map(node => [node.id, node]));
    return links.map(link => {
      const source = coordinates.get(link.sourceId)!;
      const target = coordinates.get(link.targetId)!;
      const shape = buildCoralFilamentPath(source.x, source.y, target.x, target.y, link.id, link.parallelIndex, link.parallelTotal);
      return { link, shape };
    });
  }, [nodes, links]);

  function zoomBy(factor: number) {
    if (svgRef.current && zoomRef.current) {
      zoomRef.current.scaleBy(d3.select(svgRef.current), factor);
    }
  }

  function showNodeOnFocus(node: CoralGraphNode, element: SVGGElement) {
    if (!element.matches(':focus-visible') || !svgRef.current || !zoomRef.current) return;
    setInspectedId(node.id);
    const [x, y] = transform.apply([node.x, node.y]);
    if (x < 32 || x > size.width - 32 || y < 32 || y > size.height - 40) {
      zoomRef.current.translateTo(d3.select(svgRef.current), node.x, node.y);
    }
  }

  const focusNeighborhood = new Set(links.flatMap(({ sourceId, targetId }) => {
    if (sourceId === focusedId) return [targetId];
    if (targetId === focusedId) return [sourceId];
    return [];
  }));

  const compact = size.width < 500;
  const radiusFor = (id: string) => {
    if (!subjectArt[id] || !orbit) return 0;
    if (id === focusedId) return compact ? 24 : 40;
    return compact ? 0 : 18;
  };

  const labels = new Map<string, {text: string; dx: number; dy: number}>();
  const labelBoxes: { x: number; y: number; width: number }[] = [];
  const labelCandidates = [
    ...nodes.filter((node) => node.id === focusedId || node.id === inspectedId),
    ...nodes.filter((node) => activePath?.entityIds.has(node.id)),
    ...nodes.filter((node) => focusNeighborhood.has(node.id) || nodes.length <= 12),
  ];
  for (const { id, entity, x, y } of labelCandidates) {
    if (labels.has(id)) continue;
    const label = entity.kilivila?.split(' / ')[0] ?? entity.name;
    const limit = compact ? 15 : 23;
    const text = label.length > limit ? `${label.slice(0, limit - 1)}…` : label;
    const [cx, cy] = transform.apply([x, y]);
    const width = Math.min(size.width, text.length * (compact ? 6.3 : 7.2) + 10);
    const left = Math.max(width / 2, Math.min(size.width - width / 2, cx));
    const dx = Math.abs(left - cx) < width / 2 ? left - cx : 0;
    const r = radiusFor(id) || 7;
    // Try above the point as well, especially for long names on a phone.
    const offsets = [r + 17, -r - 9];
    const free = offsets.find(dy => cy + dy > 12 && cy + dy < size.height - 3 &&
      !labelBoxes.some(box => Math.abs(box.x - cx - dx) < (box.width + width) / 2 && Math.abs(box.y - cy - dy) < 18));
    if (free === undefined && id !== focusedId && id !== inspectedId) continue;
    const dy = free ?? offsets[0];
    labels.set(id, { text, dx, dy });
    labelBoxes.push({ x: cx + dx, y: cy + dy, width });
  }

  return (
    <div className="cg-rel-map">
      <svg ref={svgRef} className="cg-rel-svg" viewBox={`0 0 ${size.width} ${size.height}`}
        role="group" aria-label="Interactive map of garden relationships">
        <defs>
          <clipPath id={uid}><circle r="1"/></clipPath>
        </defs>
        <g transform={transform.toString()}>
          <g aria-hidden="true">
            {filaments.map(({ link, shape }) => {
              const type = link.relationship.type;
              const onPath = activePath?.relationshipIds.has(link.id);
              const inspected = link.sourceId === inspectedId || link.targetId === inspectedId;
              const nearby = link.sourceId === focusedId || link.targetId === focusedId;
              return (
                <g key={link.id}>
                  {onPath && <path d={shape.d} className="cg-rel-filament-path-glow" vectorEffect="non-scaling-stroke" />}
                  <path d={shape.d} fill="none" stroke={onPath ? '#ffda83' : EDGE_INK[type]}
                    strokeWidth={onPath ? 2.4 : nearby ? 1.4 : 1.1}
                    className={inspected ? 'cg-rel-lit' : orbit && nearby ? 'cg-rel-branch' : undefined}
                    strokeOpacity={onPath || nearby ? .9 : activePath ? .24 : .55}
                    strokeDasharray={RELATIONSHIP_META[type].dashArray} vectorEffect="non-scaling-stroke">
                    <title>{link.relationship.label}</title>
                  </path>
                </g>
              );
            })}
          </g>
          {nodes.map((node) => {
            const { entity } = node;
            const isFocused = node.id === focusedId;
            const onPath = activePath?.entityIds.has(node.id);
            const miniature = subjectArt[node.id];
            const radius = radiusFor(node.id);
            const label = labels.get(node.id);
            return (
              <g key={node.id} className="cg-rel-svg-node" data-entity-id={node.id}
                transform={`translate(${node.x}, ${node.y}) scale(${1 / transform.k})`}
                role="button" tabIndex={0} aria-pressed={isFocused}
                aria-label={entity.kilivila ? `${entity.kilivila}, ${entity.name}` : entity.name}
                onClick={() => onFocusConcept(node.id)}
                onMouseEnter={() => setInspectedId(node.id)} onMouseLeave={() => setInspectedId(null)}
                onFocus={(event) => showNodeOnFocus(node, event.currentTarget)} onBlur={() => setInspectedId(null)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onFocusConcept(node.id);
                  }
                }}>
                <circle r={Math.max(16, radius + 5)} fill="transparent" />
                {(isFocused || onPath) && <circle className="cg-rel-node-ring" r="12" data-path={onPath || undefined} />}
                <circle className="cg-rel-node-dot" r={isFocused ? 8 : 5.5} data-path={onPath || undefined} />
                {radius > 0 && (
                  <g className="cg-rel-miniature" transform={`scale(${radius})`} aria-hidden="true">
                    <circle r="1" fill="#fff5d8" stroke={onPath || isFocused ? '#ffcf72' : '#88e0ce'} strokeWidth={2 / radius} />
                    <image href={miniature} x="-1" y="-1" width="2" height="2" clipPath={`url(#${uid})`} />
                  </g>
                )}
                {label && (
                  <text x={label.dx} y={label.dy} textAnchor="middle" className="cg-rel-node-label"
                    fontStyle={entity.kilivila ? 'italic' : undefined} pointerEvents="none">
                    {label.text}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      <div className="cg-rel-map-tools" role="group" aria-label="Zoom controls">
        <button type="button" className="atlas-study__control" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.3)}>−</button>
        <button type="button" className="atlas-study__control" aria-label="Zoom in" onClick={() => zoomBy(1.3)}>+</button>
        <button type="button" className="atlas-study__control" onClick={fitMap}>Fit map</button>
      </div>
    </div>
  );
}

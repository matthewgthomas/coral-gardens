import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { JSX } from 'react';
import * as d3 from 'd3';
import type { RelationshipType } from '../../types/atlas';
import {
  buildCoralFilamentPath,
  RELATIONSHIP_META,
  type CoralGraphLayout,
  type CoralGraphLink,
  type CoralGraphNode,
  type DocumentedPath,
} from './graphHelpers';

const EDGE_INK: Record<RelationshipType, string> = {
  cultivates: 'var(--vine-green)',
  gives_to: '#9c4f3e',
  receives_from: '#795648',
  has_access_to: 'var(--lagoon-blue)',
  is_associated_with: '#52736b',
  precedes: '#687849',
  takes_place_at: 'var(--lagoon-blue)',
  is_described_by: '#505e7b',
  is_interpreted_as: '#886315',
  is_disputed_by: '#9c4f3e',
};

const MIN_SCALE = .12;
const MAX_SCALE = 4.5;

interface RelationsMapProps {
  layout: CoralGraphLayout;
  nodes: CoralGraphNode[];
  links: CoralGraphLink[];
  focusedId: string;
  activePath: DocumentedPath | null;
  onFocusConcept: (id: string) => void;
}

export function RelationsMap({
  layout, nodes, links, focusedId, activePath, onFocusConcept,
}: RelationsMapProps): JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [size, setSize] = useState({ width: 680, height: 440 });
  const [transform, setTransform] = useState(d3.zoomIdentity);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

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
  }, [nodes, size]);

  useEffect(fitMap, [fitMap]);

  const filaments = useMemo(() => links.map((link) => {
    const source = layout.nodeMap.get(link.sourceId)!;
    const target = layout.nodeMap.get(link.targetId)!;
    const shape = buildCoralFilamentPath(source.x, source.y, target.x, target.y, link.id, link.parallelIndex, link.parallelTotal);
    return { link, shape };
  }), [layout, links]);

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

  const labeledNodes = new Set<string>();
  const labelBoxes: { x: number; y: number; width: number }[] = [];
  const labelCandidates = [
    ...nodes.filter((node) => node.id === focusedId || node.id === inspectedId),
    ...nodes.filter((node) => activePath?.entityIds.has(node.id)),
    ...nodes.filter((node) => focusNeighborhood.has(node.id) || nodes.length <= 12),
  ];
  for (const node of labelCandidates) {
    if (labeledNodes.has(node.id)) continue;
    const [x, y] = transform.apply([node.x, node.y]);
    const width = Math.min(23, (node.entity.kilivila ?? node.entity.name).length) * 6.5 + 10;
    const overlaps = labelBoxes.some((box) => Math.abs(box.x - x) < (box.width + width) / 2 && Math.abs(box.y - y) < 22);
    if (!overlaps || node.id === focusedId || node.id === inspectedId) {
      labeledNodes.add(node.id);
      labelBoxes.push({ x, y, width });
    }
  }

  return (
    <div className="cg-rel-map">
      <svg ref={svgRef} className="cg-rel-svg" viewBox={`0 0 ${size.width} ${size.height}`}
        role="group" aria-label="Interactive map of garden relationships">
        <g transform={transform.toString()}>
          <g aria-hidden="true">
            {filaments.map(({ link, shape }) => {
              const type = link.relationship.type;
              const onPath = activePath?.relationshipIds.has(link.id);
              const nearby = link.sourceId === focusedId || link.targetId === focusedId;
              return (
                <g key={link.id}>
                  {onPath && <path d={shape.d} className="cg-rel-filament-path-glow" vectorEffect="non-scaling-stroke" />}
                  <path d={shape.d} fill="none" stroke={onPath ? '#805322' : EDGE_INK[type]}
                    strokeWidth={onPath ? 2.6 : nearby ? 1.8 : 1.2}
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
            const label = entity.kilivila?.split(' / ')[0] ?? entity.name;
            const labelLimit = size.width < 450 ? 15 : 23;
            const displayLabel = label.length > labelLimit ? `${label.slice(0, labelLimit-1)}…` : label;
            const margin = Math.min(size.width/2, displayLabel.length * 3.6 + 5);
            const x = transform.applyX(node.x);
            const shift = Math.min(size.width-margin, Math.max(margin,x)) - x;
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
                <circle r="16" fill="transparent" />
                {(isFocused || onPath) && <circle className="cg-rel-node-ring" r="12" data-path={onPath || undefined} />}
                <circle className="cg-rel-node-dot" r={isFocused ? 8 : 5.5} data-path={onPath || undefined} />
                {labeledNodes.has(node.id) && (
                  <text x={Math.abs(shift) < margin ? shift : 0} y="25" textAnchor="middle" className="cg-rel-node-label"
                    fontStyle={entity.kilivila ? 'italic' : undefined} pointerEvents="none">
                    {displayLabel}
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

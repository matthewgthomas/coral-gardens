import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { JSX, KeyboardEvent } from 'react';
import * as d3 from 'd3';
import type {
  AtlasEntity,
  AtlasRelationship,
  AtlasViewProps,
  EntityType,
  EvidenceCategory,
  LayerId,
  RelationshipType,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import {
  EVIDENCE_META,
  ENTITY_TYPE_META,
  LAYER_META,
  RELATIONSHIP_META,
  buildCoralFilamentPath,
  compareConcepts,
  computeCoralGraphLayout,
  findDocumentedPaths,
  getCuratedPairs,
} from './graphHelpers';
import './WebOfRelationsView.css';

const ALL_LAYERS: LayerId[] = ['land', 'growth', 'people', 'exchange', 'words', 'magic'];
const ALL_RELATIONSHIP_TYPES: RelationshipType[] = [
  'cultivates',
  'gives_to',
  'receives_from',
  'has_access_to',
  'is_associated_with',
  'precedes',
  'takes_place_at',
  'is_described_by',
  'is_interpreted_as',
  'is_disputed_by',
];
const ALL_EVIDENCE_CATEGORIES: EvidenceCategory[] = [
  'documented_account',
  'reported_knowledge',
  'malinowski_interpretation',
  'later_scholarship',
  'illustrative_reconstruction',
  'uncertainty',
];

function renderNodeEmblem(type: EntityType, accent: string): JSX.Element {
  switch (type) {
    case 'object_plant':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.5" fill="none">
          <path d="M 0 -6 C 4 -4, 5 1, 0 6 C -5 1, -4 -4, 0 -6 Z" />
          <path d="M 0 -6 L 0 6" />
        </g>
      );
    case 'place':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <polygon points="0,-6 6,0 0,6 -6,0" />
          <circle cx="0" cy="0" r="2" fill={accent} />
        </g>
      );
    case 'practice':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.5" fill="none">
          <path d="M -4 -5 L 4 5 M 4 -5 L -4 5" />
          <circle cx="0" cy="0" r="5.5" strokeOpacity="0.45" />
        </g>
      );
    case 'person_role':
    case 'kinship':
    case 'social_group':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <circle cx="0" cy="-2" r="2.6" />
          <path d="M -5 5 C -4 1.5, 4 1.5, 5 5" />
        </g>
      );
    case 'obligation':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <circle cx="-2.2" cy="0" r="3.4" />
          <circle cx="2.2" cy="0" r="3.4" />
        </g>
      );
    case 'ritual':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M 0 -6 L 1.6 -1.6 L 6 0 L 1.6 1.6 L 0 6 L -1.6 1.6 L -6 0 L -1.6 -1.6 Z" />
        </g>
      );
    case 'linguistic_concept':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M -5 -2 Q 0 -5 5 -2" />
          <path d="M -5 2 Q 0 5 5 2" />
        </g>
      );
    case 'period':
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M 2 -5.5 A 5.5 5.5 0 1 0 5.5 2 A 4.2 4.2 0 1 1 2 -5.5 Z" />
        </g>
      );
    case 'interpretation':
    default:
      return (
        <g aria-hidden="true" stroke={accent} strokeWidth="1.4" fill="none">
          <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" />
          <line x1="-2.5" y1="-1" x2="2.5" y2="-1" />
          <line x1="-2.5" y1="2" x2="2.5" y2="2" />
        </g>
      );
  }
}

export function WebOfRelationsView(props: AtlasViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    onSelectEntity,
    onNavigate,
    onInspectPassage,
  } = props;

  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomLayerRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const entityMap = useMemo(() => {
    const m = new Map<string, AtlasEntity>();
    for (const e of dataset.entities) m.set(e.id, e);
    return m;
  }, [dataset.entities]);

  const passageMap = useMemo(() => {
    const m = new Map(dataset.passages.map((p) => [p.id, p]));
    return m;
  }, [dataset.passages]);

  // Mode: visual coral graph vs accessible textual explorer
  const [viewMode, setViewMode] = useState<'graph' | 'textual'>('graph');
  const [railTab, setRailTab] = useState<'connect' | 'compare'>('connect');

  // Local graph filters (independent so full colony is visible unless narrowed)
  const [layerFilter, setLayerFilter] = useState<LayerId | 'all'>('all');
  const [relTypeFilter, setRelTypeFilter] = useState<RelationshipType | 'all'>('all');
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceCategory | 'all'>('all');
  const [textualQuery, setTextualQuery] = useState('');

  // Focused entity & branch expansion state
  const defaultFocusId = useMemo(() => {
    if (selectedEntityId && entityMap.has(selectedEntityId)) return selectedEntityId;
    if (entityMap.has('taytu')) return 'taytu';
    return dataset.entities[0]?.id ?? '';
  }, [selectedEntityId, entityMap, dataset.entities]);

  const [focusedId, setFocusedId] = useState<string>(defaultFocusId);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [neighborhoodOnly, setNeighborhoodOnly] = useState<boolean>(true);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (selectedEntityId && entityMap.has(selectedEntityId)) {
      setFocusedId(selectedEntityId);
    }
  }, [selectedEntityId, entityMap]);

  // Curated pairs & pathfinder state
  const curatedPairs = useMemo(() => getCuratedPairs(dataset), [dataset]);

  const [pathStartId, setPathStartId] = useState<string>(() => {
    if (selectedEntityId) return selectedEntityId;
    if (curatedPairs[0]) return curatedPairs[0].fromId;
    return dataset.entities[0]?.id ?? '';
  });
  const [pathEndId, setPathEndId] = useState<string>(() => {
    if (selectedEntityId === 'urigubu') return 'sister-household';
    if (selectedEntityId) {
      const link = dataset.relationships.find((rel) => rel.source === selectedEntityId || rel.target === selectedEntityId);
      if (link) return link.source === selectedEntityId ? link.target : link.source;
    }
    if (curatedPairs[0]) return curatedPairs[0].toId;
    return dataset.entities[1]?.id ?? '';
  });
  const [isPathIlluminated, setIsPathIlluminated] = useState(selectedEntityId === 'urigubu');
  const [selectedPathIndex, setSelectedPathIndex] = useState<number>(0);

  // Compare Two Concepts state
  const [compareIdA, setCompareIdA] = useState<string>(() =>
    entityMap.has('urigubu') ? 'urigubu' : dataset.entities[0]?.id ?? '',
  );
  const [compareIdB, setCompareIdB] = useState<string>(() =>
    entityMap.has('doba-womens-wealth')
      ? 'doba-womens-wealth'
      : entityMap.has('taytumwala')
        ? 'taytumwala'
        : dataset.entities[1]?.id ?? '',
  );

  // Stabilized D3 coral layout
  const layout = useMemo(
    () => computeCoralGraphLayout(dataset.entities, dataset.relationships, 1080, 720),
    [dataset.entities, dataset.relationships],
  );

  // Attach D3 zoom/pan
  useEffect(() => {
    const svgEl = svgRef.current;
    const gEl = zoomLayerRef.current;
    if (!svgEl || !gEl || viewMode !== 'graph') return;

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.55, 3.2])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        d3.select(gEl).attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    const sel = d3.select<SVGSVGElement, unknown>(svgEl);
    sel.call(zoom);

    return () => {
      sel.on('.zoom', null);
    };
  }, [viewMode]);

  const handleZoomStep = useCallback((factor: number) => {
    const svgEl = svgRef.current;
    const zoom = zoomBehaviorRef.current;
    if (!svgEl || !zoom) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sel = d3.select<SVGSVGElement, unknown>(svgEl);
    if (reduced) {
      zoom.scaleBy(sel, factor);
    } else {
      zoom.scaleBy(sel.transition().duration(220), factor);
    }
  }, []);

  const handleZoomReset = useCallback(() => {
    const svgEl = svgRef.current;
    const zoom = zoomBehaviorRef.current;
    if (!svgEl || !zoom) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sel = d3.select<SVGSVGElement, unknown>(svgEl);
    if (reduced) {
      zoom.transform(sel, d3.zoomIdentity);
    } else {
      zoom.transform(sel.transition().duration(260), d3.zoomIdentity);
    }
  }, []);

  // Filtered edges & visible nodes
  const filteredRelationships = useMemo(() => {
    return dataset.relationships.filter((rel) => {
      if (layerFilter !== 'all' && !rel.layers.includes(layerFilter)) return false;
      if (relTypeFilter !== 'all' && rel.type !== relTypeFilter) return false;
      if (evidenceFilter !== 'all' && rel.evidenceCategory !== evidenceFilter) return false;
      return true;
    });
  }, [dataset.relationships, layerFilter, relTypeFilter, evidenceFilter]);

  // Pathfinder results
  const discoveredPaths = useMemo(
    () => findDocumentedPaths(dataset, pathStartId, pathEndId, 4, 6),
    [dataset, pathStartId, pathEndId],
  );

  const activePath = useMemo(() => {
    if (!isPathIlluminated || discoveredPaths.length === 0) return null;
    return discoveredPaths[Math.min(selectedPathIndex, discoveredPaths.length - 1)] ?? null;
  }, [isPathIlluminated, discoveredPaths, selectedPathIndex]);

  // Neighborhood calculation (focus + any expanded branch nodes)
  const neighborhoodSet = useMemo(() => {
    const seeds = new Set<string>([focusedId, ...expandedNodeIds]);
    const visible = new Set<string>(seeds);
    for (const rel of filteredRelationships) {
      if (seeds.has(rel.source)) visible.add(rel.target);
      if (seeds.has(rel.target)) visible.add(rel.source);
    }
    if (activePath) {
      for (const id of activePath.entityIds) visible.add(id);
    }
    return visible;
  }, [focusedId, expandedNodeIds, filteredRelationships, activePath]);

  const activeFilterNodeIds = useMemo(() => {
    if (layerFilter === 'all' && relTypeFilter === 'all' && evidenceFilter === 'all') {
      return new Set(dataset.entities.map((e) => e.id));
    }
    const ids = new Set<string>();
    for (const rel of filteredRelationships) {
      ids.add(rel.source);
      ids.add(rel.target);
    }
    if (layerFilter !== 'all') {
      for (const e of dataset.entities) {
        if (e.layers.includes(layerFilter)) ids.add(e.id);
      }
    }
    if (activePath) {
      for (const id of activePath.entityIds) ids.add(id);
    }
    return ids;
  }, [dataset.entities, filteredRelationships, layerFilter, relTypeFilter, evidenceFilter, activePath]);

  const visibleLinks = useMemo(() => {
    const allowedEdgeIds = new Set(filteredRelationships.map((r) => r.id));
    return layout.links.filter((link) => {
      if (activePath?.relationshipIds.has(link.id)) return true;
      if (!allowedEdgeIds.has(link.id)) return false;
      if (
        neighborhoodOnly &&
        (!neighborhoodSet.has(link.sourceId) || !neighborhoodSet.has(link.targetId))
      ) {
        return false;
      }
      return true;
    });
  }, [layout.links, filteredRelationships, neighborhoodOnly, neighborhoodSet, activePath]);

  const visibleNodes = useMemo(() => {
    return layout.nodes.filter((node) => {
      if (activePath?.entityIds.has(node.id)) return true;
      if (neighborhoodOnly && !neighborhoodSet.has(node.id)) return false;
      return activeFilterNodeIds.has(node.id);
    });
  }, [layout.nodes, neighborhoodOnly, neighborhoodSet, activeFilterNodeIds, activePath]);

  // Focused entity relationships
  const focusedEntity = entityMap.get(focusedId) ?? dataset.entities[0];
  const focusedConnections = useMemo(() => {
    if (!focusedEntity) return [];
    return dataset.relationships.filter(
      (r) => r.source === focusedEntity.id || r.target === focusedEntity.id,
    );
  }, [dataset.relationships, focusedEntity]);

  const comparison = useMemo(
    () => compareConcepts(dataset, compareIdA, compareIdB),
    [dataset, compareIdA, compareIdB],
  );

  const sortedEntities = useMemo(
    () =>
      [...dataset.entities].sort((a, b) =>
        (a.kilivila ?? a.name).localeCompare(b.kilivila ?? b.name),
      ),
    [dataset.entities],
  );

  const textualEntities = useMemo(() => {
    const q = textualQuery.trim().toLowerCase();
    return sortedEntities.filter((e) => {
      if (!activeFilterNodeIds.has(e.id)) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        (e.kilivila ?? '').toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q)
      );
    });
  }, [sortedEntities, activeFilterNodeIds, textualQuery]);

  const handleSelectGraphNode = (entityId: string, openDrawer = false) => {
    setFocusedId(entityId);
    onSelectEntity(entityId, { openDrawer });
  };

  const toggleExpandBranch = (entityId: string) => {
    setExpandedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(entityId)) {
        next.delete(entityId);
      } else {
        next.add(entityId);
      }
      return next;
    });
    if (!neighborhoodOnly) {
      setNeighborhoodOnly(true);
    }
  };

  const handlePickCuratedPair = (fromId: string, toId: string) => {
    setPathStartId(fromId);
    setPathEndId(toId);
    setSelectedPathIndex(0);
    setIsPathIlluminated(true);
    setRailTab('connect');
    setFocusedId(fromId);
  };

  const handleRailTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = railTab === 'connect' ? 'compare' : 'connect';
      setRailTab(next);
      const targetBtn = document.getElementById(`${uid}-tab-${next}`);
      targetBtn?.focus();
    }
  };

  const activeInspectNodeId = hoveredNodeId ?? focusedId;
  const activeCuratedPair = curatedPairs.find(
    (p) => p.fromId === pathStartId && p.toId === pathEndId,
  );

  return (
    <section className="cg-rel-root" aria-labelledby={`${uid}-heading`}>
      <div className="cg-rel-container">
        {/* Perspective Header */}
        <header className="cg-rel-header">
          <div className="cg-rel-title-group">
            <h1 id={`${uid}-heading`} className="cg-rel-title">
              The Web of Relations
            </h1>
            <p className="cg-rel-subtitle">
              Follow the connections around <em>{focusedEntity?.kilivila ?? focusedEntity?.name}</em>, or choose two things to connect.
            </p>
          </div>

          <div className="cg-rel-mode-actions" role="group" aria-label="Explorer display mode">
            <button
              type="button"
              className="cg-rel-mode-btn"
              aria-pressed={viewMode === 'graph'}
              onClick={() => setViewMode('graph')}
            >
              Living Coral Graph
            </button>
            <button
              type="button"
              className="cg-rel-mode-btn"
              aria-pressed={viewMode === 'textual'}
              onClick={() => setViewMode('textual')}
            >
              Textual Graph Explorer
            </button>
          </div>
        </header>

        <details className="graph-options"><summary>Graph filters</summary>
        <div className="cg-rel-filters" role="region" aria-label="Knowledge graph filters">
          <div className="cg-rel-filter-group">
            <span className="cg-rel-filter-label">Filter by Layer of Meaning</span>
            <div className="cg-rel-layer-pills" role="group" aria-label="Layer filter">
              <button
                type="button"
                className="cg-rel-pill"
                aria-pressed={layerFilter === 'all'}
                onClick={() => setLayerFilter('all')}
              >
                All layers
              </button>
              {ALL_LAYERS.map((layer) => (
                <button
                  key={layer}
                  type="button"
                  className="cg-rel-pill"
                  aria-pressed={layerFilter === layer}
                  onClick={() => setLayerFilter(layerFilter === layer ? 'all' : layer)}
                >
                  {LAYER_META[layer].label}
                </button>
              ))}
            </div>
          </div>

          <div className="cg-rel-filter-group">
            <label htmlFor={`${uid}-rel-type`} className="cg-rel-filter-label">
              Relationship Verb
            </label>
            <select
              id={`${uid}-rel-type`}
              className="cg-rel-select"
              value={relTypeFilter}
              onChange={(e) =>
                setRelTypeFilter(e.target.value as RelationshipType | 'all')
              }
            >
              <option value="all">All typed verbs ({dataset.relationships.length})</option>
              {ALL_RELATIONSHIP_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {RELATIONSHIP_META[rt].label}
                </option>
              ))}
            </select>
          </div>

          <div className="cg-rel-filter-group">
            <label htmlFor={`${uid}-evidence`} className="cg-rel-filter-label">
              Epistemological Layer
            </label>
            <select
              id={`${uid}-evidence`}
              className="cg-rel-select"
              value={evidenceFilter}
              onChange={(e) =>
                setEvidenceFilter(e.target.value as EvidenceCategory | 'all')
              }
            >
              <option value="all">All 6 evidence categories</option>
              {ALL_EVIDENCE_CATEGORIES.map((ec) => (
                <option key={ec} value={ec}>
                  {EVIDENCE_META[ec].label}
                </option>
              ))}
            </select>
          </div>

          <div className="cg-rel-filter-summary">
            <span>
              <strong>{visibleNodes.length}</strong> concepts ·{' '}
              <strong>{visibleLinks.length}</strong> filaments
            </span>
            {(layerFilter !== 'all' ||
              relTypeFilter !== 'all' ||
              evidenceFilter !== 'all' ||
              isPathIlluminated ||
              neighborhoodOnly) && (
              <button
                type="button"
                className="cg-rel-btn"
                onClick={() => {
                  setLayerFilter('all');
                  setRelTypeFilter('all');
                  setEvidenceFilter('all');
                  setIsPathIlluminated(false);
                  setNeighborhoodOnly(false);
                  setExpandedNodeIds(new Set());
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        </details>

        {/* Main Workbench */}
        {viewMode === 'graph' ? (
          <div className="cg-rel-workbench">
            {/* Left / Center Stage: Coral Colony SVG + Focused Node Strip */}
            <div className="cg-rel-stage-col">
              <div
                className="cg-rel-canvas-frame"
                role="region"
                aria-label="Interactive coral colony relationship map"
              >
                <div className="cg-rel-canvas-toolbar">
                  <div className="cg-rel-toolbar-left">
                    <button
                      type="button"
                      className="cg-rel-btn"
                      aria-pressed={neighborhoodOnly}
                      onClick={() => setNeighborhoodOnly((v) => !v)}
                    >
                      {neighborhoodOnly ? 'Show full coral colony' : 'Isolate focused branch'}
                    </button>
                    {focusedEntity && (
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() => toggleExpandBranch(focusedEntity.id)}
                      >
                        {expandedNodeIds.has(focusedEntity.id)
                          ? `Collapse ${focusedEntity.kilivila ?? focusedEntity.name} branch`
                          : `Expand ${focusedEntity.kilivila ?? focusedEntity.name} branch`}
                      </button>
                    )}
                    {isPathIlluminated && (
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() => setIsPathIlluminated(false)}
                      >
                        Clear illuminated path
                      </button>
                    )}
                  </div>

                  <div className="cg-rel-toolbar-right" role="group" aria-label="Zoom controls">
                    <button
                      type="button"
                      className="cg-rel-btn"
                      aria-label="Zoom in coral graph"
                      onClick={() => handleZoomStep(1.25)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="cg-rel-btn"
                      aria-label="Zoom out coral graph"
                      onClick={() => handleZoomStep(0.8)}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="cg-rel-btn"
                      onClick={handleZoomReset}
                    >
                      Reset view
                    </button>
                  </div>
                </div>

                <svg
                  ref={svgRef}
                  className="cg-rel-svg"
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  role="group"
                  aria-label="Living coral and root network of Trobriand garden relationships"
                >
                  <defs>
                    <radialGradient id={`${uid}-reef-halo`} cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#54B9B2" stopOpacity="0.16" />
                      <stop offset="65%" stopColor="#184248" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#102E32" stopOpacity="0" />
                    </radialGradient>
                    <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="3.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <g ref={zoomLayerRef}>
                    {/* Submarine Coral Atoll & Root Ring Contours */}
                    <g aria-hidden="true">
                      <ellipse
                        cx={layout.width / 2}
                        cy={layout.height / 2}
                        rx="460"
                        ry="305"
                        fill={`url(#${uid}-reef-halo)`}
                      />
                      <ellipse
                        cx={layout.width / 2}
                        cy={layout.height / 2}
                        rx="165"
                        ry="118"
                        fill="none"
                        stroke="#54B9B2"
                        strokeOpacity="0.12"
                        strokeDasharray="4 8"
                      />
                      <ellipse
                        cx={layout.width / 2}
                        cy={layout.height / 2}
                        rx="315"
                        ry="215"
                        fill="none"
                        stroke="#B6CB87"
                        strokeOpacity="0.1"
                        strokeDasharray="3 10"
                      />
                      <ellipse
                        cx={layout.width / 2}
                        cy={layout.height / 2}
                        rx="445"
                        ry="292"
                        fill="none"
                        stroke="#E8C879"
                        strokeOpacity="0.09"
                        strokeDasharray="2 12"
                      />
                      {/* Delicate decorative coral root tendrils */}
                      <path
                        d="M 540 360 C 440 310, 320 230, 195 160 M 320 230 C 280 275, 220 290, 155 295"
                        fill="none"
                        stroke="#54B9B2"
                        strokeOpacity="0.08"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M 540 360 C 640 305, 760 225, 895 165 M 760 225 C 805 265, 855 280, 925 275"
                        fill="none"
                        stroke="#E8C879"
                        strokeOpacity="0.08"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M 540 360 C 510 460, 455 555, 380 645 M 540 360 C 595 465, 670 555, 760 635"
                        fill="none"
                        stroke="#B6CB87"
                        strokeOpacity="0.08"
                        strokeWidth="2.2"
                      />
                      {/* Habitat zone watermarks */}
                      <text
                        x={layout.width / 2}
                        y="38"
                        textAnchor="middle"
                        fill="#A7C8C5"
                        fillOpacity="0.55"
                        fontSize="11"
                        letterSpacing="2.2"
                      >
                        KINSHIP · OBLIGATIONS · INTERPRETATIONS
                      </text>
                      <text
                        x="98"
                        y={layout.height - 24}
                        textAnchor="start"
                        fill="#A7C8C5"
                        fillOpacity="0.55"
                        fontSize="11"
                        letterSpacing="2"
                      >
                        PLACES · LANGUAGE
                      </text>
                      <text
                        x={layout.width - 98}
                        y={layout.height - 24}
                        textAnchor="end"
                        fill="#A7C8C5"
                        fillOpacity="0.55"
                        fontSize="11"
                        letterSpacing="2"
                      >
                        PRACTICES · RITUALS · SEASONS
                      </text>
                    </g>

                    {/* Organic Coral / Root Filaments */}
                    <g>
                      {visibleLinks.map((link) => {
                        const sNode = layout.nodeMap.get(link.sourceId);
                        const tNode = layout.nodeMap.get(link.targetId);
                        if (!sNode || !tNode) return null;

                        const geom = buildCoralFilamentPath(
                          sNode.x,
                          sNode.y,
                          tNode.x,
                          tNode.y,
                          link.id,
                          link.parallelIndex,
                          link.parallelTotal,
                        );

                        const relMeta = RELATIONSHIP_META[link.relationship.type];
                        const inActivePath = Boolean(
                          activePath?.relationshipIds.has(link.id),
                        );
                        const touchesActiveNode =
                          link.sourceId === activeInspectNodeId ||
                          link.targetId === activeInspectNodeId;
                        const isEdgeHovered = hoveredEdgeId === link.id;

                        let strokeOpacity = 0.28;
                        let strokeWidth = 1.35;
                        let strokeColor = relMeta.stroke;

                        if (activePath) {
                          if (inActivePath) {
                            strokeOpacity = 0.98;
                            strokeWidth = 3.4;
                            strokeColor = '#E8C879';
                          } else {
                            strokeOpacity = 0.09;
                            strokeWidth = 1.05;
                          }
                        } else if (isEdgeHovered || touchesActiveNode) {
                          strokeOpacity = 0.92;
                          strokeWidth = isEdgeHovered ? 2.9 : 2.25;
                        }

                        const showVerbPill =
                          inActivePath ||
                          isEdgeHovered ||
                          (!activePath && touchesActiveNode && focusedConnections.length <= 12);

                        const verbText = link.relationship.label || relMeta.label;

                        return (
                          <g
                            key={link.id}
                            onMouseEnter={() => setHoveredEdgeId(link.id)}
                            onMouseLeave={() => setHoveredEdgeId(null)}
                          >
                            {/* Outer luminous coral sheath when illuminated */}
                            {(inActivePath || isEdgeHovered) && (
                              <path
                                d={geom.d}
                                className="cg-rel-filament-path-glow"
                                stroke={inActivePath ? '#DD826D' : strokeColor}
                                strokeWidth={inActivePath ? 7.5 : 5.5}
                                strokeOpacity={inActivePath ? 0.42 : 0.26}
                              />
                            )}
                            <path
                              d={geom.d}
                              className="cg-rel-filament"
                              stroke={strokeColor}
                              strokeWidth={strokeWidth}
                              strokeOpacity={strokeOpacity}
                              strokeDasharray={relMeta.dashArray}
                            />
                            {showVerbPill && (
                              <g
                                transform={`translate(${geom.midX.toFixed(1)}, ${geom.midY.toFixed(1)})`}
                                pointerEvents="none"
                              >
                                <rect
                                  x={-(verbText.length * 3.2 + 8)}
                                  y="-9"
                                  width={verbText.length * 6.4 + 16}
                                  height="18"
                                  rx="9"
                                  fill={inActivePath ? '#2B1D1B' : '#0C2326'}
                                  fillOpacity="0.92"
                                  stroke={inActivePath ? '#E8C879' : strokeColor}
                                  strokeWidth="0.9"
                                />
                                <text
                                  x="0"
                                  y="3.5"
                                  textAnchor="middle"
                                  fill={inActivePath ? '#E8C879' : '#F1E9D6'}
                                  fontSize="9.5"
                                  fontWeight="600"
                                >
                                  {verbText}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {/* Coral Polyp & Botanical Nodes */}
                    <g>
                      {visibleNodes.map((node) => {
                        const meta = ENTITY_TYPE_META[node.entity.type];
                        const isFocused = node.id === focusedId;
                        const isHovered = node.id === hoveredNodeId;
                        const inPath = Boolean(activePath?.entityIds.has(node.id));
                        const isNeighbor = visibleLinks.some(
                          (l) =>
                            (l.sourceId === activeInspectNodeId && l.targetId === node.id) ||
                            (l.targetId === activeInspectNodeId && l.sourceId === node.id),
                        );

                        const dimmed =
                          activePath
                            ? !inPath
                            : Boolean(hoveredNodeId && !isHovered && !isNeighbor && !isFocused);

                        const showLabel =
                          inPath ||
                          isFocused ||
                          isHovered ||
                          isNeighbor ||
                          node.degree >= 5 ||
                          visibleNodes.length <= 26;

                        const displayTitle = node.entity.kilivila
                          ? node.entity.kilivila
                          : node.entity.name;

                        return (
                          <g
                            key={node.id}
                            data-entity-id={node.id}
                            className="cg-rel-svg-node"
                            transform={`translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`}
                            opacity={dimmed ? 0.25 : 1}
                            role="button"
                            tabIndex={0}
                            aria-label={`${node.entity.kilivila ? `${node.entity.kilivila} — ` : ''}${node.entity.name} (${meta.shortLabel})`}
                            onClick={() => handleSelectGraphNode(node.id, false)}
                            onDoubleClick={() => handleSelectGraphNode(node.id, true)}
                            onMouseEnter={() => setHoveredNodeId(node.id)}
                            onMouseLeave={() => setHoveredNodeId(null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSelectGraphNode(node.id, e.key === 'Enter');
                              }
                            }}
                          >
                            {(isFocused || inPath) && (
                              <circle
                                r={node.radius + 7}
                                fill="none"
                                stroke={inPath ? '#DD826D' : '#E8C879'}
                                strokeWidth="2"
                                strokeOpacity="0.85"
                                filter={`url(#${uid}-glow)`}
                              />
                            )}
                            <circle
                              r={node.radius}
                              fill={meta.fill}
                              stroke={inPath ? '#E8C879' : isFocused ? '#E8C879' : meta.accent}
                              strokeWidth={isFocused || inPath ? 2.4 : 1.5}
                            />
                            {renderNodeEmblem(
                              node.entity.type,
                              inPath || isFocused ? '#E8C879' : meta.accent,
                            )}
                            {showLabel && (
                              <g transform={`translate(0, ${node.radius + 13})`} pointerEvents="none">
                                <rect
                                  x={-(displayTitle.length * 3.3 + 7)}
                                  y="-9.5"
                                  width={displayTitle.length * 6.6 + 14}
                                  height="16"
                                  rx="6"
                                  fill="#0B2124"
                                  fillOpacity="0.86"
                                />
                                <text
                                  x="0"
                                  y="2"
                                  textAnchor="middle"
                                  fill={inPath || isFocused ? '#E8C879' : '#F1E9D6'}
                                  fontSize="10.5"
                                  fontWeight={isFocused || inPath ? '700' : '500'}
                                  fontStyle={node.entity.kilivila ? 'italic' : 'normal'}
                                >
                                  {displayTitle}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  </g>
                </svg>

                {/* Compact Legend */}
                <div className="cg-rel-canvas-legend" aria-label="Filament legend">
                  <span className="cg-rel-legend-item">
                    <span
                      className="cg-rel-legend-swatch"
                      style={{ background: '#B6CB87' }}
                    />
                    Cultivation &amp; precedence
                  </span>
                  <span className="cg-rel-legend-item">
                    <span
                      className="cg-rel-legend-swatch"
                      style={{ background: '#54B9B2' }}
                    />
                    Land access &amp; spatial anchoring
                  </span>
                  <span className="cg-rel-legend-item">
                    <span
                      className="cg-rel-legend-swatch"
                      style={{ background: '#DD826D' }}
                    />
                    Gifts, obligations &amp; illuminated paths
                  </span>
                  <span className="cg-rel-legend-item">
                    <span
                      className="cg-rel-legend-swatch"
                      style={{ background: '#E8C879' }}
                    />
                    Ritual &amp; theoretical interpretation
                  </span>
                  <span className="cg-rel-legend-item">
                    <span
                      className="cg-rel-legend-swatch"
                      style={{
                        background:
                          'repeating-linear-gradient(90deg, #F29B86 0 4px, transparent 4px 7px)',
                      }}
                    />
                    Disputed by later scholarship
                  </span>
                </div>
              </div>

              {/* Focused Entity Context & Return Card */}
              {focusedEntity && (
                <article
                  className="cg-rel-focus-card"
                  aria-label={`Selected concept: ${focusedEntity.name}`}
                >
                  <div className="cg-rel-focus-art">
                    <BotanicalArt name={focusedEntity.illustration} size={62} />
                  </div>
                  <div className="cg-rel-focus-body">
                    <div className="cg-rel-focus-header">
                      {focusedEntity.kilivila && (
                        <span className="cg-rel-focus-kilivila">
                          {focusedEntity.kilivila}
                        </span>
                      )}
                      <h2 className="cg-rel-focus-name">{focusedEntity.name}</h2>
                      <span className="cg-rel-badge">
                        {ENTITY_TYPE_META[focusedEntity.type].shortLabel}
                      </span>
                      <span className="cg-rel-badge">
                        {EVIDENCE_META[focusedEntity.evidenceCategory].label}
                      </span>
                      <span className="cg-rel-badge">
                        {focusedConnections.length} documented filaments
                      </span>
                    </div>

                    <p className="cg-rel-focus-summary">{focusedEntity.summary}</p>

                    <div className="cg-rel-focus-actions">
                      <button
                        type="button"
                        className="cg-rel-btn cg-rel-btn-accent"
                        onClick={() => onSelectEntity(focusedEntity.id, { openDrawer: true })}
                      >
                        Inspect full folio
                      </button>
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() => {
                          setPathStartId(focusedEntity.id);
                          setIsPathIlluminated(true);
                          setRailTab('connect');
                        }}
                      >
                        Trace path from here
                      </button>
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() =>
                          onNavigate('garden', { entityId: focusedEntity.id })
                        }
                      >
                        Return to Living Garden
                      </button>
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() =>
                          onNavigate('year', { entityId: focusedEntity.id })
                        }
                      >
                        Turning Year
                      </button>
                      <button
                        type="button"
                        className="cg-rel-btn"
                        onClick={() =>
                          onNavigate('words', { entityId: focusedEntity.id })
                        }
                      >
                        Words &amp; Worlds
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>

            {/* Right Workbench Rail: Connect Two Things & Compare Two Concepts */}
            <aside className="cg-rel-rail" aria-label="Pathfinder and concept comparison">
              <div
                className="cg-rel-rail-tabs"
                role="tablist"
                aria-label="Relationship analysis modes"
              >
                <button
                  type="button"
                  role="tab"
                  id={`${uid}-tab-connect`}
                  className="cg-rel-tab"
                  aria-selected={railTab === 'connect'}
                  aria-controls={`${uid}-panel-connect`}
                  tabIndex={railTab === 'connect' ? 0 : -1}
                  onClick={() => setRailTab('connect')}
                  onKeyDown={handleRailTabKeyDown}
                >
                  Connect Two Things
                </button>
                <button
                  type="button"
                  role="tab"
                  id={`${uid}-tab-compare`}
                  className="cg-rel-tab"
                  aria-selected={railTab === 'compare'}
                  aria-controls={`${uid}-panel-compare`}
                  tabIndex={railTab === 'compare' ? 0 : -1}
                  onClick={() => setRailTab('compare')}
                  onKeyDown={handleRailTabKeyDown}
                >
                  Compare Two Concepts
                </button>
              </div>

              <div
                role="tabpanel"
                id={`${uid}-panel-connect`}
                aria-labelledby={`${uid}-tab-connect`}
                hidden={railTab !== 'connect'}
                className="cg-rel-rail-panel"
              >
                {railTab === 'connect' && (
                  <>
                  <p className="cg-rel-panel-intro">
                    Select any two seemingly distant elements — an implement, a storehouse, a
                    kinship rule, or a linguistic theory — to illuminate documented chains of
                    association across the garden world.
                  </p>

                  {/* Curated Intriguing Pairs */}
                  <div className="cg-rel-filter-group">
                    <span className="cg-rel-filter-label">Curated Intriguing Questions</span>
                    <div className="cg-rel-pair-grid">
                      {curatedPairs.map((pair) => {
                        const isActivePair =
                          isPathIlluminated &&
                          pathStartId === pair.fromId &&
                          pathEndId === pair.toId;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            className="cg-rel-pair-chip"
                            data-active={isActivePair ? 'true' : 'false'}
                            onClick={() => handlePickCuratedPair(pair.fromId, pair.toId)}
                          >
                            <span className="cg-rel-pair-chip-title">{pair.label}</span>
                            <span className="cg-rel-pair-chip-sub">{pair.subtitle}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Arbitrary Entity Selectors */}
                  <div className="cg-rel-selectors-row">
                    <div className="cg-rel-filter-group">
                      <label htmlFor={`${uid}-path-from`} className="cg-rel-filter-label">
                        First Concept
                      </label>
                      <select
                        id={`${uid}-path-from`}
                        className="cg-rel-select"
                        value={pathStartId}
                        onChange={(e) => {
                          setPathStartId(e.target.value);
                          setSelectedPathIndex(0);
                          setIsPathIlluminated(true);
                        }}
                      >
                        {sortedEntities.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.kilivila ? `${ent.kilivila} — ${ent.name}` : ent.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      className="cg-rel-btn"
                      aria-label="Swap starting and destination concepts"
                      onClick={() => {
                        setPathStartId(pathEndId);
                        setPathEndId(pathStartId);
                        setSelectedPathIndex(0);
                        setIsPathIlluminated(true);
                      }}
                    >
                      ⇄
                    </button>

                    <div className="cg-rel-filter-group">
                      <label htmlFor={`${uid}-path-to`} className="cg-rel-filter-label">
                        Second Concept
                      </label>
                      <select
                        id={`${uid}-path-to`}
                        className="cg-rel-select"
                        value={pathEndId}
                        onChange={(e) => {
                          setPathEndId(e.target.value);
                          setSelectedPathIndex(0);
                          setIsPathIlluminated(true);
                        }}
                      >
                        {sortedEntities.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.kilivila ? `${ent.kilivila} — ${ent.name}` : ent.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!isPathIlluminated && (
                    <button
                      type="button"
                      className="cg-rel-btn cg-rel-btn-accent"
                      onClick={() => setIsPathIlluminated(true)}
                    >
                      Illuminate connecting coral path ({discoveredPaths[0]?.steps.length ?? 0}{' '}
                      steps)
                    </button>
                  )}

                  {/* Explicit SPEC 11 Epistemological Caution */}
                  <div className="cg-rel-caution-box" role="note">
                    <strong>Interpretive note:</strong> Graph paths represent chains of{' '}
                    <strong>documented ethnographic associations</strong> across source passages
                    and scholarship — they reveal how practices and institutions interlock, and
                    should <strong>not</strong> be read automatically as direct causal
                    relationships.
                  </div>

                  {activeCuratedPair && isPathIlluminated && (
                    <div className="cg-rel-caution-box">
                      <strong>Why this connection matters:</strong>{' '}
                      {activeCuratedPair.whyItMatters}
                    </div>
                  )}

                  {/* Path Selector & Step-by-Step Trail */}
                  {pathStartId === pathEndId ? (
                    <p className="cg-rel-panel-intro">
                      Choose two distinct concepts above to trace the filaments connecting them.
                    </p>
                  ) : discoveredPaths.length === 0 ? (
                    <p className="cg-rel-panel-intro">
                      No documented chain within 6 steps connects these two concepts in the
                      current verified corpus.
                    </p>
                  ) : (
                    <>
                      {discoveredPaths.length > 1 && (
                        <div
                          className="cg-rel-path-variants"
                          role="group"
                          aria-label="Discovered connecting pathways"
                        >
                          {discoveredPaths.map((p, idx) => (
                            <button
                              key={p.id}
                              type="button"
                              className="cg-rel-pill"
                              aria-pressed={
                                isPathIlluminated && selectedPathIndex === idx
                              }
                              onClick={() => {
                                setSelectedPathIndex(idx);
                                setIsPathIlluminated(true);
                              }}
                            >
                              Path {idx + 1} ({p.steps.length}{' '}
                              {p.steps.length === 1 ? 'link' : 'links'})
                            </button>
                          ))}
                        </div>
                      )}

                      {(() => {
                        const displayPath =
                          discoveredPaths[
                            Math.min(selectedPathIndex, discoveredPaths.length - 1)
                          ];
                        if (!displayPath) return null;
                        return (
                          <ol className="cg-rel-step-list" aria-label="Documented path steps">
                            {displayPath.steps.map((step, sIdx) => (
                              <li key={`${step.relationship.id}-${sIdx}`} className="cg-rel-step-card">
                                <div className="cg-rel-step-header">
                                  <span className="cg-rel-badge">Step {sIdx + 1}</span>
                                  <button
                                    type="button"
                                    className="cg-rel-step-node-btn"
                                    onClick={() => handleSelectGraphNode(step.from.id, true)}
                                  >
                                    {step.from.kilivila ?? step.from.name}
                                  </button>
                                  <span className="cg-rel-step-verb">{step.verbLabel}</span>
                                  <button
                                    type="button"
                                    className="cg-rel-step-node-btn"
                                    onClick={() => handleSelectGraphNode(step.to.id, true)}
                                  >
                                    {step.to.kilivila ?? step.to.name}
                                  </button>
                                </div>

                                <p className="cg-rel-step-expl">
                                  {step.relationship.explanation}
                                </p>

                                {step.relationship.uncertaintyNote && (
                                  <p className="cg-rel-step-expl">
                                    <em>Note on variation / debate:</em>{' '}
                                    {step.relationship.uncertaintyNote}
                                  </p>
                                )}

                                <div className="cg-rel-step-meta">
                                  <span className="cg-rel-badge">
                                    {EVIDENCE_META[step.relationship.evidenceCategory].label}
                                  </span>
                                  {step.relationship.passageIds.map((pid) => {
                                    const p = passageMap.get(pid);
                                    return (
                                      <button
                                        key={pid}
                                        type="button"
                                        className="cg-rel-cite-btn"
                                        onClick={() => onInspectPassage(pid)}
                                      >
                                        {p
                                          ? `${p.volume ? `Vol. ${p.volume === 1 ? 'I' : 'II'}` : p.author} (${p.pages})`
                                          : pid}
                                      </button>
                                    );
                                  })}
                                </div>
                              </li>
                            ))}
                          </ol>
                        );
                      })()}
                    </>
                  )}
                  </>
                )}
              </div>

              <div
                role="tabpanel"
                id={`${uid}-panel-compare`}
                aria-labelledby={`${uid}-tab-compare`}
                hidden={railTab !== 'compare'}
                className="cg-rel-rail-panel"
              >
                {railTab === 'compare' && (
                  <>
                  <p className="cg-rel-panel-intro">
                    Place any two concepts side by side to inspect shared neighbors, contrasting
                    roles in garden life, and overlapping textual evidence.
                  </p>

                  <div className="cg-rel-compare-cards">
                    <div className="cg-rel-filter-group">
                      <label htmlFor={`${uid}-cmp-a`} className="cg-rel-filter-label">
                        Concept A
                      </label>
                      <select
                        id={`${uid}-cmp-a`}
                        className="cg-rel-select"
                        value={compareIdA}
                        onChange={(e) => setCompareIdA(e.target.value)}
                      >
                        {sortedEntities.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.kilivila ? `${ent.kilivila} — ${ent.name}` : ent.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="cg-rel-filter-group">
                      <label htmlFor={`${uid}-cmp-b`} className="cg-rel-filter-label">
                        Concept B
                      </label>
                      <select
                        id={`${uid}-cmp-b`}
                        className="cg-rel-select"
                        value={compareIdB}
                        onChange={(e) => setCompareIdB(e.target.value)}
                      >
                        {sortedEntities.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.kilivila ? `${ent.kilivila} — ${ent.name}` : ent.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {comparison && (
                    <>
                      <div className="cg-rel-compare-cards">
                        {[comparison.entityA, comparison.entityB].map((ent) => (
                          <div key={ent.id} className="cg-rel-compare-mini">
                            <div className="cg-rel-compare-art">
                              <BotanicalArt name={ent.illustration} size={40} />
                            </div>
                            <strong>{ent.kilivila ?? ent.name}</strong>
                            <span className="cg-rel-pair-chip-sub">{ent.name}</span>
                            <span className="cg-rel-badge">
                              {ENTITY_TYPE_META[ent.type].shortLabel}
                            </span>
                            <p className="cg-rel-step-expl">{ent.summary}</p>
                            <button
                              type="button"
                              className="cg-rel-btn"
                              onClick={() => handleSelectGraphNode(ent.id, true)}
                            >
                              Open folio
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="cg-rel-compare-section">
                        <h3 className="cg-rel-compare-heading">
                          Direct Links ({comparison.directLinks.length})
                        </h3>
                        {comparison.directLinks.length > 0 ? (
                          comparison.directLinks.map((rel) => (
                            <p key={rel.id} className="cg-rel-step-expl">
                              <strong>{rel.label || RELATIONSHIP_META[rel.type].label}:</strong>{' '}
                              {rel.explanation}
                            </p>
                          ))
                        ) : (
                          <p className="cg-rel-step-expl">
                            Not directly linked by a single edge.{' '}
                            {comparison.shortestPath
                              ? `Connected via a ${comparison.shortestPath.steps.length}-step documented trail.`
                              : ''}
                          </p>
                        )}
                        {compareIdA !== compareIdB && (
                          <button
                            type="button"
                            className="cg-rel-btn cg-rel-btn-accent"
                            onClick={() => handlePickCuratedPair(compareIdA, compareIdB)}
                          >
                            Illuminate path between these two
                          </button>
                        )}
                      </div>

                      <div className="cg-rel-compare-section">
                        <h3 className="cg-rel-compare-heading">
                          Shared Neighbors ({comparison.sharedNeighbors.length})
                        </h3>
                        {comparison.sharedNeighbors.length > 0 ? (
                          <ul className="cg-rel-edge-sublist">
                            {comparison.sharedNeighbors.map((item) => (
                              <li key={item.neighbor.id}>
                                <button
                                  type="button"
                                  className="cg-rel-step-node-btn"
                                  onClick={() => handleSelectGraphNode(item.neighbor.id, true)}
                                >
                                  {item.neighbor.kilivila ?? item.neighbor.name}
                                </button>{' '}
                                <span className="cg-rel-pair-chip-sub">
                                  ({item.neighbor.name})
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="cg-rel-step-expl">
                            These two concepts inhabit distinct neighborhoods with no immediate
                            shared neighbor.
                          </p>
                        )}
                      </div>

                      <div className="cg-rel-compare-section">
                        <h3 className="cg-rel-compare-heading">Layers &amp; Evidence</h3>
                        <p className="cg-rel-step-expl">
                          <strong>Shared layers:</strong>{' '}
                          {comparison.sharedLayers.length > 0
                            ? comparison.sharedLayers.map((l) => LAYER_META[l].label).join(', ')
                            : 'None — they bridge distinct layers of social reality'}
                        </p>
                        {comparison.sharedPassageIds.length > 0 && (
                          <div className="cg-rel-step-meta">
                            <span className="cg-rel-pair-chip-sub">Shared sources:</span>
                            {comparison.sharedPassageIds.map((pid) => (
                              <button
                                key={pid}
                                type="button"
                                className="cg-rel-cite-btn"
                                onClick={() => onInspectPassage(pid)}
                              >
                                {pid}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  </>
                )}
              </div>
            </aside>
          </div>
        ) : (
          /* Accessible Textual Graph Explorer (WCAG 2.2 AA Equivalent) */
          <div
            className="cg-rel-textual"
            role="region"
            aria-label="Accessible textual knowledge graph explorer"
          >
            <div className="cg-rel-textual-controls">
              <div className="cg-rel-filter-group" style={{ flex: '1 1 280px' }}>
                <label htmlFor={`${uid}-textual-search`} className="cg-rel-filter-label">
                  Filter Concepts by Name or Kilivila Term
                </label>
                <input
                  id={`${uid}-textual-search`}
                  type="search"
                  className="cg-rel-input"
                  placeholder="e.g. taytu, urigubu, bwayma, towosi…"
                  value={textualQuery}
                  onChange={(e) => setTextualQuery(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="cg-rel-btn"
                onClick={() => setViewMode('graph')}
              >
                Return to visual coral graph
              </button>
            </div>

            <div
              className="cg-rel-table-wrap"
              role="region"
              aria-label="Verified entities and relationships table"
              tabIndex={0}
            >
              <table className="cg-rel-table">
                <caption>
                  Verified Entities &amp; Typed Ethnographic Relationships (
                  {textualEntities.length} entities shown)
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Concept &amp; Kilivila Term</th>
                    <th scope="col">Category &amp; Layers</th>
                    <th scope="col">Summary</th>
                    <th scope="col">Documented Relationships &amp; Sources</th>
                  </tr>
                </thead>
                <tbody>
                  {textualEntities.map((entity) => {
                    const rels: AtlasRelationship[] = filteredRelationships.filter(
                      (r) => r.source === entity.id || r.target === entity.id,
                    );
                    return (
                      <tr key={entity.id}>
                        <th scope="row">
                          <div>
                            <button
                              type="button"
                              className="cg-rel-step-node-btn"
                              onClick={() => onSelectEntity(entity.id, { openDrawer: true })}
                            >
                              {entity.kilivila
                                ? `${entity.kilivila} — ${entity.name}`
                                : entity.name}
                            </button>
                          </div>
                        </th>
                        <td>
                          <div className="cg-rel-step-meta">
                            <span className="cg-rel-badge">
                              {ENTITY_TYPE_META[entity.type].shortLabel}
                            </span>
                            {entity.layers.map((l) => (
                              <span key={l} className="cg-rel-badge">
                                {LAYER_META[l].label}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>{entity.summary}</td>
                        <td>
                          <ul className="cg-rel-edge-sublist">
                            {rels.map((rel) => {
                              const isOutgoing = rel.source === entity.id;
                              const otherId = isOutgoing ? rel.target : rel.source;
                              const other = entityMap.get(otherId);
                              const verb = isOutgoing
                                ? rel.label || RELATIONSHIP_META[rel.type].label
                                : RELATIONSHIP_META[rel.type].inverseLabel;
                              return (
                                <li key={rel.id}>
                                  <strong>{verb}</strong>{' '}
                                  <button
                                    type="button"
                                    className="cg-rel-step-node-btn"
                                    onClick={() =>
                                      onSelectEntity(otherId, { openDrawer: true })
                                    }
                                  >
                                    {other ? other.kilivila ?? other.name : otherId}
                                  </button>
                                  : {rel.explanation}{' '}
                                  {rel.passageIds[0] && (
                                    <button
                                      type="button"
                                      className="cg-rel-cite-btn"
                                      onClick={() => onInspectPassage(rel.passageIds[0])}
                                    >
                                      Source
                                    </button>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

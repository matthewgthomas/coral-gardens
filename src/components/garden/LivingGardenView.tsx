import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type JSX,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import type {
  AtlasEntity,
  AtlasRelationship,
  AtlasViewProps,
  GardenHotspot,
  GardenZone,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { GardenBaseLandscape } from './GardenBaseLandscape';
import {
  GardenLayerOverlays,
  type SpatialConnectionThread,
} from './GardenLayerOverlays';
import {
  computeLayerSynthesis,
  formatRelationshipVerb,
  GARDEN_ZONES,
  LAYER_DEFINITIONS,
  SEASONAL_PALETTES,
} from './gardenConfig';
import { TextualLandscapeExplorer } from './TextualLandscapeExplorer';
import './LivingGardenView.css';

type GardenViewMode = 'map' | 'split' | 'textual';

const FIRST_DISCOVERY_PRIORITY = [
  'urigubu',
  'bwayma',
  'baleko',
  'towosi',
  'kavatam',
  'yagogu',
  'kalimomyo',
];

function clampPan(
  scale: number,
  tx: number,
  ty: number
): { scale: number; tx: number; ty: number } {
  const s = Math.max(1, Math.min(2.6, Number.isFinite(scale) ? scale : 1));
  const minTx = 1000 - 1000 * s;
  const minTy = 680 - 680 * s;
  return {
    scale: s,
    tx: Math.min(0, Math.max(minTx, tx)),
    ty: Math.min(0, Math.max(minTy, ty)),
  };
}

export function LivingGardenView(props: AtlasViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    activeLayers,
    activeSeasonId,
    firstDiscoveryActive,
    onSelectEntity,
    onNavigate,
    onToggleLayer,
    onSelectSeason,
    onInspectPassage,
    onCompleteFirstDiscovery,
  } = props;

  const [viewMode, setViewMode] = useState<GardenViewMode>('map');
  const [showReconstructionLegend, setShowReconstructionLegend] =
    useState<boolean>(false);
  const [manualFirstDiscovery, setManualFirstDiscovery] =
    useState<boolean>(false);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [activeZonePreset, setActiveZonePreset] = useState<GardenZone | 'all'>(
    'all'
  );
  const [viewport, setViewport] = useState<{
    scale: number;
    tx: number;
    ty: number;
  }>({ scale: 1, tx: 0, ty: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startTx: number;
    startTy: number;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const hotspotRefs = useRef<(SVGGElement | null)[]>([]);

  const effectiveFirstDiscovery =
    Boolean(firstDiscoveryActive) || manualFirstDiscovery;

  // Entity & Hotspot lookup maps
  const entityMap = useMemo(() => {
    const m = new Map<string, AtlasEntity>();
    for (const ent of dataset.entities) {
      m.set(ent.id, ent);
    }
    return m;
  }, [dataset.entities]);

  const sortedHotspots = useMemo(
    () => [...dataset.hotspots].sort((a, b) => a.x - b.x || a.y - b.y),
    [dataset.hotspots]
  );

  const hotspotByEntityId = useMemo(() => {
    const m = new Map<string, GardenHotspot>();
    for (const hs of sortedHotspots) {
      if (!m.has(hs.entityId)) {
        m.set(hs.entityId, hs);
      }
    }
    return m;
  }, [sortedHotspots]);

  // Active Kiriwinian agricultural calendar phase & seasonal palette
  const activePhase = useMemo(() => {
    return (
      dataset.calendar.find((phase) => phase.id === activeSeasonId) ??
      dataset.calendar[0]
    );
  }, [dataset.calendar, activeSeasonId]);

  const seasonalPalette =
    SEASONAL_PALETTES[activePhase?.gardenVisualState ?? 'growing'] ??
    SEASONAL_PALETTES.growing;

  // Combinable Layer counts & synthesis
  const matchingHotspotCount = useMemo(() => {
    if (activeLayers.length === 0) return sortedHotspots.length;
    return sortedHotspots.filter((h) =>
      h.layers.some((l) => activeLayers.includes(l))
    ).length;
  }, [sortedHotspots, activeLayers]);

  const matchingRelationCount = useMemo(() => {
    if (activeLayers.length === 0) return dataset.relationships.length;
    return dataset.relationships.filter((r) =>
      r.layers.some((l) => activeLayers.includes(l))
    ).length;
  }, [dataset.relationships, activeLayers]);

  const layerSynthesis = useMemo(
    () =>
      computeLayerSynthesis(
        activeLayers,
        matchingHotspotCount,
        matchingRelationCount
      ),
    [activeLayers, matchingHotspotCount, matchingRelationCount]
  );

  // Selected entity (or taytu during step 2 of First Discovery) & its relationships
  const selectedEntity = selectedEntityId
    ? entityMap.get(selectedEntityId) ?? null
    : null;

  const activeEntityRelationships = useMemo(() => {
    const focusId = selectedEntityId;
    if (!focusId) return [];
    const edges = dataset.relationships.filter(
      (r) => r.source === focusId || r.target === focusId
    );
    return edges.sort((a, b) => {
      const peerA = a.source === focusId ? a.target : a.source;
      const peerB = b.source === focusId ? b.target : b.source;
      const prioA = FIRST_DISCOVERY_PRIORITY.indexOf(peerA);
      const prioB = FIRST_DISCOVERY_PRIORITY.indexOf(peerB);
      if (prioA !== -1 || prioB !== -1) {
        return (prioA === -1 ? 99 : prioA) - (prioB === -1 ? 99 : prioB);
      }
      const hasHsA = hotspotByEntityId.has(peerA) ? 0 : 1;
      const hasHsB = hotspotByEntityId.has(peerB) ? 0 : 1;
      return hasHsA - hasHsB;
    });
  }, [dataset.relationships, selectedEntityId, hotspotByEntityId]);

  // Spatial Bezier connection threads drawn directly across the SVG landscape
  const spatialConnectionThreads = useMemo((): SpatialConnectionThread[] => {
    const anchorId = selectedEntityId;
    if (!anchorId) return [];
    const fromHotspot = hotspotByEntityId.get(anchorId);
    if (!fromHotspot) return [];

    const threads: SpatialConnectionThread[] = [];
    const seenPeers = new Set<string>();

    for (const rel of activeEntityRelationships) {
      const peerId = rel.source === anchorId ? rel.target : rel.source;
      if (seenPeers.has(peerId)) continue;
      const toHotspot = hotspotByEntityId.get(peerId);
      if (!toHotspot) continue;
      seenPeers.add(peerId);
      threads.push({
        relationship: rel,
        fromHotspot,
        toHotspot,
        targetEntity: entityMap.get(peerId),
        verbLabel: formatRelationshipVerb(rel.type, rel.label),
      });
      if (threads.length >= 6) break;
    }
    return threads;
  }, [
    selectedEntityId,
    hotspotByEntityId,
    activeEntityRelationships,
    entityMap,
  ]);

  // First Discovery key social threads from taytu
  const taytuGuidedEdges = useMemo((): {
    rel: AtlasRelationship;
    peerId: string;
    peerName: string;
    verb: string;
  }[] => {
    const raw = dataset.relationships.filter(
      (r) => r.source === 'taytu' || r.target === 'taytu'
    );
    const ranked = [...raw].sort((a, b) => {
      const pA = a.source === 'taytu' ? a.target : a.source;
      const pB = b.source === 'taytu' ? b.target : b.source;
      const iA = FIRST_DISCOVERY_PRIORITY.indexOf(pA);
      const iB = FIRST_DISCOVERY_PRIORITY.indexOf(pB);
      return (iA === -1 ? 99 : iA) - (iB === -1 ? 99 : iB);
    });

    const seen = new Set<string>();
    const out: {
      rel: AtlasRelationship;
      peerId: string;
      peerName: string;
      verb: string;
    }[] = [];
    for (const rel of ranked) {
      const peerId = rel.source === 'taytu' ? rel.target : rel.source;
      if (seen.has(peerId)) continue;
      seen.add(peerId);
      const peer = entityMap.get(peerId);
      out.push({
        rel,
        peerId,
        peerName: peer?.kilivila ?? peer?.name ?? peerId,
        verb: formatRelationshipVerb(rel.type, rel.label),
      });
      if (out.length >= 4) break;
    }
    return out;
  }, [dataset.relationships, entityMap]);

  // Hotspot & Thread selection handler
  const handleSelectFromGarden = useCallback(
    (entityId: string, viaThread = false) => {
      onSelectEntity(entityId, { openDrawer: true });
      if (
        effectiveFirstDiscovery &&
        (viaThread || (selectedEntityId === 'taytu' && entityId !== 'taytu'))
      ) {
        setManualFirstDiscovery(false);
        onCompleteFirstDiscovery?.();
      }
    },
    [
      onSelectEntity,
      effectiveFirstDiscovery,
      selectedEntityId,
      onCompleteFirstDiscovery,
    ]
  );

  // Zoom & Zone preset controls
  const handleZoomBy = useCallback((delta: number) => {
    setActiveZonePreset('all');
    setViewport((prev) => {
      const nextScale = Math.max(1, Math.min(2.6, prev.scale + delta));
      const ratio = nextScale / prev.scale;
      const nextTx = 500 - (500 - prev.tx) * ratio;
      const nextTy = 340 - (340 - prev.ty) * ratio;
      return clampPan(nextScale, nextTx, nextTy);
    });
  }, []);

  const handleResetZoom = useCallback(() => {
    setActiveZonePreset('all');
    setViewport({ scale: 1, tx: 0, ty: 0 });
  }, []);

  const handleJumpZone = useCallback((zoneId: GardenZone | 'all') => {
    setActiveZonePreset(zoneId);
    if (zoneId === 'all') {
      setViewport({ scale: 1, tx: 0, ty: 0 });
      return;
    }
    const z = GARDEN_ZONES.find((item) => item.id === zoneId);
    if (z) {
      setViewport(
        clampPan(z.zoomTarget.scale, z.zoomTarget.tx, z.zoomTarget.ty)
      );
    }
  }, []);

  // Wheel zoom inside SVG when Ctrl/Meta is held or already zoomed in
  const handleWheel = useCallback((e: ReactWheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const rect = svgRef.current?.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    setActiveZonePreset('all');
    setViewport((prev) => {
      const nextScale = Math.max(1, Math.min(2.6, prev.scale * factor));
      if (!rect || rect.width === 0 || rect.height === 0) {
        return clampPan(nextScale, prev.tx, prev.ty);
      }
      const svgX = ((e.clientX - rect.left) / rect.width) * 1000;
      const svgY = ((e.clientY - rect.top) / rect.height) * 680;
      const ratio = nextScale / prev.scale;
      const nextTx = svgX - (svgX - prev.tx) * ratio;
      const nextTy = svgY - (svgY - prev.ty) * ratio;
      return clampPan(nextScale, nextTx, nextTy);
    });
  }, []);

  // Pointer drag pan
  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as Element | null)?.closest('[role="button"]')) {
        return;
      }
      if (viewport.scale <= 1.01) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragStateRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTx: viewport.tx,
        startTy: viewport.ty,
      };
    },
    [viewport.scale, viewport.tx, viewport.ty]
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      const dxSvg = ((e.clientX - drag.startClientX) / rect.width) * 1000;
      const dySvg = ((e.clientY - drag.startClientY) / rect.height) * 680;
      setViewport((prev) =>
        clampPan(prev.scale, drag.startTx + dxSvg, drag.startTy + dySvg)
      );
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (dragStateRef.current?.pointerId === e.pointerId) {
        dragStateRef.current = null;
        setIsDragging(false);
      }
    },
    []
  );

  // Keyboard arrow cycling across hotspots
  const registerHotspotRef = useCallback(
    (index: number, el: SVGGElement | null) => {
      hotspotRefs.current[index] = el;
    },
    []
  );

  const handleFocusStepHotspot = useCallback(
    (currentIndex: number, delta: number) => {
      if (sortedHotspots.length === 0) return;
      const nextIndex =
        (currentIndex + delta + sortedHotspots.length) % sortedHotspots.length;
      hotspotRefs.current[nextIndex]?.focus();
    },
    [sortedHotspots.length]
  );

  const handleClearAllLayers = useCallback(() => {
    for (const l of activeLayers) {
      onToggleLayer(l);
    }
  }, [activeLayers, onToggleLayer]);

  return (
    <div className="cg-living-garden">
      {/* ================================================================= */}
      {/* TOP BAR: TITLE, RECONSTRUCTION FRAMING, SEASON & VIEW SWITCHER    */}
      {/* ================================================================= */}
      <header className="cg-garden-topbar">
        <div className="cg-garden-title-group">
          <div className="cg-title-row">
            <h1 className="cg-garden-heading">The Living Garden</h1>
            <span className="cg-garden-kiriwina-sub kilivila-term">
              Omarakana · Buyagu · Baku
            </span>
            <button
              type="button"
              className="cg-garden-Recon-btn"
              aria-expanded={showReconstructionLegend}
              onClick={() => setShowReconstructionLegend((v) => !v)}
            >
              <span>Illustrative Reconstruction</span>
              <span aria-hidden="true">
                {showReconstructionLegend ? '▴' : '▾'}
              </span>
            </button>
          </div>
        </div>

        <div className="cg-garden-controls-right">
          {activePhase && (
            <div className="cg-season-control">
              <label htmlFor="cg-garden-season-select" className="cg-season-label">
                Season:
              </label>
              <select
                id="cg-garden-season-select"
                className="cg-season-select"
                value={activePhase.id}
                onChange={(e) => onSelectSeason(e.target.value)}
              >
                {dataset.calendar.map((phase) => (
                  <option key={phase.id} value={phase.id}>
                    {phase.kilivila} — {phase.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="cg-year-jump-btn"
                onClick={() =>
                  onNavigate('year', { seasonId: activePhase.id })
                }
              >
                Turning Year →
              </button>
            </div>
          )}

          {!effectiveFirstDiscovery && (
            <button
              type="button"
              className="cg-year-jump-btn"
              onClick={() => {
                setManualFirstDiscovery(true);
                setViewMode('map');
              }}
            >
              First Discovery
            </button>
          )}

          <div
            className="cg-viewmode-group"
            role="group"
            aria-label="Garden presentation mode"
          >
            <button
              type="button"
              className="cg-viewmode-btn"
              aria-pressed={viewMode === 'map'}
              onClick={() => setViewMode('map')}
            >
              Illustrated Map
            </button>
            <button
              type="button"
              className="cg-viewmode-btn"
              aria-pressed={viewMode === 'split'}
              onClick={() => setViewMode('split')}
            >
              Split View
            </button>
            <button
              type="button"
              className="cg-viewmode-btn"
              aria-pressed={viewMode === 'textual'}
              onClick={() => setViewMode('textual')}
            >
              Textual Explorer
            </button>
          </div>
        </div>
      </header>

      {/* Expandable Cartographic & Historical Legend (SPEC 8.1 & 17) */}
      {showReconstructionLegend && (
        <section
          className="cg-reconstruction-drawer"
          aria-label="Cartographic and historical basis"
        >
          <div>
            <strong>Documented Ethnographic Layout (1915–1918):</strong>{' '}
            Omarakana’s concentric inner ring of open-log{' '}
            <em className="kilivila-term">bwayma</em> yam storehouses, outer
            ring of family dwellings, central{' '}
            <em className="kilivila-term">baku</em> plaza, and fenced{' '}
            <em className="kilivila-term">buyagu</em> plot subdivisions (
            <em className="kilivila-term">baleko</em>,{' '}
            <em className="kilivila-term">gubwatala</em>,{' '}
            <em className="kilivila-term">kamkokola</em>) follow Malinowski’s
            1935 plans and diagrams (Vol. I, Figs. 2–5).
          </div>
          <div>
            <strong>Schematic Artistic Synthesis:</strong> To let visitors trace
            connections across ecological and social zones in one frame, this
            panorama compresses the western coral lagoon,{' '}
            <em className="kilivila-term">rayboag</em> ridge,{' '}
            <em className="kilivila-term">odila</em> bush,{' '}
            <em className="kilivila-term">buyagu</em> gardens, and Omarakana
            into an illustrative cross-section—depicting early 20th-century
            colonial Papua, not a simulation of contemporary Trobriand life.
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* FIRST DISCOVERY GUIDED MOMENT (SPEC 7 & 24)                       */}
      {/* ================================================================= */}
      {effectiveFirstDiscovery && (
        <section
          className="cg-first-discovery-banner"
          aria-label="First discovery guide"
        >
          {selectedEntityId !== 'taytu' ? (
            <>
              <div className="cg-fd-copy">
                <p className="cg-fd-eyebrow">First Discovery · Step 1 of 2</p>
                <p className="cg-fd-text">
                  Select a <strong className="kilivila-term">taytu</strong> yam
                  in the garden plot to trace what lies beneath the surface — no
                  tutorial needed.
                </p>
              </div>
              <div className="cg-fd-actions">
                <button
                  type="button"
                  className="cg-fd-primary-btn"
                  onClick={() => handleSelectFromGarden('taytu', false)}
                >
                  Select taytu yam
                </button>
                <button
                  type="button"
                  className="cg-fd-dismiss-btn"
                  onClick={() => {
                    setManualFirstDiscovery(false);
                    onCompleteFirstDiscovery?.();
                  }}
                >
                  Dismiss
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="cg-fd-copy">
                <p className="cg-fd-eyebrow">
                  First Discovery · Step 2 of 2 — A Yam Is Never Merely a Yam
                </p>
                <p className="cg-fd-text">
                  Glowing threads now radiate from{' '}
                  <strong className="kilivila-term">taytu</strong>. Follow any
                  thread to see how one crop links land tenure, affinal{' '}
                  <em className="kilivila-term">urigubu</em> gifts,{' '}
                  <em className="kilivila-term">bwayma</em> display, and{' '}
                  <em className="kilivila-term">towosi</em> rites:
                </p>
              </div>
              <div className="cg-fd-actions">
                {taytuGuidedEdges.map((edge) => (
                  <button
                    key={edge.rel.id}
                    type="button"
                    className="cg-fd-thread-chip"
                    onClick={() => handleSelectFromGarden(edge.peerId, true)}
                  >
                    {edge.verb} → {edge.peerName}
                  </button>
                ))}
                <button
                  type="button"
                  className="cg-fd-dismiss-btn"
                  onClick={() => {
                    setManualFirstDiscovery(false);
                    onCompleteFirstDiscovery?.();
                  }}
                >
                  Done
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* SIX COMBINABLE LAYERS OF MEANING + SYNTHESIS (SPEC 8.3)           */}
      {/* ================================================================= */}
      <section className="cg-layers-panel" aria-label="Layers of meaning">
        <div className="cg-layers-bar" role="group" aria-label="Toggle layers of meaning">
          <span className="cg-layers-label">Layers of meaning:</span>
          {LAYER_DEFINITIONS.map((layer) => {
            const isActive = activeLayers.includes(layer.id);
            return (
              <button
                key={layer.id}
                type="button"
                className="cg-layer-toggle-btn"
                aria-pressed={isActive}
                title={`${layer.label}: ${layer.shortReveal}`}
                onClick={() => onToggleLayer(layer.id)}
              >
                <span
                  className="cg-layer-dot"
                  style={{ backgroundColor: layer.color }}
                  aria-hidden="true"
                />
                <span>{layer.label}</span>
              </button>
            );
          })}
          {activeLayers.length > 0 && (
            <button
              type="button"
              className="cg-layer-reset-btn"
              onClick={handleClearAllLayers}
            >
              Clear layers
            </button>
          )}
        </div>

        <div className="cg-layer-synthesis" aria-live="polite">
          <p className="cg-synthesis-copy">
            <strong>{layerSynthesis.title}:</strong> {layerSynthesis.body}
          </p>
          <span className="cg-synthesis-stats">{layerSynthesis.statsLabel}</span>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ILLUSTRATED PAN & ZOOM SVG LANDSCAPE STAGE                        */}
      {/* ================================================================= */}
      {viewMode !== 'textual' && (
        <section
          className="cg-stage-frame"
          aria-label="Illustrated Omarakana and Buyagu Garden Map"
        >
          <div className="cg-stage-toolbar">
            <div
              className="cg-zone-pills"
              role="group"
              aria-label="Jump to landscape zone"
            >
              <button
                type="button"
                className={`cg-zone-jump-btn ${
                  activeZonePreset === 'all' ? 'is-active' : ''
                }`}
                onClick={() => handleJumpZone('all')}
              >
                All Panorama
              </button>
              {GARDEN_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  className={`cg-zone-jump-btn ${
                    activeZonePreset === zone.id ? 'is-active' : ''
                  }`}
                  onClick={() => handleJumpZone(zone.id)}
                >
                  {zone.name}
                </button>
              ))}
            </div>

            <div className="cg-zoom-controls" role="group" aria-label="Map zoom controls">
              <button
                type="button"
                className="cg-zoom-btn"
                aria-label="Zoom out"
                disabled={viewport.scale <= 1.01}
                onClick={() => handleZoomBy(-0.35)}
              >
                −
              </button>
              <button
                type="button"
                className="cg-zoom-btn"
                aria-label="Reset map view"
                onClick={handleResetZoom}
              >
                {Math.round(viewport.scale * 100)}%
              </button>
              <button
                type="button"
                className="cg-zoom-btn"
                aria-label="Zoom in"
                disabled={viewport.scale >= 2.55}
                onClick={() => handleZoomBy(0.35)}
              >
                +
              </button>
            </div>
          </div>

          <div
            className={`cg-svg-viewport ${isDragging ? 'is-dragging' : ''}`}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <svg
              ref={svgRef}
              viewBox="0 0 1000 680"
              preserveAspectRatio="xMidYMid slice"
              className="cg-garden-svg"
              role="group"
              aria-label="Interactive ethnographic landscape of Omarakana, the consecrated buyagu garden, rayboag coral ridge, and reef lagoon"
            >
              <g
                transform={`translate(${viewport.tx}, ${viewport.ty}) scale(${viewport.scale})`}
              >
                <GardenBaseLandscape palette={seasonalPalette} />
                <GardenLayerOverlays
                  hotspots={sortedHotspots}
                  entityMap={entityMap}
                  activeLayers={activeLayers}
                  selectedEntityId={selectedEntityId}
                  hoveredHotspotId={hoveredHotspotId}
                  firstDiscoveryActive={effectiveFirstDiscovery}
                  connectionThreads={spatialConnectionThreads}
                  onHoverHotspot={setHoveredHotspotId}
                  onSelectHotspot={handleSelectFromGarden}
                  onFocusStepHotspot={handleFocusStepHotspot}
                  registerHotspotRef={registerHotspotRef}
                />
              </g>
            </svg>
          </div>

          <footer className="cg-stage-footer">
            <div>
              <span className="cg-stage-season-pill">
                {activePhase
                  ? `${activePhase.kilivila} · ${seasonalPalette.badgeLabel}: `
                  : `${seasonalPalette.badgeLabel}: `}
              </span>
              <span>{seasonalPalette.landscapeNote}</span>
            </div>
            <span>
              Tip: Select any hotspot or use Tab + Arrow keys · Switch to Textual
              Explorer for full list view
            </span>
          </footer>
        </section>
      )}

      {/* ================================================================= */}
      {/* ACTIVE ENTITY CONNECTION TRAIL BAR (SPATIAL + CONCEPTUAL EDGES)   */}
      {/* ================================================================= */}
      {selectedEntity && activeEntityRelationships.length > 0 && (
        <section
          className="cg-selected-trail-bar"
          aria-label={`Connection threads from ${selectedEntity.name}`}
        >
          <div className="cg-selected-lead">
            <BotanicalArt name={selectedEntity.illustration} size={54} />
            <div className="cg-selected-meta">
              <h2>
                {selectedEntity.kilivila && (
                  <span className="kilivila-term cg-kilivila-lead">
                    {selectedEntity.kilivila}
                  </span>
                )}
                <span>{selectedEntity.name}</span>
              </h2>
              <p>Follow a documented relationship thread:</p>
            </div>
          </div>

          <div className="cg-selected-threads">
            {activeEntityRelationships.slice(0, 6).map((rel) => {
              const isOutgoing = rel.source === selectedEntity.id;
              const peerId = isOutgoing ? rel.target : rel.source;
              const peer = entityMap.get(peerId);
              const verb = formatRelationshipVerb(rel.type, rel.label);
              return (
                <button
                  key={rel.id}
                  type="button"
                  className="cg-trail-edge-btn"
                  onClick={() => handleSelectFromGarden(peerId, true)}
                >
                  {isOutgoing ? `${verb} →` : `← ${verb}`}{' '}
                  <strong>{peer?.kilivila ?? peer?.name ?? peerId}</strong>
                </button>
              );
            })}
            <button
              type="button"
              className="cg-year-jump-btn"
              onClick={() =>
                onNavigate('relations', { entityId: selectedEntity.id })
              }
            >
              Trace in Web of Relations →
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* ACCESSIBLE TEXTUAL LANDSCAPE EXPLORER (SPLIT OR FULL VIEW)        */}
      {/* ================================================================= */}
      {(viewMode === 'textual' || viewMode === 'split') && (
        <TextualLandscapeExplorer
          hotspots={sortedHotspots}
          entityMap={entityMap}
          relationships={dataset.relationships}
          activeLayers={activeLayers}
          selectedEntityId={selectedEntityId}
          onSelectEntity={onSelectEntity}
          onInspectPassage={onInspectPassage}
        />
      )}
    </div>
  );
}

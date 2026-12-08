import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import type {
  AtlasEntity,
  AtlasViewProps,
  GardenHotspot,
  GardenZone,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { GardenDiorama } from './GardenDiorama';
import { GardenIllustratedLandscape } from './GardenIllustratedLandscape';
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
import vineStudy from '../../assets/taytu-plot.webp';
import basketStudy from '../../assets/harvest-basket.webp';

type GardenViewMode = 'study' | 'map' | 'split' | 'textual';

interface LivingGardenViewProps extends AtlasViewProps {
  onOpenWholeGarden?: () => void;
}

const ZONE_LABELS: Record<GardenZone, string> = {
  reef_coast: 'Reef & lagoon',
  rayboag_odila: 'Ridge & bush',
  buyagu_garden: 'Yam plots',
  village_baku: 'Omarakana',
};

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

export function LivingGardenView(props: LivingGardenViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    activeLayers,
    activeSeasonId,
    firstDiscoveryActive,
    onSelectEntity,
    onNavigate,
    onToggleLayer,
    onClearLayers,
    activeViewMode,
    onViewMode,
    onSelectSeason,
    onInspectPassage,
    onCompleteFirstDiscovery,
    onOpenWholeGarden,
  } = props;

  const viewMode: GardenViewMode = activeViewMode === 'study' || activeViewMode === 'map' ||
    activeViewMode === 'textual' || activeViewMode === 'split'
    ? activeViewMode : firstDiscoveryActive ? 'study' : 'map';
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [renderer, setRenderer] = useState<'3d' | 'illustrated'>('3d');
  const [webglFailed, setWebglFailed] = useState(false);
  const [zoneRequest, setZoneRequest] = useState<{ id: GardenZone | 'all' }>({ id: 'all' });
  const isMapVisible = viewMode === 'map' || viewMode === 'split';

  useEffect(() => {
    if (isMapVisible) onOpenWholeGarden?.();
  }, [isMapVisible, onOpenWholeGarden]);

  const handleDioramaFailure = useCallback(() => {
    setWebglFailed(true);
    setRenderer('illustrated');
  }, []);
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

    }
    const distance = (thread: SpatialConnectionThread) =>
      Math.hypot(thread.toHotspot.x - fromHotspot.x, thread.toHotspot.y - fromHotspot.y);
    return threads.sort((a, b) => distance(a) - distance(b)).slice(0, 6);
  }, [
    selectedEntityId,
    hotspotByEntityId,
    activeEntityRelationships,
    entityMap,
  ]);

  const handleSelectFromGarden = (id: string) => onSelectEntity(id, { openDrawer: true });
  const handleSelectLandmark = (id: string) => {
    const phone = window.matchMedia('(max-width: 700px)').matches;
    onSelectEntity(id, { openDrawer: !phone });
    if (phone) requestAnimationFrame(() => document.getElementById('garden-landmark-heading')?.focus());
  };
  const selectedHotspot = selectedEntityId ? hotspotByEntityId.get(selectedEntityId) : null;
  const nearbyHotspots = selectedHotspot
    ? sortedHotspots.filter(hotspot => hotspot.zone === selectedHotspot.zone && hotspot.entityId !== selectedEntityId)
      .sort((a, b) => Math.hypot(a.x - selectedHotspot.x, a.y - selectedHotspot.y)
        - Math.hypot(b.x - selectedHotspot.x, b.y - selectedHotspot.y)).slice(0, 4)
    : [];

  // Zoom & Zone preset controls
  const handleZoomBy = useCallback((delta: number) => {
    setActiveZonePreset('all');
    setZoneRequest({ id: 'all' });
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
    setZoneRequest({ id: 'all' });
    setViewport({ scale: 1, tx: 0, ty: 0 });
  }, []);

  const handleJumpZone = useCallback((zoneId: GardenZone | 'all') => {
    setActiveZonePreset(zoneId);
    setZoneRequest({ id: zoneId });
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
    setZoneRequest({ id: 'all' });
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

  return (
    <div className="cg-living-garden">
      <header className="garden-head">
        <h1>The Living Garden</h1>
        <div className="garden-tools" role="group" aria-label="Garden view">
          <button type="button" aria-pressed={viewMode === 'study'} onClick={() => onViewMode('study')}>Yam study</button>
          <button type="button" aria-pressed={isMapVisible} onClick={() => onViewMode('map')}>Whole garden</button>
          <button type="button" aria-pressed={viewMode === 'textual'} onClick={() => onViewMode('textual')}>Explore as text</button>
        </div>
      </header>
      {viewMode !== 'study' && (
        <div className="garden-map-controls">
          <button type="button" aria-expanded={optionsOpen} aria-controls="garden-options"
            onClick={() => setOptionsOpen(!optionsOpen)}>Map options</button>
          {activePhase && <span>{activePhase.kilivila}</span>}
          <button type="button" onClick={() => onNavigate('year', { mode: 'compare', seasonId: activeSeasonId })}>
            Compare planting and harvest
          </button>
        </div>
      )}
      <div className="garden-options" id="garden-options" hidden={viewMode === 'study' || !optionsOpen}>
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
              onClick={onClearLayers}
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

        <button type="button" className="cg-viewmode-btn" aria-pressed={viewMode === 'split'}
          onClick={() => onViewMode(viewMode === 'split' ? 'map' : 'split')}>Map and text together</button>
        <details><summary>How this landscape was reconstructed</summary>
        <div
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
        </div>
        </details>
      </div>
      {viewMode === 'study' && (
        <section className="garden-study" aria-label="Taytu in a garden plot">
          <figure className="vine-plate">
            <img src={vineStudy} width="1024" height="1024" alt="A yam vine winds around its pole above ground. Below, fine roots reach into coral soil around a cluster of small yams." />
            <figcaption>Interpretive botanical study, made with AI for the atlas.</figcaption>
          </figure>
          <div className="vine-reading">
            <h2>Above and below ground</h2>
            <p>The vine climbs a <button onClick={() => handleSelectFromGarden('kavatam')}>kavatam</button>, a wooden pole. Under the soil grows <button onClick={() => handleSelectFromGarden('taytu')}>taytu</button>, the small staple yam.</p>
            <details className="harvest-fold" onToggle={(e) => {
              if (e.currentTarget.open) onCompleteFirstDiscovery?.();
            }}>
              <summary>Where does the harvest go?</summary>
              <ul>
                <li><button onClick={() => handleSelectFromGarden('yagogu')}>Yagogu</button><span>Seed for the next planting.</span></li>
                <li><button onClick={() => handleSelectFromGarden('taytumwala')}>Taytumwala</button><span>Food for the household.</span></li>
                <li><button onClick={() => onNavigate('journey', { journeySlug: 'gift-transfer', entityId: 'urigubu' })}>Follow the urigubu gift</button><span>Yams for a married sister’s household.</span></li>
              </ul>
              <figure className="garden-basket">
                <img src={basketStudy} alt="An illustrated peta basket filled with taytu yams" loading="lazy" />
                <figcaption>Follow the basket from the plot to the households and storehouses that receive the harvest.</figcaption>
              </figure>
              <button className="source-link" onClick={() => onInspectPassage('p-v1-12')}>Read Malinowski’s account of the gift</button>
            </details>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* ILLUSTRATED PAN & ZOOM SVG LANDSCAPE STAGE                        */}
      {/* ================================================================= */}
      {isMapVisible && (
        <section
          className="cg-stage-frame garden-map"
          data-renderer={renderer}
          aria-label="Omarakana and Buyagu Garden Map"
        >
          <div className="garden-map__navigation">
            <h2 id="garden-zone-heading">Choose a place to explore</h2>
            <div className="garden-map__formats" role="group" aria-label="Map appearance">
              <button type="button" aria-pressed={renderer === '3d'} onClick={() => {
                setWebglFailed(false);
                setRenderer('3d');
              }}>3D garden</button>
              <button type="button" aria-pressed={renderer === 'illustrated'} onClick={() => {
                setWebglFailed(false);
                setRenderer('illustrated');
              }}>Illustrated map</button>
            </div>
            <div className="cg-zone-pills" role="group" aria-labelledby="garden-zone-heading">
              <button
                type="button"
                className="cg-zone-jump-btn"
                aria-pressed={activeZonePreset === 'all'}
                onClick={() => handleJumpZone('all')}
              >
                Whole landscape
              </button>
              {GARDEN_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  className="cg-zone-jump-btn"
                  aria-pressed={activeZonePreset === zone.id}
                  title={zone.name}
                  onClick={() => handleJumpZone(zone.id)}
                >
                  {ZONE_LABELS[zone.id]}
                </button>
              ))}
            </div>
          </div>
          {renderer === '3d' ? (
            <GardenDiorama
              hotspots={sortedHotspots}
              activeLayers={activeLayers}
              selectedEntityId={selectedEntityId}
              palette={seasonalPalette}
              threads={spatialConnectionThreads}
              zoneRequest={zoneRequest}
              onSelectHotspot={handleSelectLandmark}
              onFocusZone={handleJumpZone}
              onFailure={handleDioramaFailure}
            />
          ) : (
            <div className="garden-map__plate">
              <div className="cg-stage-toolbar">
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
                className={`cg-svg-viewport${viewport.scale > 1.01 ? ' is-zoomed' : ''}${isDragging ? ' is-dragging' : ''}`}
                onWheel={handleWheel}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                <svg
                  ref={svgRef}
                  viewBox="0 0 1000 680"
                  preserveAspectRatio="xMidYMid meet"
                  className="cg-garden-svg"
                  role="group"
                  aria-label="Interactive ethnographic landscape of Omarakana, the consecrated buyagu garden, rayboag coral ridge, and reef lagoon"
                >
                  <g
                    transform={`translate(${viewport.tx}, ${viewport.ty}) scale(${viewport.scale})`}
                  >
                    <GardenIllustratedLandscape season={seasonalPalette.state} />
                    <GardenLayerOverlays
                      hotspots={sortedHotspots}
                      entityMap={entityMap}
                      activeLayers={activeLayers}
                      selectedEntityId={selectedEntityId}
                      hoveredHotspotId={hoveredHotspotId}
                      firstDiscoveryActive={!selectedEntityId}
                      connectionThreads={spatialConnectionThreads}
                      onHoverHotspot={setHoveredHotspotId}
                      onSelectHotspot={handleSelectLandmark}
                      onFocusStepHotspot={handleFocusStepHotspot}
                      registerHotspotRef={registerHotspotRef}
                    />
                  </g>
                </svg>
              </div>

            </div>
          )}
          {webglFailed && (
            <p className="garden-map__notice" role="status">3D is unavailable. You can explore the illustrated map with the same season and layers.</p>
          )}
          {selectedHotspot && (
            <section className="garden-landmark" aria-labelledby="garden-landmark-heading">
              <h3 id="garden-landmark-heading" tabIndex={-1}>{selectedHotspot.kilivila ?? selectedHotspot.label}</h3>
              <p>{selectedHotspot.caption}</p>
              <button type="button" onClick={() => handleSelectFromGarden(selectedHotspot.entityId)}>Open folio</button>
              {nearbyHotspots.length > 0 && (
                <ul aria-label="Nearby landmarks">
                  {nearbyHotspots.map(hotspot => <li key={hotspot.id}>
                    <button type="button" onClick={() => handleSelectLandmark(hotspot.entityId)}>
                      {hotspot.kilivila ?? hotspot.label}
                    </button>
                  </li>)}
                </ul>
              )}
            </section>
          )}
          <footer className="cg-stage-footer garden-map__caption">
            <div>
              <span className="cg-stage-season-pill">
                {activePhase
                  ? activePhase.kilivila
                  : seasonalPalette.badgeLabel}
              </span>
              <span>{seasonalPalette.landscapeNote}</span>
            </div>
            <span className="garden-map__credit">
              Interpretive reconstruction of Kiriwina and Omarakana
              {renderer === 'illustrated' && <small>Illustration made with AI for the atlas.</small>}
            </span>
          </footer>
        </section>
      )}

      {/* ================================================================= */}
      {/* ACTIVE ENTITY CONNECTION TRAIL BAR (SPATIAL + CONCEPTUAL EDGES)   */}
      {/* ================================================================= */}
      {viewMode !== 'study' && selectedEntity && activeEntityRelationships.length > 0 && (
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
                  onClick={() => handleSelectFromGarden(peerId)}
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

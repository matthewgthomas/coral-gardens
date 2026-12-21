import {
  useCallback,
  useEffect,
  useMemo,
  useId,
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
import { HarvestStudy } from '../journey/YamJourneyView';
import { ambientAudio } from '../../lib/ambientAudio';
import { gardenLandmarkId } from '../../lib/focus';
import { GardenLayers, GardenSeason } from './GardenControls';
import { GardenAnnotations, GardenLayerKey } from './GardenAnnotations';
import { GardenDiorama } from './GardenDiorama';
import { GardenIllustratedLandscape } from './GardenIllustratedLandscape';
import {
  GardenLayerOverlays,
  type SpatialConnectionThread,
} from './GardenLayerOverlays';
import {
  formatRelationshipVerb,
  GARDEN_ZONES,
  SEASONAL_PALETTES,
} from './gardenConfig';
import { TextualLandscapeExplorer } from './TextualLandscapeExplorer';
import './LivingGardenView.css';
import vineStudy from '../../assets/taytu-plot.webp';


type GardenViewMode = 'study' | 'map' | 'split' | 'textual';

interface LivingGardenViewProps extends AtlasViewProps {
  onOpenWholeGarden?: () => void;
}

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
    onClearLayers,
    activeViewMode,
    onViewMode,
    onSelectSeason,
    onInspectPassage,
    onCompleteFirstDiscovery,
    onOpenWholeGarden,
  } = props;

  const leafClip = useId();
  const viewMode: GardenViewMode = activeViewMode === 'study' || activeViewMode === 'map' ||
    activeViewMode === 'textual' || activeViewMode === 'split'
    ? activeViewMode : firstDiscoveryActive ? 'study' : 'map';
  const [optionsOpen, setOptionsOpen] = useState(() => activeLayers.length > 0);
  const optionsButton = useRef<HTMLButtonElement>(null);
  const [renderer, setRenderer] = useState<'3d' | 'illustrated'>('illustrated');
  const [harvestOpen, setHarvestOpen] = useState(() => ['yagogu','taytumwala','urigubu'].includes(selectedEntityId ?? ''));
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

  useEffect(() => {
    const marker = svgRef.current?.querySelector('[data-hotspot-entity][aria-pressed="true"]');
    if (!marker) return;
    // Reveal the selected landmark after the shell resets scroll on navigation.
    const frame = requestAnimationFrame(() => {
      marker.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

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

  const landscapeId = gardenLandmarkId(dataset.hotspots, selectedEntityId);

  // Spatial Bezier connection threads drawn directly across the SVG landscape
  const spatialConnectionThreads = useMemo((): SpatialConnectionThread[] => {
    const anchorId = selectedEntityId;
    if (!anchorId || !landscapeId) return [];
    const fromHotspot = hotspotByEntityId.get(landscapeId);
    if (!fromHotspot) return [];

    const threads: SpatialConnectionThread[] = [];
    const seenPeers = new Set<string>();

    for (const rel of activeEntityRelationships) {
      const peerId = rel.source === anchorId ? rel.target : rel.source;
      if (peerId === landscapeId || seenPeers.has(peerId)) continue;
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
    selectedEntityId, landscapeId,
    hotspotByEntityId,
    activeEntityRelationships,
    entityMap,
  ]);

  const handleSelectFromGarden = (id: string) => onSelectEntity(id, { openDrawer: true });
  const traceConnection = (relatedId: string) => onNavigate('relations', {entityId: selectedEntityId, relatedId});
  const handleSelectLandmark = (id: string) => {
    const phone = window.matchMedia('(max-width: 700px)').matches;
    onSelectEntity(id, { openDrawer: !phone });
    if (phone) requestAnimationFrame(() => document.getElementById('garden-landmark-heading')?.focus());
  };
  const selectedHotspot = landscapeId ? hotspotByEntityId.get(landscapeId) : null;
  // Follow intentional changes of focus, never incidental pointer movement.
  // In the 3D view the camera reports its own position as it moves.
  useEffect(() => {
    if (isMapVisible && renderer === '3d') return;
    let position = selectedHotspot ? selectedHotspot.x / 10 : 18;
    if (viewMode === 'study') position = 48;
    if (isMapVisible && viewport.scale > 1) {
      // Map the available pan range to the reef and village centres. A zone
      // jump and a manual drag to the same view should sound identical.
      const pan = -viewport.tx / (1000 * (viewport.scale - 1));
      position = 9 + 76 * pan;
    }
    ambientAudio.setGardenPosition(position);
  }, [viewMode, isMapVisible, renderer, selectedHotspot, viewport]);

  const nearbyHotspots = selectedHotspot
    ? sortedHotspots.filter(hotspot => hotspot.zone === selectedHotspot.zone && hotspot.entityId !== landscapeId)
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

  const seasonPicker = activePhase && (
    <GardenSeason phases={dataset.calendar} phase={activePhase} onSelect={onSelectSeason} />
  );

  const optionsToggle = (
    <button ref={optionsButton} type="button" className="garden-options-toggle"
      aria-expanded={optionsOpen} aria-controls="garden-options"
      onClick={() => {
        setOptionsOpen(!optionsOpen);
        if (!optionsOpen && viewMode === 'textual') {
          requestAnimationFrame(() => optionsButton.current?.scrollIntoView({ block: 'start' }));
        }
      }}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
        <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
      </svg>
      {viewMode === 'textual' ? 'Season & layers' : 'Map options'}
      {activeLayers.length > 0 && <span aria-hidden="true">{activeLayers.length}</span>}
    </button>
  );

  const reconstruction = (
    <details className="garden-reconstruction">
      <summary>How this landscape was reconstructed</summary>
      <p>In Malinowski’s plans of Omarakana, the open plaza is surrounded by yam houses, with dwellings further out. Beyond the village, fences and poles divide the gardens.</p>
      <p>We drew the lagoon, ridge, scrub and village closer together so a reader could follow the paths between them. The positions of the plots are illustrative.</p>
      <button className="source-link" onClick={() => onInspectPassage('p-ls-08')}>Read the map note</button>
      <button className="source-link" onClick={() => onNavigate('notebook',{passageId:'p-v1-22',entityId:'vakuta-sinaketa'})}>How did southern gardens differ?</button>
    </details>
  );

  const gardenOptions = (
    <div className="garden-options" id="garden-options" hidden={!optionsOpen}>
      {viewMode === 'textual' && seasonPicker}
      <GardenLayers {...props} />
      {viewMode === 'textual' && (
        <button type="button" onClick={() => onNavigate('year', { seasonId: activePhase.id, entityId: selectedEntityId })}>
          See this season in the Turning Year
        </button>
      )}
      {reconstruction}
    </div>
  );

  return (
    <div className="cg-living-garden" data-view={viewMode}>
      <header className="garden-head">
        <h1>The Living Garden</h1>
        <div className="garden-tools" role="group" aria-label="Garden view">
          <button type="button" aria-pressed={viewMode === 'study'} onClick={() => onViewMode('study')}>Study a yam</button>
          <button type="button" aria-pressed={isMapVisible} onClick={() => onViewMode('map')}>Garden map</button>
          <button type="button" aria-pressed={viewMode === 'textual'} onClick={() => onViewMode('textual')}>Explore landmarks</button>
        </div>
      </header>
      {isMapVisible && seasonPicker}
      {viewMode === 'study' && (
        <section className="garden-study" aria-label="Taytu in a garden plot">
          <figure className="vine-plate">
            <img src={vineStudy} width="1254" height="1254" alt="A yam vine winds around its pole above ground. Below, fine roots reach into coral soil around a cluster of small yams." />
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <g className="vine-detail">
                <path d="M57 24 Q61 13 70.5 15" />
                <circle cx="57" cy="24" r=".72"/>
                <defs>
                  <clipPath id={leafClip}><circle cx="82" cy="15" r="11" /></clipPath>
                </defs>
                <g clipPath={`url(#${leafClip})`}>
                  <image href={vineStudy} width="100" height="100" transform="translate(82 15) scale(1.55) translate(-56 -28)" />
                </g>
                <circle className="vine-lens" cx="82" cy="15" r="11.5" />
                <text x="82" y="31" textAnchor="middle">Vine leaf</text>
              </g>
              <g className="vine-pole">
                <path d="M45.5 28C37 28 31 34 18 34" pathLength="1" />
                <circle cx="45.5" cy="28" r="1.1" />
              </g>
              <g className="vine-tuber">
                <path d="M77 78Q85 72 85 56" pathLength="1" />
                <circle cx="77" cy="78" r="1.1" />
              </g>
            </svg>
            <button type="button" className="vine-label vine-pole" aria-label="Inspect kavatam, the support pole"
              onClick={() => handleSelectFromGarden('kavatam')}>kavatam<small>Support pole</small></button>
            <button type="button" className="vine-label vine-tuber" aria-label="Inspect taytu, the staple yam"
              onClick={() => handleSelectFromGarden('taytu')}>taytu<small>Staple yam</small></button>
          </figure>
          <div className="vine-reading">
            <h2>Above and below ground</h2>
            <p>In the gardens Malinowski described on Kiriwina, a vine climbs a wooden pole called a <button className="vine-pole" onClick={() => handleSelectFromGarden('kavatam')}>kavatam</button>. Beneath the soil grows <button className="vine-tuber" onClick={() => handleSelectFromGarden('taytu')}>taytu</button>, the small staple yam.</p>
            <button className="study-question" aria-expanded={harvestOpen} onClick={() => {
              if (!harvestOpen) {
                onCompleteFirstDiscovery?.();
                requestAnimationFrame(() => {
                  const reading = document.getElementById('garden-harvest');
                  reading?.focus({preventScroll:true});
                  reading?.scrollIntoView({block:'start'});
                });
              }
              setHarvestOpen(!harvestOpen);
            }}>Where does the harvest go?</button>
          </div>
          {harvestOpen && <div id="garden-harvest" tabIndex={-1}>
            <HarvestStudy {...props}/>
          </div>}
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
            <h2 id="garden-zone-heading" className="sr-only">Choose a place to explore</h2>
            {optionsToggle}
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
            {gardenOptions}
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
                  {zone.shortName}
                </button>
              ))}
            </div>
          </div>
          {renderer === '3d' ? (
            <GardenDiorama
              hotspots={sortedHotspots}
              entityMap={entityMap}
              activeLayers={activeLayers}
              selectedEntityId={landscapeId}
              palette={seasonalPalette}
              threads={spatialConnectionThreads}
              zoneRequest={zoneRequest}
              onSelectHotspot={handleSelectLandmark}
              onFocusZone={handleJumpZone}
              onTrace={traceConnection}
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
                  </g>
                  {activeLayers.length > 0 && (
                    <GardenAnnotations layers={activeLayers} illustrated={viewport} hotspots={sortedHotspots} />
                  )}
                  <g transform={`translate(${viewport.tx}, ${viewport.ty}) scale(${viewport.scale})`}>
                    <GardenLayerOverlays
                      hotspots={sortedHotspots}
                      entityMap={entityMap}
                      activeLayers={activeLayers}
                      selectedEntityId={landscapeId}
                      hoveredHotspotId={hoveredHotspotId}
                      firstDiscoveryActive={!selectedEntityId}
                      connectionThreads={spatialConnectionThreads}
                      onHoverHotspot={setHoveredHotspotId}
                      onSelectHotspot={handleSelectLandmark}
                      onTrace={traceConnection}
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
          {selectedEntity && (
            <section className="garden-landmark" aria-labelledby="garden-landmark-heading">
              <h3 id="garden-landmark-heading" tabIndex={-1}>{selectedEntity.kilivila ?? selectedEntity.name}</h3>
              <p>{landscapeId === selectedEntity.id && selectedHotspot ? selectedHotspot.caption : selectedEntity.summary}</p>
              <button type="button" onClick={() => handleSelectFromGarden(selectedEntity.id)}>Open folio</button>
              <button type="button" onClick={() => onNavigate('relations', {entityId:selectedEntity.id})}>Trace connections</button>
              {selectedHotspot && landscapeId !== selectedEntity.id && <p>Shown here at <button onClick={() => handleSelectLandmark(selectedHotspot.entityId)}>{selectedHotspot.kilivila ?? selectedHotspot.label}</button></p>}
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
          {activeLayers.length > 0 && <GardenLayerKey layers={activeLayers} />}
          <footer className="cg-stage-footer garden-map__caption">
            <div>
              <span className="cg-stage-season-pill">
                {activePhase
                  ? activePhase.kilivila
                  : seasonalPalette.badgeLabel}
              </span>
              <span>{activePhase?.summary ?? seasonalPalette.landscapeNote}</span>{' '}
              <button className="source-link" onClick={() => onNavigate('year', {seasonId:activeSeasonId, entityId:selectedEntityId})}>See this season in the Turning Year</button>
            </div>
          </footer>
        </section>
      )}

      {(viewMode === 'textual' || viewMode === 'split') && (
        <TextualLandscapeExplorer
          options={viewMode === 'textual' ? <>{optionsToggle}{gardenOptions}</> : null}
          onClearLayers={onClearLayers}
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

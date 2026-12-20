import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ambientAudio } from '../../lib/ambientAudio';
import type { AtlasEntity, GardenHotspot, GardenZone, LayerId } from '../../types/atlas';
import { LayerPips, renderInSituSpotGlyph, type SpatialConnectionThread } from './GardenLayerOverlays';
import type { createDiorama, Direction, MapTool, ProjectedPoint } from './dioramaEngine';
import type { WalkAction, WalkPerspective } from './gardenWalk';
import { LAYER_MAP, type SeasonalPalette } from './gardenConfig';
import { GardenAnnotations, type DrawAnnotations, type Site } from './GardenAnnotations';
import { GardenIllustratedLandscape } from './GardenIllustratedLandscape';
import './GardenDiorama.css';

interface GardenDioramaProps {
  hotspots: GardenHotspot[];
  entityMap: Map<string, AtlasEntity>;
  activeLayers: LayerId[];
  selectedEntityId: string | null;
  palette: SeasonalPalette;
  threads: SpatialConnectionThread[];
  zoneRequest: { id: GardenZone | 'all' };
  onSelectHotspot: (entityId: string) => void;
  onTrace: (otherId: string) => void;
  onFocusZone: (zone: GardenZone | 'all') => void;
  onFailure: () => void;
}

const OVERVIEW_LANDMARKS = new Set(['composite-garden-map', 'rayboag', 'taytu', 'bwayma', 'baku']);

const directionButtons: { direction: Direction; symbol: string; action: WalkAction; walkLabel: string }[] = [
  { direction: 'left', symbol: '←', action: 'turnLeft', walkLabel: 'Turn left' },
  { direction: 'up', symbol: '↑', action: 'forward', walkLabel: 'Walk forwards' },
  { direction: 'down', symbol: '↓', action: 'back', walkLabel: 'Walk backwards' },
  { direction: 'right', symbol: '→', action: 'turnRight', walkLabel: 'Turn right' },
];

function positionButton(button: HTMLButtonElement | null, point: ProjectedPoint, show: boolean, width: number) {
  if (!button) return;
  button.style.setProperty('--anchor-x', `${point.x}px`);
  button.style.setProperty('--anchor-y', `${point.y}px`);
  button.dataset.inView = show ? 'true' : 'false';
  button.dataset.edge = point.x < 110 ? 'left' : point.x > width - 110 ? 'right' : 'middle';
  button.dataset.low = point.y < 68 ? 'true' : 'false';
}

export function GardenDiorama(props: GardenDioramaProps) {
  const { hotspots, activeLayers, selectedEntityId, palette, threads, zoneRequest, onSelectHotspot } = props;
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ReturnType<typeof createDiorama> | null>(null);
  const annotations = useRef<DrawAnnotations>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const threadRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [loading, setLoading] = useState(true);
  const [markersShown, setMarkersShown] = useState(true);
  const [mapTool, setMapTool] = useState<MapTool>('orbit');
  const [perspective, setPerspective] = useState<WalkPerspective | null>(null);
  const current = useRef({ ...props, markersShown, perspective });
  current.current = { ...props, markersShown, perspective };

  function changePerspective(next: WalkPerspective | null) {
    setPerspective(next);
    engineRef.current?.setPerspective(next);
    canvasRef.current?.focus({ preventScroll: true });
  }

  function changeMapTool(next: MapTool) {
    setMapTool(next);
    engineRef.current?.setMapTool(next);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    let cancelled = false;
    let firstFrame = true;

    const showFallback = () => {
      if (!cancelled) current.current.onFailure();
    };

    function onFrame(markers: ProjectedPoint[], links: ProjectedPoint[][], projectSite: (site: Site) => ProjectedPoint, focusX: number) {
      if (!viewport) return;
      // The landing is near x = -32, the plots at 0 and the village at 36.
      ambientAudio.setGardenPosition(Math.max(8, 46 + focusX));
      const { activeLayers: layers, hotspots: points, selectedEntityId: selected, threads: relationships } = current.current;
      const width = viewport.clientWidth;
      const spacing = (markerRefs.current[0]?.offsetWidth ?? 26) + 2;
      const connected = new Set(relationships.map((thread) => thread.toHotspot.entityId));
      const visible: ProjectedPoint[] = [];
      // Diagonally separated pins can still overlap their square click targets.
      const hasRoom = (point: ProjectedPoint) => point.visible && !visible.some(other =>
        Math.abs(point.x - other.x) < spacing && Math.abs(point.y - other.y) < spacing);
      const priority = (index: number) => {
        const spot = points[index];
        if (spot.entityId === selected || markerRefs.current[index] === document.activeElement) return 6;
        if (connected.has(spot.entityId)) return 5;
        if (layers.length && spot.layers.some((layer) => layers.includes(layer))) return 4;
        return OVERVIEW_LANDMARKS.has(spot.entityId) ? 3 : 1;
      };
      const ordered = points.map((_, index) => index).sort((a, b) => priority(b) - priority(a));
      for (const index of ordered) {
        const point = markers[index];
        if (!point) continue;
        const show = hasRoom(point);
        if (show) visible.push(point);
        positionButton(markerRefs.current[index], point, show, width);
      }
      for (const [index, samples] of links.entries()) {
        const available = samples.find(hasRoom);
        const point = available ?? samples[0];
        if (!point) continue;
        const show = Boolean(available);
        if (show) visible.push(point);
        positionButton(threadRefs.current[index], point, show, width);
      }
      annotations.current?.(projectSite, current.current.markersShown ? visible : [], Boolean(current.current.perspective));
      if (firstFrame) {
        firstFrame = false;
        setLoading(false);
      }
    }

    async function load() {
      // Let the loading state paint before asking the browser for a GPU context.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (cancelled || !canvas || !viewport) return;
      try {
        const context = canvas.getContext('webgl2', {
          alpha: true, antialias: false, powerPreference: 'low-power',
        });
        if (!context) {
          showFallback();
          return;
        }
        const { createDiorama: initialize, loadPlates } = await import('./dioramaEngine');
        const plates = await loadPlates();
        if (cancelled) return;
        const options = current.current;
        engineRef.current = initialize({
          canvas, viewport, context, plates, onFrame, onFailure: showFallback,
          onReset: () => current.current.onFocusZone('all'),
          onExitWalk: () => changePerspective(null),
          hotspots: options.hotspots,
          palette: options.palette,
          threads: options.threads,
          zone: options.zoneRequest.id,
        });
      } catch {
        showFallback();
      }
    }

    void load();
    return () => {
      cancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.updateSeason(palette);
  }, [palette]);

  useEffect(() => {
    engineRef.current?.updateOverlay();
  }, [activeLayers]);

  useEffect(() => {
    engineRef.current?.updateThreads(markersShown ? threads : []);
  }, [threads, markersShown]);

  useEffect(() => {
    engineRef.current?.focus(zoneRequest.id);
  }, [zoneRequest]);

  function moveBetweenMarkers(event: KeyboardEvent<HTMLButtonElement>) {
    const delta = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    const visible = markerRefs.current.filter((marker) => marker?.dataset.inView === 'true');
    if (!visible.length) return;
    event.preventDefault();
    const index = visible.indexOf(event.currentTarget);
    visible[(index + delta + visible.length) % visible.length]?.focus();
  }

  const linked = new Set(threads.map((thread) => thread.toHotspot.entityId));

  return (
    <div className="garden-diorama" data-season={palette.state} data-ready={!loading} data-view={perspective ? 'walk' : 'map'}>
      {!loading && (
        <div className="garden-diorama__toolbar">
          {perspective ? (
            <>
              <button type="button" className="garden-diorama__mode-button" onClick={() => changePerspective(null)}>
                Back to map
              </button>
              <div className="cg-zoom-controls" role="group" aria-label="Walking perspective">
                <button type="button" className="cg-zoom-btn" aria-pressed={perspective === 'villager'} onClick={() => changePerspective('villager')}>Villager</button>
                <button type="button" className="cg-zoom-btn" aria-pressed={perspective === 'towosi'} onClick={() => changePerspective('towosi')}>Towosi</button>
              </div>
            </>
          ) : (
            <>
              <div className="cg-zoom-controls" role="group" aria-label="Drag tool">
                <button type="button" className="cg-zoom-btn" aria-pressed={mapTool === 'pan'} onClick={() => changeMapTool('pan')}>Pan</button>
                <button type="button" className="cg-zoom-btn" aria-pressed={mapTool === 'orbit'} onClick={() => changeMapTool('orbit')}>Orbit</button>
              </div>
              <button type="button" className="garden-diorama__mode-button" onClick={() => changePerspective('villager')}>
                Walk<span className="garden-diorama__walk-detail"> through the garden</span>
              </button>
            </>
          )}
        </div>
      )}
      <p id="garden-diorama-instructions" className="garden-diorama__instructions">
        {perspective ? (
          <>
            <span>{perspective === 'towosi'
              ? 'Start among the yam plots, where the towosi oversaw the timing of garden work and rites.'
              : 'Start on the baku, the village plaza ringed by yam storehouses.'}</span>
            {activeLayers.length > 0 && <span>Nearby labels appear as you walk. Return to the map to see routes and boundaries.</span>}
            <span className="garden-diorama__pointer-help">Drag to look. Use the arrow keys to walk and turn, or W, A, S and D to move. Esc returns to the map.</span>
            <span className="garden-diorama__touch-help">Drag to look. Hold the arrows below to walk and turn.</span>
          </>
        ) : (
          <>
            <span className="garden-diorama__pointer-help">
              {mapTool === 'pan' ? 'Drag to pan.' : 'Drag to orbit.'} Shift-drag switches tools. Click the map to use the scroll wheel or arrow keys.
            </span>
            <span className="garden-diorama__touch-help">
              {mapTool === 'pan' ? 'Drag to pan.' : 'Drag to orbit.'} Pinch to zoom or drag with two fingers to pan.
            </span>
          </>
        )}
      </p>
      <div className="garden-diorama__viewport" ref={viewportRef} aria-busy={loading}>
        <canvas
          ref={canvasRef}
          tabIndex={loading ? -1 : 0}
          aria-label={perspective ? 'Walk through the 3D garden' : mapTool === 'pan' ? 'Pan the 3D garden' : 'Orbit the 3D garden'}
          aria-describedby="garden-diorama-instructions"
        />
        {loading && (
          <>
            <svg className="garden-diorama__preview" viewBox="0 0 1000 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <GardenIllustratedLandscape season={palette.state} />
            </svg>
            <p className="garden-diorama__loading" role="status">Opening the 3D garden…</p>
          </>
        )}
        {activeLayers.length > 0 && (
          <svg className="garden-diorama__annotations" aria-label="Layers of meaning">
            <GardenAnnotations ref={annotations} layers={activeLayers} hotspots={hotspots} />
          </svg>
        )}
        <div className="garden-diorama__markers" hidden={!markersShown} role="group" aria-label="Garden landmarks">
          {hotspots.map((hotspot, index) => {
            const selected = selectedEntityId === hotspot.entityId;
            const matches = activeLayers.filter(entry => hotspot.layers.includes(entry));
            const layer = matches[0];
            const connected = linked.has(hotspot.entityId);
            const dimmed = activeLayers.length > 0 && !layer && !selected && !connected;
            const name = hotspot.kilivila ? `${hotspot.kilivila} (${hotspot.label})` : hotspot.label;
            return (
              <button
                key={hotspot.id}
                ref={(node) => { markerRefs.current[index] = node; }}
                type="button"
                className="garden-diorama__marker"
                data-hotspot-id={hotspot.id}
                data-hotspot-entity={hotspot.entityId}
                data-connected={connected}
                data-dimmed={dimmed}
                data-featured={OVERVIEW_LANDMARKS.has(hotspot.entityId)}
                data-matched={Boolean(layer)}
                aria-pressed={selected}
                aria-label={`${name} — ${hotspot.caption}`}
                style={layer ? { '--marker-accent': LAYER_MAP[layer].color } as CSSProperties : undefined}
                onClick={() => onSelectHotspot(hotspot.entityId)}
                onKeyDown={moveBetweenMarkers}
              >
                <svg className="garden-diorama__pin" aria-hidden="true" viewBox="-11 -11 22 22">
                  <circle cx="0" cy="0" r="10" fill="#26382e" stroke="var(--marker-accent)" strokeWidth="1.7" />
                  {renderInSituSpotGlyph(props.entityMap.get(hotspot.entityId))}
                  {matches.length > 1 && <LayerPips layers={matches} />}
                </svg>
                <span className="garden-diorama__label" aria-hidden="true">
                  <strong>{hotspot.kilivila || hotspot.label}</strong>
                  {hotspot.kilivila && <span>{hotspot.label}</span>}
                  {matches.length > 1 && <span className="garden-diorama__matches">{matches.map(id => LAYER_MAP[id].label).join(' · ')}</span>}
                </span>
              </button>
            );
          })}
          {!perspective && threads.map((thread, index) => (
            <button
              key={thread.relationship.id}
              ref={(node) => { threadRefs.current[index] = node; }}
              type="button"
              className="garden-diorama__thread"
              data-primary={index === 0}
              aria-label={`Trace in Relations · ${thread.relationship.label}`}
              onClick={() => props.onTrace(thread.toHotspot.entityId)}
            >
              <span aria-hidden="true" className="garden-diorama__thread-dot" />
              <span aria-hidden="true" className="garden-diorama__label">{thread.verbLabel}</span>
            </button>
          ))}
        </div>
      </div>
      {!loading && (
        <div className="garden-diorama__camera">
          <div className="cg-zoom-controls" role="group" aria-label={perspective ? 'Walk and turn' : mapTool === 'pan' ? 'Pan the map' : 'Orbit the map'}>
            {directionButtons.map(({ direction, symbol, action, walkLabel }) => {
              const label = perspective ? walkLabel : `${mapTool === 'pan' ? 'Pan' : 'Orbit'} ${direction}`;
              return (
                <button
                  key={direction}
                  type="button"
                  className="cg-zoom-btn garden-diorama__direction"
                  aria-label={label}
                  title={label}
                  onPointerDown={(event) => {
                    if (!perspective || event.button !== 0) return;
                    event.currentTarget.focus({ preventScroll: true });
                    event.currentTarget.setPointerCapture(event.pointerId);
                    engineRef.current?.holdWalk(`pointer-${event.pointerId}`, action);
                  }}
                  onLostPointerCapture={(event) => engineRef.current?.releaseWalk(`pointer-${event.pointerId}`)}
                  onClick={(event) => {
                    if (!perspective) engineRef.current?.nudgeMap(direction);
                    else if (event.detail === 0) engineRef.current?.stepWalk(action);
                  }}
                >
                  {symbol}
                </button>
              );
            })}
          </div>
          <div className="cg-zoom-controls" role="group" aria-label="3D camera controls">
            <button type="button" className="cg-zoom-btn" onClick={() => setMarkersShown(!markersShown)}>
              {markersShown ? 'Hide markers' : 'Show markers'}
            </button>
            {perspective ? (
              <button type="button" className="cg-zoom-btn" onClick={() => changePerspective(perspective)}>Restart walk</button>
            ) : (
              <>
                <button type="button" className="cg-zoom-btn" aria-label="Zoom out" onClick={() => engineRef.current?.zoom(1.25)}>−</button>
                <button type="button" className="cg-zoom-btn" aria-label="Reset 3D view" onClick={() => props.onFocusZone('all')}>Reset</button>
                <button type="button" className="cg-zoom-btn" aria-label="Zoom in" onClick={() => engineRef.current?.zoom(0.8)}>+</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

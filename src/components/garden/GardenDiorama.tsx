import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { GardenHotspot, GardenZone, LayerId } from '../../types/atlas';
import type { SpatialConnectionThread } from './GardenLayerOverlays';
import type { createDiorama, ProjectedPoint } from './dioramaEngine';
import { LAYER_MAP, type SeasonalPalette } from './gardenConfig';
import { GardenIllustratedLandscape } from './GardenIllustratedLandscape';
import './GardenDiorama.css';

interface GardenDioramaProps {
  hotspots: GardenHotspot[];
  activeLayers: LayerId[];
  selectedEntityId: string | null;
  palette: SeasonalPalette;
  threads: SpatialConnectionThread[];
  zoneRequest: { id: GardenZone | 'all' };
  onSelectHotspot: (entityId: string) => void;
  onFocusZone: (zone: GardenZone | 'all') => void;
  onFailure: () => void;
}

const OVERVIEW_LANDMARKS = new Set(['composite-garden-map', 'rayboag', 'taytu', 'bwayma', 'baku']);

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
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const threadRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = useRef(props);
  const [loading, setLoading] = useState(true);
  current.current = props;

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    let cancelled = false;
    let firstFrame = true;

    const showFallback = () => {
      if (!cancelled) current.current.onFailure();
    };

    function onFrame(markers: ProjectedPoint[], links: ProjectedPoint[][]) {
      if (!viewport) return;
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
          alpha: true, antialias: true, powerPreference: 'low-power',
        });
        if (!context) {
          showFallback();
          return;
        }
        const { createDiorama: initialize } = await import('./dioramaEngine');
        if (cancelled) return;
        const options = current.current;
        engineRef.current = initialize({
          canvas, viewport, context, onFrame, onFailure: showFallback,
          onReset: () => current.current.onFocusZone('all'),
          hotspots: options.hotspots,
          palette: options.palette,
          layers: options.activeLayers,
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
    engineRef.current?.updateLayers(activeLayers);
  }, [activeLayers]);

  useEffect(() => {
    engineRef.current?.updateThreads(threads);
  }, [threads]);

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
    <div className="garden-diorama" data-season={palette.state} data-ready={!loading}>
      <p id="garden-diorama-instructions" className="garden-diorama__instructions">
        <span className="garden-diorama__pointer-help">Drag to rotate. Click the scene to use the arrow keys or scroll to zoom.</span>
        <span className="garden-diorama__touch-help">Drag to rotate. Pinch to zoom.</span>
        <span>Select a landmark marker to learn about it.</span>
      </p>
      <div className="garden-diorama__viewport" ref={viewportRef} aria-busy={loading}>
        <canvas
          ref={canvasRef}
          tabIndex={loading ? -1 : 0}
          aria-label="Orbit the 3D garden"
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
        <div className="garden-diorama__markers" role="group" aria-label="Garden landmarks">
          {hotspots.map((hotspot, index) => {
            const selected = selectedEntityId === hotspot.entityId;
            const layer = activeLayers.find((entry) => hotspot.layers.includes(entry));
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
                data-word={activeLayers.includes('words') && hotspot.layers.includes('words')
                  && OVERVIEW_LANDMARKS.has(hotspot.entityId)}
                aria-pressed={selected}
                aria-label={`${name} — ${hotspot.caption}`}
                style={layer ? { '--marker-accent': LAYER_MAP[layer].color } as CSSProperties : undefined}
                onClick={() => onSelectHotspot(hotspot.entityId)}
                onKeyDown={moveBetweenMarkers}
              >
                <span className="garden-diorama__pin" aria-hidden="true" />
                <span className="garden-diorama__label" aria-hidden="true">
                  <strong>{hotspot.kilivila || hotspot.label}</strong>
                  {hotspot.kilivila && <span>{hotspot.label}</span>}
                </span>
              </button>
            );
          })}
          {threads.map((thread, index) => (
            <button
              key={thread.relationship.id}
              ref={(node) => { threadRefs.current[index] = node; }}
              type="button"
              className="garden-diorama__thread"
              data-primary={index === 0}
              aria-label={`Follow relationship: ${thread.fromHotspot.label} ${thread.verbLabel} ${thread.toHotspot.label}`}
              onClick={() => onSelectHotspot(thread.toHotspot.entityId)}
            >
              <span aria-hidden="true" className="garden-diorama__thread-dot" />
              <span aria-hidden="true" className="garden-diorama__label">{thread.verbLabel}</span>
            </button>
          ))}
        </div>
        {!loading && (
          <div className="garden-diorama__camera" role="group" aria-label="3D camera controls">
            <button type="button" aria-label="Zoom in" onClick={() => engineRef.current?.zoom(0.8)}>+</button>
            <button type="button" aria-label="Zoom out" onClick={() => engineRef.current?.zoom(1.25)}>−</button>
            <button type="button" aria-label="Reset 3D view" onClick={() => props.onFocusZone('all')}>Reset</button>
          </div>
        )}
      </div>
    </div>
  );
}

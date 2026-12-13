import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { GardenHotspot, GardenZone, LayerId } from '../../types/atlas';
import type { SpatialConnectionThread } from './GardenLayerOverlays';
import { LAYER_DEFINITIONS, LAYER_MAP, type SeasonalPalette } from './gardenConfig';
import { createGardenWalk, type WalkAction, type WalkPerspective } from './gardenWalk';
import { gardenPrint } from './gardenPrint';
import { createArt, loadPlates } from './dioramaArt';
import { createLandscape, createSeason, disposeModels, hotspotAnchor, LANDSCAPE_BOUNDS, landHeight } from './gardenModel';

export { loadPlates };

export interface ProjectedPoint {
  x: number;
  y: number;
  visible: boolean;
}

interface DioramaOptions {
  canvas: HTMLCanvasElement;
  plates: Awaited<ReturnType<typeof loadPlates>>;
  viewport: HTMLElement;
  context: WebGL2RenderingContext;
  hotspots: GardenHotspot[];
  palette: SeasonalPalette;
  layers: LayerId[];
  threads: SpatialConnectionThread[];
  zone: GardenZone | 'all';
  onFrame: (markers: ProjectedPoint[], links: ProjectedPoint[][]) => void;
  onFailure: () => void;
  onReset: () => void;
  onExitWalk: () => void;
}

const zoneBounds: Record<GardenZone, [x: number, z: number, width: number, depth: number]> = {
  reef_coast: [-41, 2, 26, 30],
  rayboag_odila: [-25, 0, 19, 30],
  buyagu_garden: [1, 0, 33, 33],
  village_baku: [34, 0, 29, 31],
};
const overviewAngle = new THREE.Vector3(-0.065, 0.79, 0.76).normalize();
const narrowOverviewAngle = new THREE.Vector3(-0.13, 1.25, 0.64).normalize();
const closeAngle = new THREE.Vector3(-0.085, 0.78, 0.85).normalize();
const up = new THREE.Vector3(0, 1, 0);

export type MapTool = 'pan' | 'orbit';
export type Direction = 'up' | 'down' | 'left' | 'right';

const directionKeys: Record<string, Direction | undefined> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
};
const mapDirections: Record<Direction, [number, number]> = {
  up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0],
};
const walkKeys: Record<string, WalkAction | undefined> = {
  ArrowUp: 'forward', w: 'forward', ArrowDown: 'back', s: 'back',
  ArrowLeft: 'turnLeft', ArrowRight: 'turnRight', a: 'stepLeft', d: 'stepRight',
  PageUp: 'lookUp', PageDown: 'lookDown',
};

export function createDiorama(options: DioramaOptions) {
  const { canvas, viewport, context, hotspots, onFrame, onFailure } = options;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const print = gardenPrint(renderer);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 850);
  const controls = new OrbitControls(camera, canvas);
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = 1.28;
  controls.minDistance = 9;
  controls.maxDistance = 500;
  controls.enablePan = true;
  controls.panSpeed = 1.1;
  controls.zoomToCursor = true;
  controls.cursor.set(-3, 1, 0);
  controls.maxTargetRadius = 67;
  controls.rotateSpeed = 0.64;
  controls.zoomSpeed = 0.82;
  controls.cursorStyle = 'grab';
  const walk = createGardenWalk();
  let tool: MapTool = 'orbit';
  let perspective: WalkPerspective | null = null;
  const walkInputs = new Map<string, WalkAction>();
  let lastWalkFrame = 0;
  let walkDrag: { pointerId: number; x: number; y: number } | undefined;
  const sky = new THREE.Color();
  const haze = new THREE.Fog(sky, 18, 86);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hemisphere = new THREE.HemisphereLight(0xffffff, '#e5d5c0');
  const sunlight = new THREE.DirectionalLight();
  sunlight.position.set(-39, 58, 31);
  sunlight.castShadow = true;
  sunlight.shadow.camera.left = -66;
  sunlight.shadow.camera.right = 66;
  sunlight.shadow.camera.top = 60;
  sunlight.shadow.camera.bottom = -60;
  sunlight.shadow.camera.far = 150;
  sunlight.shadow.camera.updateProjectionMatrix();
  sunlight.shadow.mapSize.set(2048, 2048);
  sunlight.shadow.normalBias = 0.055;
  sunlight.shadow.radius = 2;
  sunlight.shadow.bias = -0.0004;
  const villageLight = new THREE.PointLight('#ffcb76', 0, 24);
  villageLight.position.set(36, 11, 2);
  scene.add(hemisphere, sunlight, villageLight);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const art = createArt(options.plates);
  const garden = createLandscape(art);
  let season = createSeason(options.palette, art);
  let layerFeatures = new THREE.Group();
  let connections = new THREE.Group();
  scene.add(garden, season, layerFeatures, connections);
  const anchors = hotspots.map(hotspotAnchor);
  const byId = new Map(hotspots.map((spot, index) => [spot.id, anchors[index]]));
  let threadPositions: THREE.Vector3[][] = [];
  let width = 0;
  let height = 0;
  let aspect = 1;
  let currentZone = options.zone;
  let mapZone = currentZone;
  let cameraMoved = false;
  let frame = 0;
  let closed = false;
  let flight: {
    at: number;
    origin: THREE.Vector3;
    target: THREE.Vector3;
    destination: THREE.Vector3;
    nextTarget: THREE.Vector3;
  } | undefined;

  const projected = new THREE.Vector3();
  function project(point: THREE.Vector3): ProjectedPoint {
    projected.copy(point).project(perspective ? walk.camera : camera);
    const x = (projected.x + 1) * width / 2;
    const y = (1 - projected.y) * height / 2;
    return { x, y, visible: (!perspective || point.distanceToSquared(walk.camera.position) < 25 ** 2) && projected.z >= -1 && projected.z <= 1
      && x >= 16 && x <= width - 16 && y >= 16 && y <= height - 16 };
  }

  function invalidate() {
    if (!frame && !closed) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!width || !height || closed) return;
    if (perspective && walkInputs.size) {
      if (lastWalkFrame) {
        const elapsed = Math.min(0.1, (now - lastWalkFrame) / 1000);
        walk.advance(new Set(walkInputs.values()), elapsed);
      }
      lastWalkFrame = now;
      invalidate();
    }
    if (flight) {
      const progress = reduceMotion.matches ? 1 : Math.min(1, (now - flight.at) / 450);
      const easing = 1 - Math.pow(1 - progress, 3);
      camera.position.lerpVectors(flight.origin, flight.destination, easing);
      controls.target.lerpVectors(flight.target, flight.nextTarget, easing);
      controls.update();
      if (progress === 1) flight = undefined;
      else invalidate();
    }
    try {
      print.draw(scene, perspective ? walk.camera : camera);
    } catch {
      onFailure();
      return;
    }
    onFrame(anchors.map(project), perspective ? [] : threadPositions.map((points) => points.map(project)));
  }

  function cameraPose(zone: GardenZone | 'all') {
    const overview = zone === 'all';
    const direction = overview ? (aspect < 1.25 ? narrowOverviewAngle : overviewAngle) : closeAngle;
    const bounds = LANDSCAPE_BOUNDS.clone();
    if (zone !== 'all') {
      const [x, z, w, d] = zoneBounds[zone];
      bounds.min.set(x - w / 2, 0, z - d / 2);
      bounds.max.set(x + w / 2, 6.4, z + d / 2);
    }
    const target = bounds.getCenter(new THREE.Vector3());
    if (overview) target.set(-2, 1, 2.5);
    else target.z += 1.8;
    const right = up.clone().cross(direction).normalize();
    const vertical = direction.clone().cross(right).normalize();
    const tanVertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let distance = 0;
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const corner = new THREE.Vector3(x, y, z).sub(target);
          const fitWidth = Math.abs(corner.dot(right)) / (tanVertical * aspect * (overview ? 1 : 0.98));
          const fitHeight = Math.abs(corner.dot(vertical)) / (tanVertical * (overview ? 1.02 : 1.08));
          distance = Math.max(distance, corner.dot(direction) + Math.max(fitWidth, fitHeight));
        }
      }
    }
    return { target, position: target.clone().addScaledVector(direction, distance) };
  }

  function focus(zone: GardenZone | 'all', animate = true) {
    currentZone = zone;
    if (perspective) {
      clearWalkInput();
      walk.goTo(perspective, zone);
      invalidate();
      return;
    }
    mapZone = zone;
    cameraMoved = false;
    const { target, position } = cameraPose(zone);
    if (animate && !reduceMotion.matches && width && height) {
      flight = {
        at: performance.now(),
        origin: camera.position.clone(),
        target: controls.target.clone(),
        destination: position,
        nextTarget: target,
      };
    } else {
      flight = undefined;
      camera.position.copy(position);
      controls.target.copy(target);
      controls.update();
    }
    invalidate();
  }

  function resize() {
    const bounds = viewport.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    walk.camera.aspect = aspect;
    walk.camera.updateProjectionMatrix();
    renderer.setPixelRatio(THREE.MathUtils.clamp(window.devicePixelRatio || 1, 1.25, 1.65));
    renderer.setSize(width, height, false);
    if (!perspective && !cameraMoved) focus(currentZone, false);
    else invalidate();
  }

  function interruptFlight() {
    flight = undefined;
    cameraMoved = true;
  }

  function zoom(factor: number) {
    interruptFlight();
    const offset = camera.position.clone().sub(controls.target);
    const distance = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(distance));
    controls.update();
    invalidate();
  }

  function setMapTool(nextTool: MapTool) {
    tool = nextTool;
    controls.mouseButtons.LEFT = tool === 'pan' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.touches.ONE = tool === 'pan' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  }

  function nudgeMap(direction: Direction, mapTool = tool) {
    interruptFlight();
    const [x, y] = mapDirections[direction];
    const offset = camera.position.clone().sub(controls.target);
    if (mapTool === 'pan') {
      const distance = offset.length() * 0.055;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
      const vertical = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      controls.target.addScaledVector(right, x * distance).addScaledVector(vertical, y * distance);
      camera.position.copy(controls.target).add(offset);
    } else {
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta -= x * 0.1;
      spherical.phi = THREE.MathUtils.clamp(spherical.phi - y * 0.1, controls.minPolarAngle, controls.maxPolarAngle);
      camera.position.setFromSpherical(spherical).add(controls.target);
    }
    controls.update();
    invalidate();
  }

  function setPerspective(nextPerspective: WalkPerspective | null) {
    clearWalkInput();
    perspective = nextPerspective;
    controls.enabled = !perspective;
    scene.background = perspective ? sky : null;
    scene.fog = perspective ? haze : null;
    layerFeatures.visible = !perspective;
    connections.visible = !perspective;
    if (perspective) {
      flight = undefined;
      walk.goTo(perspective, 'all');
    } else if (mapZone !== currentZone) {
      focus(currentZone, false);
    }
    invalidate();
  }

  function stepWalk(action: WalkAction) {
    if (!perspective) return;
    walk.advance(new Set([action]), 0.14);
    invalidate();
  }

  function holdWalk(source: string, action: WalkAction) {
    if (!perspective || walkInputs.has(source)) return;
    if (!walkInputs.size) {
      lastWalkFrame = 0;
      stepWalk(action);
    }
    walkInputs.set(source, action);
    invalidate();
  }

  function releaseWalk(source: string) {
    walkInputs.delete(source);
    if (!walkInputs.size) lastWalkFrame = 0;
  }

  function clearWalkInput() {
    walkInputs.clear();
    lastWalkFrame = 0;
    if (walkDrag && canvas.hasPointerCapture(walkDrag.pointerId)) canvas.releasePointerCapture(walkDrag.pointerId);
    walkDrag = undefined;
  }

  function handleKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (perspective) {
      const action = walkKeys[event.key] ?? walkKeys[key];
      if (action) {
        event.preventDefault();
        holdWalk(event.code || key, action);
      } else if (key === 'home' || key === 'escape') {
        event.preventDefault();
        if (key === 'escape') options.onExitWalk();
        else setPerspective(perspective);
      }
      return;
    }

    const direction = directionKeys[event.key];
    if (direction) {
      event.preventDefault();
      nudgeMap(direction, event.shiftKey ? 'pan' : tool);
    } else if (key === '+' || key === '=') {
      event.preventDefault();
      zoom(0.8);
    } else if (key === '-') {
      event.preventDefault();
      zoom(1.25);
    } else if (key === 'home') {
      event.preventDefault();
      options.onReset();
    }
  }

  function handleKeyUp(event: KeyboardEvent) {
    releaseWalk(event.code || event.key.toLowerCase());
  }

  function allowPageWheel(event: WheelEvent) {
    if (document.activeElement !== canvas || event.ctrlKey || event.metaKey) event.stopImmediatePropagation();
  }

  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType !== 'touch') canvas.focus({ preventScroll: true });
    if (!perspective || walkDrag || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    walkDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function handlePointerMove(event: PointerEvent) {
    if (walkDrag?.pointerId !== event.pointerId) return;
    walk.look((walkDrag.x - event.clientX) * 0.006, (walkDrag.y - event.clientY) * 0.006);
    walkDrag.x = event.clientX;
    walkDrag.y = event.clientY;
    invalidate();
  }

  function endLook(event: PointerEvent) {
    if (walkDrag?.pointerId === event.pointerId) walkDrag = undefined;
  }

  function handleContextLoss(event: Event) {
    event.preventDefault();
    onFailure();
  }

  function lightForSeason(palette: SeasonalPalette) {
    sky.set(palette.showFestiveGlow ? '#777f88' : '#dee5db');
    haze.color.copy(sky);
    villageLight.intensity = palette.showFestiveGlow ? 148 : 0;
    hemisphere.color.set(palette.showFestiveGlow ? '#c0d6fc' : '#f6fafb');
    hemisphere.intensity = palette.showFestiveGlow ? 1.32 : 1.79;
    sunlight.color.set(palette.showFestiveGlow ? '#efca92' : '#fff9ed');
    sunlight.intensity = palette.showFestiveGlow ? 1.13 : 2.15;
    renderer.shadowMap.needsUpdate = true;
  }

  function updateSeason(palette: SeasonalPalette) {
    const next = createSeason(palette, art);
    scene.remove(season);
    disposeModels(season);
    season = next;
    scene.add(season);
    lightForSeason(palette);
    invalidate();
  }

  function updateLayers(layers: LayerId[]) {
    scene.remove(layerFeatures);
    disposeModels(layerFeatures);
    layerFeatures = new THREE.Group();
    for (const layer of layers) {
      const material = new THREE.LineBasicMaterial({ color: LAYER_MAP[layer].color, transparent: true, opacity: 0.8, depthTest: false });
      hotspots.forEach((spot, index) => {
        if (!spot.layers.includes(layer)) return;
        const { x, z } = anchors[index];
        const radius = 0.58 + LAYER_DEFINITIONS.findIndex((definition) => definition.id === layer) * 0.17;
        const points = Array.from({ length: 25 }, (_, step) => {
          const angle = step / 24 * Math.PI * 2;
          const px = x + radius * Math.cos(angle);
          const pz = z + radius * Math.sin(angle);
          return new THREE.Vector3(px, Math.max(0, landHeight(px, pz)) + 0.29, pz);
        });
        layerFeatures.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material));
      });
      if (!layerFeatures.children.some((item) => item instanceof THREE.Line && item.material === material)) material.dispose();
    }
    layerFeatures.visible = !perspective;
    scene.add(layerFeatures);
    invalidate();
  }

  function updateThreads(threads: SpatialConnectionThread[]) {
    scene.remove(connections);
    disposeModels(connections);
    connections = new THREE.Group();
    threadPositions = [];
    threads.forEach((thread, index) => {
      const from = byId.get(thread.fromHotspot.id) ?? hotspotAnchor(thread.fromHotspot);
      const to = byId.get(thread.toHotspot.id) ?? hotspotAnchor(thread.toHotspot);
      const control = from.clone().lerp(to, 0.5);
      control.y = Math.max(from.y, to.y) + 4.4 + Math.min(8, from.distanceTo(to) * 0.22);
      control.z += (index % 2 === 0 ? 1 : -1) * (1.1 + index * 0.18);
      const arc = new THREE.QuadraticBezierCurve3(from, control, to);
      const tint = LAYER_MAP[thread.relationship.layers[0]]?.color ?? '#e8c879';
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc.getPoints(34)),
        new THREE.LineBasicMaterial({ color: tint, depthTest: false, transparent: true, opacity: index ? 0.67 : 0.98 }));
      line.renderOrder = 3;
      connections.add(line);
      // Sample around the arc's midpoint so its label can avoid nearby landmark buttons.
      threadPositions.push([0.5, 0.41, 0.6, 0.32, 0.69, 0.24, 0.77].map((t) => arc.getPoint(t)));
    });
    connections.visible = !perspective;
    scene.add(connections);
    invalidate();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', interruptFlight);
  canvas.addEventListener('wheel', allowPageWheel, { capture: true, passive: true });
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('lostpointercapture', endLook);
  canvas.addEventListener('blur', clearWalkInput);
  window.addEventListener('blur', clearWalkInput);
  document.addEventListener('visibilitychange', clearWalkInput);
  canvas.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('keydown', handleKey);
  canvas.addEventListener('webglcontextlost', handleContextLoss);
  reduceMotion.addEventListener('change', invalidate);

  lightForSeason(options.palette);
  updateLayers(options.layers);
  updateThreads(options.threads);
  resize();

  return {
    focus,
    zoom,
    nudgeMap,
    setMapTool,
    setPerspective,
    stepWalk,
    holdWalk,
    releaseWalk,
    updateSeason,
    updateLayers,
    updateThreads,
    dispose() {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.removeEventListener('change', invalidate);
      controls.removeEventListener('start', interruptFlight);
      controls.dispose();
      canvas.removeEventListener('wheel', allowPageWheel, true);
      clearWalkInput();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('lostpointercapture', endLook);
      canvas.removeEventListener('blur', clearWalkInput);
      window.removeEventListener('blur', clearWalkInput);
      document.removeEventListener('visibilitychange', clearWalkInput);
      canvas.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('keydown', handleKey);
      canvas.removeEventListener('webglcontextlost', handleContextLoss);
      reduceMotion.removeEventListener('change', invalidate);
      disposeModels(scene, true);
      sunlight.shadow.dispose();
      print.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

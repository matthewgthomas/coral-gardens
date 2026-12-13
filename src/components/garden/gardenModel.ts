import * as THREE from 'three';
import type { GardenHotspot } from '../../types/atlas';
import type { SeasonalPalette } from './gardenConfig';
import { paintGround, randomFrom, type GardenArt } from './dioramaArt';
import { geometry, materialFor, type Shape } from './gardenShapes';

type Position = [x: number, y: number, z: number];
type Point = [x: number, z: number];

export const LANDSCAPE_BOUNDS = new THREE.Box3(
  new THREE.Vector3(-58, -3, -28),
  new THREE.Vector3(52, 8, 28),
);

const PLOTS = [
  [-14, -16, -1, -8], [1, -16, 18, -8],
  [-14, -6, -1, 1], [1, -6, 18, 1],
  [-14, 5, -1, 16], [1, 5, 18, 16],
];
const VILLAGE: Point = [36, 1];
const STOREHOUSE: Point = [34.4, -5.4];
const FENCE = { west: -15.1, east: 19, north: -16.9, south: 17 };
const STILES: Point[] = [[FENCE.west, 12.8], [FENCE.east, 3]];
const PATH: Point[] = [[-34, 10], [-30, 8], [-25, 8], [-19, 11], STILES[0], [-9, 3], [0, 3], [10, 3], STILES[1], [23, 5], [28, 5], [36, 1]];

function villageRing(count: number, radius: Point, offset: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + offset) * 2 * Math.PI / count;
    return {
      x: VILLAGE[0] + Math.sin(angle) * radius[0],
      z: VILLAGE[1] + Math.cos(angle) * radius[1],
      angle: angle + Math.PI,
    };
  });
}
const dwellings = villageRing(12, [10.1, 13.05], 0.45).filter(({ x, z }) => x >= 29 || Math.abs(z - 5) >= 3.5);
const yamHouses = villageRing(8, [5.15, 6.75], 0.4);
const mainStorehouse = { x: 36, z: -1.3, angle: -0.44 };

function coast(z: number): number {
  return -34 + Math.sin(z * 0.18) * 1.2 + Math.sin(z * 0.43) * 0.55 + 0.28 * Math.sin(z * 1.35);
}

export function landHeight(x: number, z: number): number {
  const shore = coast(z);
  if (x <= shore) return -0.17;
  const shelf = Math.min(1, (x - shore) / 4);
  const ridge = Math.exp(-Math.pow((x + 27 + Math.sin(z * 0.17)) / 3.5, 2));
  const terrace = 1.7 + 0.13 * Math.sin(x * 0.64) * Math.cos(z * 0.55);
  return shelf * (terrace + ridge * (2.7 + 0.48 * Math.cos(z * 0.47))) - 0.17;
}

// Walk along the paths and around the buildings, with the two stiles crossing the fence.
export function canWalkAt(x: number, z: number) {
  if (z < -25.8 || z > 25.8 || x < coast(z) + 0.65 || x > 49.3) return false;

  const nearVerticalFence = z >= FENCE.north && z <= FENCE.south
    && (Math.abs(x - FENCE.west) < 0.34 || Math.abs(x - FENCE.east) < 0.34);
  const nearHorizontalFence = x >= FENCE.west && x <= FENCE.east
    && (Math.abs(z - FENCE.north) < 0.34 || Math.abs(z - FENCE.south) < 0.34);
  if (nearHorizontalFence || (nearVerticalFence && !STILES.some(([sx, sz]) =>
    Math.abs(x - sx) < 0.34 && Math.abs(z - sz) < 0.57))) return false;
  if (PLOTS.some(([left, back, right, front]) =>
    x > left + 0.12 && x < right - 0.12 && z > back + 0.12 && z < front - 0.12)) return false;

  return !villageFootprints.some(([px, pz, radius]) => Math.hypot(px - x, pz - z) < radius);
}

const villageFootprints = [
  ...dwellings.map(({ x, z }) => [x, z, 1.62]),
  ...yamHouses.map(({ x, z }) => [x, z, 1.46]),
  [mainStorehouse.x, mainStorehouse.z, 2.03],
];

export function walkSurfaceHeight(x: number, z: number) {
  let elevation = landHeight(x, z);
  for (const [sx, sz] of STILES) {
    if (Math.abs(z - sz) < 0.57) elevation += Math.max(0, 1.22 - Math.abs(x - sx) * 1.07);
  }
  return elevation;
}

export function hotspotAnchor(hotspot: GardenHotspot): THREE.Vector3 {
  const siteAnchors: Record<string, Point> = {
    baku: VILLAGE,
    bwayma: STOREHOUSE,
    kali: [FENCE.west, -0.4],
    pisila: STILES[0],
  };
  const [x, z] = siteAnchors[hotspot.entityId] ?? [(hotspot.x - 500) / 10, (hotspot.y - 340) / 10];
  const elevation: Record<string, number> = {
    bwayma: 5, taytu: 3.9, kavatam: 4.6, kamkokola: 4.1,
    kaboma: 4.8, kali: 2.1, kalimomyo: 2.6, odila: 2.4,
  };
  return new THREE.Vector3(x, landHeight(x, z) + (elevation[hotspot.entityId] ?? 1.4), z);
}

const pigments = new Map<string, THREE.Color>();

function inkColor(color: string | THREE.Color) {
  if (color instanceof THREE.Color) return color;
  let paint = pigments.get(color);
  if (!paint) {
    paint = new THREE.Color(color);
    pigments.set(color, paint);
  }
  return paint;
}

function varied(color: string, random: () => number, range = 0.23): THREE.Color {
  return inkColor(color).clone().multiplyScalar(1 + (random() - 0.5) * range);
}

function batches() {
  const instances = new Map<Shape, { matrices: number[]; colors: number[] }>();
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const center = new THREE.Vector3();
  const delta = new THREE.Vector3();
  const size = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  // Write into contiguous buffers instead of allocating a matrix and a colour per leaf.
  function store(shape: Shape, color: string | THREE.Color) {
    let batch = instances.get(shape);
    if (!batch) {
      batch = { matrices: [], colors: [] };
      instances.set(shape, batch);
    }
    matrix.compose(center, turn, size).toArray(batch.matrices, batch.matrices.length);
    inkColor(color).toArray(batch.colors, batch.colors.length);
  }

  return {
    add(shape: Shape, position: Position, scale: Position, color: string | THREE.Color, rotation: Position = [0, 0, 0]) {
      center.fromArray(position);
      size.fromArray(scale);
      turn.setFromEuler(euler.set(...rotation, 'YXZ'));
      store(shape, color);
    },
    beam(from: Position, to: Position, width: number, color: string | THREE.Color) {
      center.fromArray(from);
      delta.fromArray(to).sub(center);
      const length = delta.length();
      if (length < 0.001) return;
      center.addScaledVector(delta, 0.5);
      size.set(width, length, width);
      turn.setFromUnitVectors(up, delta.divideScalar(length));
      store('pole', color);
    },
    finish(art: GardenArt): THREE.Group {
      const group = new THREE.Group();
      for (const [shape, { matrices, colors }] of instances) {
        const mesh = new THREE.InstancedMesh(geometry[shape](), materialFor(shape, art), colors.length / 3);
        mesh.instanceMatrix.array.set(matrices);
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(colors), 3);
        // Batches span the whole plate. Avoid walking every instance again for culling.
        mesh.boundingSphere = LANDSCAPE_BOUNDS.getBoundingSphere(new THREE.Sphere());
        mesh.castShadow = shape !== 'sprays' && shape !== 'blades';
        mesh.receiveShadow = true;
        group.add(mesh);
      }
      return group;
    },
  };
}

type Batches = ReturnType<typeof batches>;

function surface(positions: number[], colors: number[], indices: number[], uv?: number[]): THREE.BufferGeometry {
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (uv) mesh.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

function grid(indices: number[], width: number, depth: number) {
  for (let j = 0; j < depth; j++) {
    for (let i = 0; i < width; i++) {
      const a = j * (width + 1) + i;
      const b = a + width + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
}

function makeTerrain(art: GardenArt) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  const random = randomFrom(44);
  const width = 114;
  const depth = 88;

  for (let j = 0; j <= depth; j++) {
    const z = (j / depth - 0.5) * 53;
    const west = coast(z);
    const east = 50 + 0.6 * Math.sin(z * 0.3) + random() * 0.5;
    for (let i = 0; i <= width; i++) {
      const x = THREE.MathUtils.lerp(west, east, i / width);
      const y = landHeight(x, z);
      positions.push(x, y, z);
      uv.push((x + 38) / 90, 1 - j / depth);
      const light = 0.98 + Math.sin(x * 0.73 + z * 0.21) * Math.cos(z * 0.76 - x * 0.12) * 0.12 + (random() - 0.5) * 0.18;
      colors.push(light, light, light);
    }
  }
  grid(indices, width, depth);
  const path = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const ground = new THREE.Mesh(surface(positions, colors, indices, uv),
    new THREE.MeshLambertMaterial({ map: paintGround(art, path, VILLAGE), vertexColors: true }));
  ground.receiveShadow = true;
  ground.castShadow = true;

  const perimeter: number[] = [];
  for (let i = 0; i <= width; i++) perimeter.push(i);
  for (let j = 1; j <= depth; j++) perimeter.push(j * (width + 1) + width);
  for (let i = width - 1; i >= 0; i--) perimeter.push(depth * (width + 1) + i);
  for (let j = depth - 1; j >= 0; j--) perimeter.push(j * (width + 1));

  const edgePositions: number[] = [];
  const edgeColors: number[] = [];
  const edgeIndices: number[] = [];
  const edgeUV: number[] = [];
  perimeter.forEach((index, step) => {
    const offset = index * 3;
    const [x, y, z] = positions.slice(offset, offset + 3);
    const foot = -2.62 - 0.14 * Math.sin(x * 1.2 + z) - 0.19 * random();
    for (const [layer, height] of [y, y - 0.22, foot + 0.31, foot].entries()) {
      const light = [0.57, 1.14, 1.46, 0.72][layer] * (0.85 + 0.3 * random());
      edgePositions.push(x, height, z);
      edgeColors.push(light, light, light);
      edgeUV.push(step / 32, (height - foot) / (y - foot));
      if (step && layer) {
        const a = step * 4 + layer;
        const b = a - 4;
        edgeIndices.push(a, b, a - 1, a - 1, b, b - 1);
      }
    }
  });
  const strata = new THREE.Mesh(surface(edgePositions, edgeColors, edgeIndices, edgeUV),
    new THREE.MeshLambertMaterial({ map: art.bank, vertexColors: true, side: THREE.DoubleSide }));
  strata.receiveShadow = true;
  strata.castShadow = true;
  return new THREE.Group().add(ground, strata);
}

function lagoon(art: GardenArt) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  const random = randomFrom(173);
  const width = 18;
  const depth = 96;
  const ripples: number[] = [];

  // Sample just the underwater reef from the atlas plate. The last few metres
  // lighten over the shelf, where the surf follows the model's own shoreline.
  for (let j = 0; j <= depth; j++) {
    const z = (j / depth - 0.5) * 53;
    const edge = coast(z) + 0.66;
    const outer = -56.4 + 0.55 * Math.sin(z * 0.21) + 2.4 * Math.pow(Math.abs(z) / 26.5, 7);
    for (let i = 0; i <= width; i++) {
      const t = i / width;
      const x = THREE.MathUtils.lerp(outer, edge, t);
      const v = j / depth * 0.61;
      const u = t * (182 + 7 * Math.cos(v * 21));
      uv.push(u / 1536, 1 - v);
      const light = 0.78 + t * 0.31 + random() * 0.1;
      const shallows = THREE.MathUtils.smoothstep(t, 0.53, 1);
      positions.push(x, -0.03, z);
      colors.push(light + shallows * 0.93, light + shallows * 0.56, light + shallows * 0.34);
    }
  }
  grid(indices, width, depth);
  const water = new THREE.Mesh(surface(positions, colors, indices, uv),
    new THREE.MeshLambertMaterial({ vertexColors: true, map: art.panorama }));
  water.receiveShadow = true;

  for (let j = 0; j < 620; j++) {
    const z = random() * 52 - 26;
    const x = THREE.MathUtils.lerp(-54, coast(z) - 1.3, random());
    const len = 0.12 + random() ** 2 * 0.83;
    ripples.push(x, 0.018, z, x + len, 0.018, z - len * 0.21);
  }
  for (let row = 0; row < 8; row++) {
    let prev = 0;
    for (let j = 0; j <= 530; j++) {
      const z = j / 10 - 26.5;
      const x = coast(z) - 0.28 - row * 0.18 + 0.17 * Math.sin(z * 3 + row / 3) + random() * 0.48;
      if (j && random() > row * 0.125) ripples.push(prev, 0.02, z - 0.1, x, 0.02, z);
      prev = x;
    }
  }
  const gleam = new THREE.BufferGeometry();
  gleam.setAttribute('position', new THREE.Float32BufferAttribute(ripples, 3));
  const lines = new THREE.LineSegments(gleam, new THREE.LineBasicMaterial({ color: '#fbf9e8', transparent: true, opacity: 0.83 }));

  const front = positions.slice(depth * (width + 1) * 3);
  const back = positions.slice(0, (width + 1) * 3);
  const west = positions.filter((_, index) => Math.floor(index / 3) % (width + 1) === 0);
  const skirt = new THREE.Group();
  for (const margin of [front, back, west]) {
    const section: number[] = [];
    const shades: number[] = [];
    const faces: number[] = [];
    for (let i = 0; i < margin.length; i += 3) {
      section.push(margin[i], -0.03, margin[i + 2], margin[i], -2.74, margin[i + 2]);
      const shoal = THREE.MathUtils.smoothstep(margin[i], -55, -33);
      shades.push(0.07 + shoal * 0.25, 0.34 + shoal * 0.36, 0.32 + shoal * 0.27, 0.012, 0.09 + shoal * 0.12, 0.108 + shoal * 0.09);
      const a = i / 3 * 2;
      if (i) faces.push(a - 2, a - 1, a, a, a - 1, a + 1);
    }
    skirt.add(new THREE.Mesh(surface(section, shades, faces),
      new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }
  return new THREE.Group().add(water, lines, skirt);
}

function canoe(items: Batches) {
  const local = (x: number, y: number, z: number): Position => [-39.7 + x, y, 10.7 + z - x * 0.35];
  for (const side of [-1, 1]) {
    const hull = (i: number, h: number) => {
      const t = i / 10;
      return local(3.5 * t, h + Math.pow(t, 4) * 0.47, side * (1 - t * t) * (0.42 + h * 0.41));
    };
    for (let i = -10; i < 10; i++) {
      for (const h of [0, 0.13, 0.26, 0.39]) {
        items.beam(hull(i, h), hull(i + 1, h), 0.18, h === 0.39 ? '#e7c492' : '#865632');
      }
    }
    items.beam(local(side * 1.4, 0.47, 0.6), local(side * 1.4, 0.33, -1.85), 0.105, '#dbc38a');
  }
  items.beam(local(-2.45, 0.1, -1.85), local(2.45, 0.1, -1.85), 0.24, '#ac7c4b');
  for (let i = -3; i <= 3; i++) {
    const length = 3.2 - Math.abs(i) * 0.32;
    items.beam(local(-length, 0.1, i * 0.12), local(length, 0.1, i * 0.12), 0.165, '#5d402d');
  }
}

function palm(items: Batches, x: number, z: number, tall: number, random: () => number) {
  const ground = landHeight(x, z);
  const tiltX = (random() - 0.5) * tall * 0.48;
  const tiltZ = (random() - 0.5) * tall * 0.43;
  const trunk = (t: number): Position => [x + tiltX * t ** 1.5, ground + t * tall, z + tiltZ * t ** 1.5];
  const crown = trunk(1);
  for (let i = 0; i < 12; i++) {
    const width = 0.36 - 0.012 * i;
    items.beam(trunk(i / 12), trunk((i + 1) / 12), width, varied('#bba683', random, 0.5));
    items.beam(trunk(i / 12), trunk((i + 0.13) / 12), width + 0.04, '#6a553a');
  }
  for (let i = 0; i < 14; i++) {
    const length = tall * (0.36 + random() * 0.19) * (i >= 11 ? 0.75 : 1);
    const color = i < 6 ? '#4a5d37' : i < 10 ? '#848d45' : '#abb55a';
    items.add('frond', crown, [length, length * 0.95, length], varied(color, random, 0.36),
      [0, i * 2.4 + random() * 0.46, i * 0.076 - 0.32]);
    const a = i * 2.4;
    items.add('stone', [crown[0] + Math.sin(a) * 0.26, crown[1] - i * 0.031, crown[2] + Math.cos(a) * 0.26],
      [0.16, 0.22, 0.16], i % 2 ? '#95743e' : '#bd963d');
  }
}

function bushTree(items: Batches, x: number, z: number, size: number, random: () => number) {
  const y = landHeight(x, z);
  const trunk: Position = [x + 0.12, y + size * 0.9, z - 0.08];
  if (size > 1) items.beam([x, y, z], trunk, size * 0.19, '#725d40');
  const shade = 0.77 + random() * 0.81;
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + x;
    const radius = i === 0 ? 0 : size * (0.39 + random() * 0.35);
    const scale = size * (0.52 + random() * 0.29);
    const top: Position = [x + Math.sin(a) * radius, y + size * (i ? 1.02 + random() * 0.55 : 1.73), z + Math.cos(a) * radius];
    if (size > 1.15) {
      items.beam(trunk, top, size * 0.066, '#937b59');
      if (size > 2.4) items.beam([top[0], y, top[2]], trunk, 0.19, '#8e7652');
    }
    const tint = inkColor(i % 3 ? '#e5e8e8' : '#c5e5e5').clone().multiplyScalar(shade * (i ? 1 : 1.34));
    const spread: Position = [scale, scale * 0.64, scale * (0.84 + random() * 0.35)];
    const turn: Position = [0.27, a, 0.1];
    items.add('crown', top, spread, tint, turn);
    if (scale > 0.75) {
      const tips = inkColor(i % 3 ? '#fffbe5' : '#c5e7dd').clone().multiplyScalar(0.75 * shade);
      items.add('sprays', top, spread, tips, turn);
    }
  }
}

function house(items: Batches, x: number, z: number, angle: number, scale: number, storage: boolean, fullness = 0) {
  const ground = landHeight(x, z);
  const local = (dx: number, y: number, dz: number): Position => [
    x + (dx * Math.cos(angle) + dz * Math.sin(angle)) * scale,
    ground + y * scale,
    z + (-dx * Math.sin(angle) + dz * Math.cos(angle)) * scale,
  ];
  const put = (shape: Shape, p: Position, size: Position, color: string) =>
    items.add(shape, local(...p), size.map((part) => part * scale) as Position, color, [0, angle, 0]);

  for (const dx of [-0.92, 0.92]) {
    for (const dz of [-0.73, 0.73]) {
      put('stone', [dx, 0.16, dz], [0.25, 0.2, 0.23], '#bbb198');
      put('pole', [dx, 0.66, dz], [0.2, 1.16, 0.2], '#614e36');
    }
  }
  put('cube', [0, 0.98, 0], [2.35, 0.18, 1.9], '#795336');

  if (storage) {
    const pileLayers = Math.ceil(fullness * 6);
    for (let row = 0; row < pileLayers; row++) {
      const half = 3 - Math.floor(row / 2);
      for (let index = -half; index <= half; index++) {
        const tuber = (row + index) % 2 ? '#b68a59' : '#997043';
        for (const dz of [-0.55, 0, 0.55]) {
          put('stone', [index * 0.25, 1.17 + row * 0.19, dz], [0.16, 0.13, 0.26], tuber);
        }
      }
    }
    for (let row = 0; row < 5; row++) {
      const y = 1.13 + row * 0.26;
      for (const side of [-1, 1]) {
        items.beam(local(-1.15, y, side * 0.87), local(1.15, y, side * 0.87), 0.107 * scale, '#79563e');
        items.beam(local(side * 1.07, y, -0.88), local(side * 1.07, y, 0.88), 0.102 * scale, '#896648');
      }
    }
  } else {
    put('cube', [0, 1.57, 0], [2.15, 1.08, 1.7], '#977b53');
    for (let i = -5; i <= 5; i++) put('cube', [i * 0.19, 1.57, 0.86], [0.044, 1.06, 0.035], '#b39a6a');
    put('cube', [0, 1.4, 0.88], [0.48, 0.74, 0.04], '#433724');
  }

  put('roof', [0, 2.18, 0], [3.15, 1.57, 2.98], storage ? '#fffce6' : '#fffffe');
  for (const side of [-1, 1]) {
    for (const dx of [-1, 1]) {
      items.beam(local(0, 3.76, side * 1.21), local(dx * 1.51, 2.21, side * 1.44), 0.115 * scale, '#906943');
      items.beam(local(dx * 1.02, 0.97, side * 0.86), local(dx * 1.02, 2.49, side * 0.86), 0.14 * scale, '#bf9968');
    }
    items.beam(local(-1.38, 2.33, side * 0.97), local(1.38, 2.33, side * 0.97), 0.12 * scale, '#9f7f52');
    if (!storage) {
      for (let i = -8; i <= 8; i++) {
        const h = 1.46 - Math.abs(i) * 0.14;
        put('cube', [i * 0.13, 2.05 + h / 2, side * 0.83], [0.128, h, 0.06], i % 2 ? '#92714c' : '#aa8156');
      }
    }
  }
  items.beam(local(0, 3.82, -1.6), local(0, 3.82, 1.6), 0.15 * scale, '#e0c18c');
  for (const dz of [-1.14, 0, 1.14]) {
    items.beam(local(-0.09, 3.82, dz), local(0.09, 3.82, dz), 0.18 * scale, '#755037');
  }
}

function plotSurfaces(palette: SeasonalPalette, art: GardenArt) {
  const uv: number[] = [];
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const random = randomFrom(692);
  const across = 18;
  const down = 14;
  for (const [minX, minZ, maxX, maxZ] of PLOTS) {
    const offset = positions.length / 3;
    for (let row = 0; row <= down; row++) {
      for (let col = 0; col <= across; col++) {
        const x = THREE.MathUtils.lerp(minX, maxX, col / across) + (random() - 0.5) * 0.29;
        const z = THREE.MathUtils.lerp(minZ, maxZ, row / down) + (random() - 0.5) * 0.34;
        const color = varied(palette.state === 'clearing' ? '#fffbf4' : '#eacbb6', random, 0.37);
        const left = minX < 0 ? 63 : 310;
        const top = minZ < -6 ? 62 : minZ < 0 ? 222 : 360;
        uv.push((left + 202 * col / across) / 576, 1 - (top + (minZ < 0 ? 110 : 152) * row / down) / 600);
        positions.push(x, landHeight(x, z) + 0.042, z);
        colors.push(color.r, color.g, color.b);
      }
    }
    const faces: number[] = [];
    grid(faces, across, down);
    indices.push(...faces.map((index) => index + offset));
  }
  const beds = new THREE.Mesh(surface(positions, colors, indices, uv),
    new THREE.MeshLambertMaterial({ vertexColors: true, map: art.earth }));
  beds.receiveShadow = true;
  return beds;
}

function gardens(items: Batches, palette: SeasonalPalette) {
  const position = randomFrom(325);
  for (const [minX, minZ, maxX, maxZ] of PLOTS) {
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const rows = Math.floor(depth / 2);
    const columns = Math.floor(width / 2.2);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        // Keep each planting site stable when the number of leaves changes with the season.
        const random = randomFrom(Math.floor(position() * 0xffffffff));
        const x = minX + width * (col + 0.5) / columns + (random() - 0.5) * 0.29;
        const z = minZ + depth * (row + 0.5) / rows + (random() - 0.5) * 0.36;
        const y = landHeight(x, z);
        items.add('mound', [x, y - 0.025, z], [width / columns * 0.32, 0.19 + random() * 0.12, depth / rows * 0.29],
          varied(palette.state === 'clearing' ? '#fffdf9' : '#f4dcca', random, 0.59));
        const taro = x > 9 && x < 15 && z > 11 && row > 1;
        if (taro) {
          for (let leaf = 0; leaf < 5; leaf++) {
            const a = leaf * 2.4;
            const top: Position = [x + Math.sin(a) * 0.36, y + 0.65 + random() * 0.35, z + Math.cos(a) * 0.45];
            items.beam([x, y + 0.15, z], top, 0.053, '#839750');
            items.add('heart', top, [0.95, 1.03, 0.9], varied('#5d8347', random), [-1.04, a, 0.35]);
          }
          continue;
        }
        if (palette.showClearingSmoke || palette.showFestiveGlow) continue;

        const stake = 2.65 + random() * 1.22;
        const height = stake * palette.vineHeightRatio * (0.73 + random() * 0.26);
        const lean = (random() - 0.5) * 0.5;
        items.beam([x, y + 0.15, z], [x + lean, y + stake, z], 0.112, '#d7bb8d');
        const leaves = Math.ceil(height * 3.45);
        const start = random() * Math.PI * 2;
        let prev: Position = [x + 0.15, y + 0.23, z];
        for (let leaf = 0; leaf < leaves; leaf++) {
          const fraction = (leaf + 1) / leaves;
          const angle = start + leaf * 1.46;
          const center: Position = [
            x + fraction * lean + Math.cos(angle) * 0.15, y + 0.22 + height * fraction,
            z + Math.sin(angle) * 0.15,
          ];
          const color = varied(leaf % 4 === 0 ? palette.foliageAccent : palette.foliageColor, random, 0.66);
          color.lerp(inkColor(palette.showKalimomyoHeaps ? '#c5a44d' : '#b5b94e'), 0.17 + fraction * 0.23);
          const size = (0.5 + random() * 0.49) * (1 - fraction ** 4 * 0.36);
          const dx = Math.cos(angle) * 0.36, dz = Math.sin(angle) * 0.36;
          items.beam(prev, center, 0.043, '#a3a259');
          items.beam(center, [center[0] + dx, center[1] + 0.18, center[2] + dz], 0.035, '#c5ba71');
          items.add('heart', [center[0] + dx, center[1] - 0.024, center[2] + dz],
            [size, size * 1.15, size], color, [-0.62 + random() * 0.32, 1.57 - angle, 0.42 - random() * 0.84]);
          prev = center;
        }
      }
    }
  }
}

function timberAndStones(items: Batches, random: () => number) {
  const { west, east, north, south } = FENCE;
  const fence = [[west, north], [east, north], [east, south], [west, south], [west, north]];
  for (let i = 1; i < fence.length; i++) {
    const [x0, z0] = fence[i - 1];
    const [x1, z1] = fence[i];
    const count = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.93);
    for (let j = 0; j < count; j++) {
      const x = THREE.MathUtils.lerp(x0, x1, j / count);
      const z = THREE.MathUtils.lerp(z0, z1, j / count);
      const nx = THREE.MathUtils.lerp(x0, x1, (j + 1) / count);
      const nz = THREE.MathUtils.lerp(z0, z1, (j + 1) / count);
      const y = landHeight(x, z);
      const ny = landHeight(nx, nz);
      items.beam([x, y, z], [x + (random() - 0.5) * 0.21, y + 1.38, z], 0.18, '#8e7150');
      for (const lift of [0.49, 0.89, 1.17]) {
        items.beam([x, y + lift, z], [nx, ny + lift, nz], 0.13, '#9e8057');
      }
    }
  }
  for (const [x, z] of [[-8.2, -11.8], [17.9, -11.4], [-13.6, 5.4], [17.4, 13.6]]) {
    const y = landHeight(x, z);
    items.beam([x, y, z], [x, y + 4.3, z], 0.29, '#b2976b');
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      const dx = Math.cos(angle) * 1.18;
      const dz = Math.sin(angle) * 1.18;
      items.beam([x + dx, landHeight(x + dx, z + dz), z + dz], [x, y + 3.7, z], 0.17, '#a8845a');
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = -5.6 + (random() - 0.5) * 2.25;
    const z = 8.2 + (random() - 0.5) * 1.65;
    items.add('stone', [x, landHeight(x, z) + random() * 0.41, z],
      [0.33, 0.23, 0.24], varied('#c9beb0', random), [0.3, random() * Math.PI, 0.37]);
  }
  for (const [stileX, stileZ] of STILES) {
    const y = landHeight(stileX, stileZ);
    for (const side of [-1, 1]) {
      for (let step = 1; step <= 3; step++) {
        items.add('cube', [stileX + side * (1.25 - step * 0.34), y + step * 0.36, stileZ],
          [0.42, 0.13, 1.14], '#b59667');
      }
    }
    items.add('cube', [stileX, y + 1.24, stileZ], [0.46, 0.13, 1.14], '#b59667');
  }
  const stickX = 9.4;
  const stickZ = 5.6;
  const stickY = landHeight(stickX, stickZ);
  items.beam([stickX, stickY + 0.1, stickZ], [stickX + 0.44, stickY + 1.8, stickZ + 0.21], 0.095, '#66452d');
}

export function createLandscape(art: GardenArt) {
  const random = randomFrom(552);
  const items = batches();
  const group = new THREE.Group();
  for (let i = 0; i < 1450; i++) {
    const z = random() * 52 - 26;
    const x = coast(z) + (i < 520 ? random() ** 1.23 * 11 : random() * 82);
    const y = landHeight(x, z);
    const ridge = x < -22;
    if (ridge && Math.abs(z - (x < -30 ? 10 : 8)) < 1.32) continue;
    const size = ridge ? 0.17 + random() ** 1.85 * 1.24 : 0.05 + random() * 0.14;
    items.add(ridge ? 'coral' : 'stone', [x, y - size * 0.08, z], [size, size * 0.75, size * 0.84],
      varied(ridge ? '#fff5e8' : '#ddcbaa', random, 0.75), [random(), random() * 6, random()]);
  }
  canoe(items);

  // Layer a broken canopy, understory and low fans around the two clearings.
  for (let i = 0; i < 2400; i++) {
    const x = -31 + random() * 80;
    const z = -25.6 + random() * 51.2;
    const villageDistance = Math.hypot(x - VILLAGE[0], (z - VILLAGE[1]) * 0.8);
    const clearing = x > -16 && x < 20 && z > -18 && z < 18;
    const crossing = x < -15 && Math.abs(z - (x < -24 ? 8 : 10.6)) < 2.3;
    const approach = x > 19 && x < 26 && Math.abs(z - 4.5) < 2.4;
    if (clearing || crossing || approach || villageDistance < 12.8) continue;
    const foreground = z > 15;
    if (i < 595) {
      const size = (0.8 + random() * 2.25) * (foreground || x < -24 ? 0.65 : 1.05);
      bushTree(items, x, z, size, random);
    } else {
      const size = 0.47 + random() ** 2 * 1.87;
      items.add('blades', [x, landHeight(x, z), z], [size, size * 1.4, size],
        varied(i % 2 ? '#91974e' : '#566837', random, 0.74), [0, x, 0]);
    }
  }
  for (const [x, z, tall] of [
    [-31, 6.2, 5.6], [-31, 12.8, 7.1], [-27, -16, 6.1], [-23, -18, 8.4],
    [-19, -18.2, 6.3], [-15.8, -21, 8.8], [1, -21.3, 6.8], [12, -23, 7.4],
    [21.9, -10, 7.5], [25, -15.5, 8.6], [23.2, 10, 6.6], [25.4, 15.5, 5.7],
    [39, -18.8, 9.2], [44.8, -15, 6.5], [47.9, -7, 7.6], [47.5, 9, 6.1],
    [43, 19, 6.4], [16, 23, 5], [-21.7, 22, 5.3],
  ]) palm(items, x, z, tall, random);

  timberAndStones(items, random);
  for (const { x, z, angle } of dwellings) {
    house(items, x, z, angle, 1.02 + random() * 0.28, false);
  }
  group.add(makeTerrain(art), lagoon(art), items.finish(art));
  return group;
}

export function createSeason(palette: SeasonalPalette, art: GardenArt) {
  const items = batches();
  const random = randomFrom(15);
  gardens(items, palette);
  for (const { x, z, angle } of yamHouses) {
    house(items, x, z, angle, 0.98, true, palette.bwaymaFullness);
  }
  house(items, mainStorehouse.x, mainStorehouse.z, mainStorehouse.angle, 1.48, true, palette.bwaymaFullness);

  for (const [x, z] of [[15.4, -2.4], [16.1, 0.6]]) {
    if (!palette.showKalimomyoHeaps) continue;
    const y = landHeight(x, z);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      items.beam([x + Math.sin(a) * 0.91, y, z + Math.cos(a) * 0.86], [x, y + 2.05, z], 0.083, '#bd9c68');
    }
    for (let i = 0; i < 44; i++) {
      const h = random() * 1.32;
      const r = (1 - h / 1.5) * Math.sqrt(random()) * 0.74;
      const angle = random() * Math.PI * 2;
      items.add('stone', [x + r * Math.cos(angle), y + 0.14 + h, z + r * Math.sin(angle)],
        [0.18, 0.12, 0.22], varied('#ae7d4e', random, 0.51), [0.1, angle, 0.1]);
    }
  }
  if (palette.showClearingSmoke) {
    for (let i = 0; i < 180; i++) {
      const x = -19.8 + random() * 6.1;
      const z = -16.5 + random() * 8.7;
      const s = 0.045 + random() * 0.2;
      items.add('stone', [x, landHeight(x, z) + 0.02, z], [s, s * 0.34, s * 0.7],
        varied(i % 3 === 0 ? '#c3bba7' : '#55483a', random));
    }
    for (let i = 0; i < 12; i++) {
      const x = -19 + random() * 2.9;
      const z = -15 + random() * 4.3;
      items.beam([x, landHeight(x, z), z], [x + 0.8, landHeight(x + 0.8, z) + 0.12, z + 0.2],
        0.16, '#4c4134');
    }
  }
  return items.finish(art).add(plotSurfaces(palette, art));
}

export function disposeModels(group: THREE.Object3D, disposeTextures = false) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  group.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Line)) return;
    geometries.add(node.geometry);
    for (const material of [node.material].flat()) materials.add(material);
    if (node instanceof THREE.InstancedMesh) node.dispose();
  });
  geometries.forEach((shape) => shape.dispose());
  materials.forEach((material) => {
    if (disposeTextures && material instanceof THREE.MeshLambertMaterial) material.map?.dispose();
    material.dispose();
  });
}

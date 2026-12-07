import * as THREE from 'three';
import type { GardenHotspot } from '../../types/atlas';
import type { SeasonalPalette } from './gardenConfig';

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
const FENCE_X = -15.1;
const STILE: Point = [FENCE_X, 12.8];
const PATH: Point[] = [[-34, 10], [-30, 8], [-25, 8], [-19, 11], [-15, 12], [-9, 3], [0, 3], [10, 3], [19, 3], [23, 5], [28, 5], [36, 1]];
const REEF_BACK: Point[] = [[-53, -18], [-51, -17], [-49, -18], [-46, -17], [-44, -18]];
const COAST = '#dbcfae';
const SOIL = '#73573f';

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function coast(z: number): number {
  return -34 + Math.sin(z * 0.18) * 1.2 + Math.sin(z * 0.43) * 0.55;
}

export function landHeight(x: number, z: number): number {
  const shore = coast(z);
  if (x <= shore) return -0.17;
  const shelf = Math.min(1, (x - shore) / 4);
  const ridge = Math.exp(-Math.pow((x + 27 + Math.sin(z * 0.17)) / 3.5, 2));
  const terrace = 1.7 + 0.13 * Math.sin(x * 0.64) * Math.cos(z * 0.55);
  return shelf * (terrace + ridge * (2.7 + 0.48 * Math.cos(z * 0.47))) - 0.17;
}

export function hotspotAnchor(hotspot: GardenHotspot): THREE.Vector3 {
  const siteAnchors: Record<string, Point> = {
    baku: VILLAGE,
    bwayma: STOREHOUSE,
    kali: [FENCE_X, -0.4],
    pisila: STILE,
  };
  const [x, z] = siteAnchors[hotspot.entityId] ?? [(hotspot.x - 500) / 10, (hotspot.y - 340) / 10];
  const elevation: Record<string, number> = {
    bwayma: 5, taytu: 3.9, kavatam: 4.6, kamkokola: 4.1,
    kaboma: 4.8, kali: 2.1, kalimomyo: 2.6, odila: 2.4,
  };
  return new THREE.Vector3(x, landHeight(x, z) + (elevation[hotspot.entityId] ?? 1.4), z);
}

const geometry = {
  cube: () => new THREE.BoxGeometry(1, 1, 1),
  stone: () => new THREE.IcosahedronGeometry(1, 0),
  leafCluster: () => new THREE.IcosahedronGeometry(1, 1),
  pole: () => new THREE.CylinderGeometry(0.44, 0.5, 1, 6),
  cone: () => new THREE.ConeGeometry(1, 1, 8),
  mound: () => new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  patch: () => new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2),
  roof: () => {
    const vertices = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5];
    const roof = new THREE.BufferGeometry();
    roof.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    roof.setIndex([0, 2, 1, 3, 4, 5, 0, 5, 2, 0, 3, 5, 1, 5, 4, 1, 2, 5, 0, 4, 3, 0, 1, 4]);
    const faces = roof.toNonIndexed();
    roof.dispose();
    faces.computeVertexNormals();
    return faces;
  },
  heart: () => {
    const outline = new THREE.Shape();
    outline.moveTo(0, 0.67);
    outline.bezierCurveTo(-0.24, 0.21, -0.78, -0.1, -0.48, -0.48);
    outline.bezierCurveTo(-0.33, -0.65, -0.09, -0.54, 0, -0.37);
    outline.bezierCurveTo(0.13, -0.61, 0.45, -0.62, 0.55, -0.32);
    outline.bezierCurveTo(0.7, 0.01, 0.23, 0.31, 0, 0.67);
    const leaf = new THREE.ShapeGeometry(outline, 4);
    const positions = leaf.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, 0.23 * (1 - Math.abs(positions.getX(i)) * 1.6));
    }
    leaf.computeVertexNormals();
    return leaf;
  },
  frond: () => {
    const positions = [0, 0, 0];
    const indices: number[] = [];
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      const span = Math.sin(Math.PI * t) * 0.24;
      const y = Math.sin(t * Math.PI) * 0.38 - 0.2 * t;
      positions.push(t, y, 0, t - 0.08, y - 0.08, span, t - 0.08, y - 0.08, -span);
      const center = (i - 1) * 3 + 1;
      const before = i === 1 ? 0 : center - 3;
      indices.push(before, center, center + 1, before, center + 2, center);
    }
    const frond = new THREE.BufferGeometry();
    frond.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    frond.setIndex(indices);
    frond.computeVertexNormals();
    return frond;
  },
};

type Shape = keyof typeof geometry;

interface Instance {
  matrix: THREE.Matrix4;
  color: THREE.Color;
}

function batches() {
  const instances = new Map<Shape, Instance[]>();
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);

  function store(shape: Shape, color: THREE.ColorRepresentation) {
    const entries = instances.get(shape) ?? [];
    dummy.updateMatrix();
    entries.push({ matrix: dummy.matrix.clone(), color: new THREE.Color(color) });
    instances.set(shape, entries);
  }

  return {
    add(shape: Shape, position: Position, scale: Position, color: THREE.ColorRepresentation, rotation: Position = [0, 0, 0]) {
      dummy.position.set(...position);
      dummy.scale.set(...scale);
      dummy.rotation.set(...rotation);
      store(shape, color);
    },
    beam(from: Position, to: Position, width: number, color: THREE.ColorRepresentation) {
      const delta = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
      const length = delta.length();
      if (length < 0.001) return;
      dummy.position.set(...from).addScaledVector(delta, 0.5);
      dummy.scale.set(width, length, width);
      dummy.quaternion.setFromUnitVectors(up, delta.normalize());
      store('pole', color);
    },
    finish(): THREE.Group {
      const group = new THREE.Group();
      const opaque = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const leaves = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      for (const [shape, items] of instances) {
        const material = shape === 'heart' || shape === 'frond' ? leaves : opaque;
        const mesh = new THREE.InstancedMesh(geometry[shape](), material, items.length);
        items.forEach(({ color, matrix }, index) => {
          mesh.setMatrixAt(index, matrix);
          mesh.setColorAt(index, color);
        });
        mesh.castShadow = shape !== 'patch';
        mesh.receiveShadow = true;
        group.add(mesh);
      }
      if (!instances.has('heart') && !instances.has('frond')) leaves.dispose();
      return group;
    },
  };
}

type Batches = ReturnType<typeof batches>;

function varied(color: string, random: () => number, range = 0.23): THREE.Color {
  return new THREE.Color(color).multiplyScalar(1 + (random() - 0.5) * range);
}

function surface(positions: number[], colors: number[], indices: number[]): THREE.BufferGeometry {
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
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

function makeTerrain() {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const random = randomFrom(44);
  const width = 141;
  const depth = 96;
  const inland = new THREE.Color('#859065');
  const meadow = new THREE.Color('#a2a16c');
  const limestone = new THREE.Color(COAST);
  const rock = new THREE.Color('#a6a18b');

  for (let j = 0; j <= depth; j++) {
    const z = (j / depth - 0.5) * 53;
    const west = coast(z);
    const east = 50 + 0.6 * Math.sin(z * 0.3);
    for (let i = 0; i <= width; i++) {
      const x = THREE.MathUtils.lerp(west, east, i / width);
      const y = landHeight(x, z);
      positions.push(x, y, z);
      const mottle = (1 + Math.sin(x * 0.41 + z * 0.11) * Math.cos(z * 0.45 + x * 0.2)) * 0.32;
      const tint = inland.clone().lerp(meadow, mottle)
        .lerp(limestone, Math.max(0, 1 - (x - west) / 5.5))
        .lerp(rock, Math.min(0.84, Math.max(0, (y - 2.1) * 0.46)))
        .multiplyScalar(0.88 + random() * 0.22);
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  grid(indices, width, depth);
  const ground = new THREE.Mesh(surface(positions, colors, indices), new THREE.MeshLambertMaterial({ vertexColors: true }));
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
  perimeter.forEach((index, step) => {
    const offset = index * 3;
    const [x, y, z] = positions.slice(offset, offset + 3);
    const layers = [y, y - 0.28, -0.95 + 0.11 * Math.cos(x * 0.9 + z), -2.15, -2.86];
    layers.forEach((height, layer) => {
      const color = varied(['#886a4b', '#76573d', '#b3a087', '#ded1ad', '#938b72'][layer], random);
      edgePositions.push(x, height, z);
      edgeColors.push(color.r, color.g, color.b);
      if (step && layer) {
        const a = step * layers.length + layer;
        const b = a - layers.length;
        edgeIndices.push(a, b, a - 1, a - 1, b, b - 1);
      }
    });
  });
  const strata = new THREE.Mesh(surface(edgePositions, edgeColors, edgeIndices), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  strata.receiveShadow = true;
  strata.castShadow = true;
  return new THREE.Group().add(ground, strata);
}

function lagoon() {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const random = randomFrom(173);
  const deep = new THREE.Color('#14646c');
  const reef = new THREE.Color('#339c91');
  const shallow = new THREE.Color('#9dd4ab');
  const sand = new THREE.Color('#ddd3a9');
  const width = 62;
  const depth = 100;
  const ripples: number[] = [];

  for (let j = 0; j <= depth; j++) {
    const z = (j / depth - 0.5) * 53;
    const edge = coast(z) + 0.9;
    const outer = -56.4 + 0.55 * Math.sin(z * 0.21) + 2.4 * Math.pow(Math.abs(z) / 26.5, 7);
    for (let i = 0; i <= width; i++) {
      const t = i / width;
      const x = THREE.MathUtils.lerp(outer, edge, t);
      const riffle = 0.07 * Math.sin(z * 1.3 + x * 2.3) * Math.cos(x * 0.4 - z * 0.6);
      const color = deep.clone().lerp(reef, Math.min(1, t * 2))
        .lerp(shallow, Math.pow(t, 2.5))
        .lerp(sand, Math.pow(t, 17))
        .multiplyScalar(0.96 + riffle + random() * 0.07);
      positions.push(x, -0.03, z);
      colors.push(color.r, color.g, color.b);
    }
  }
  grid(indices, width, depth);
  const water = new THREE.Mesh(surface(positions, colors, indices), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 12, specular: '#293d38' }));
  water.receiveShadow = true;

  for (let i = 0; i < 470; i++) {
    const z = random() * 51 - 25.5;
    const x = THREE.MathUtils.lerp(-52.5, coast(z) - 0.8, random());
    const len = 0.16 + random() * 0.95;
    ripples.push(x, 0.018, z, x + len, 0.018, z + len * 0.15);
  }
  for (let j = 0; j < 202; j++) {
    const z = j / 4 - 25.25;
    ripples.push(coast(z) - 0.75, 0.02, z, coast(z + 0.22) - 0.76, 0.02, z + 0.22);
  }
  const gleam = new THREE.BufferGeometry();
  gleam.setAttribute('position', new THREE.Float32BufferAttribute(ripples, 3));
  const lines = new THREE.LineSegments(gleam, new THREE.LineBasicMaterial({ color: '#dbf7df', transparent: true, opacity: 0.28 }));

  const front = positions.slice(depth * (width + 1) * 3);
  const back = positions.slice(0, (width + 1) * 3);
  const west = positions.filter((_, index) => Math.floor(index / 3) % (width + 1) === 0);
  const skirt = new THREE.Group();
  for (const margin of [front, back, west]) {
    const section: number[] = [];
    const shades: number[] = [];
    const faces: number[] = [];
    for (let i = 0; i < margin.length; i += 3) {
      section.push(margin[i], -0.04, margin[i + 2], margin[i], -2.86, margin[i + 2]);
      shades.push(0.07, 0.3, 0.27, 0.025, 0.16, 0.17);
      const a = i / 3 * 2;
      if (i) faces.push(a - 2, a - 1, a, a, a - 1, a + 1);
    }
    skirt.add(new THREE.Mesh(surface(section, shades, faces),
      new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }
  return new THREE.Group().add(water, lines, skirt);
}

function pathRibbon(points: Point[], width: number, color: string) {
  const spline = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const random = randomFrom(103);
  const divisions = 110;
  const lanes = 8;
  for (let i = 0; i <= divisions; i++) {
    const point = spline.getPoint(i / divisions);
    const tangent = spline.getTangent(i / divisions);
    for (let j = 0; j <= lanes; j++) {
      const offset = (j / lanes - 0.5) * width * (1 + 0.22 * Math.sin(i * 0.2));
      const x = point.x + tangent.z * offset;
      const z = point.z - tangent.x * offset;
      const tint = varied(color, random);
      positions.push(x, landHeight(x, z) + 0.04, z);
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  grid(indices, lanes, divisions);
  const path = new THREE.Mesh(surface(positions, colors, indices), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  path.receiveShadow = true;
  return path;
}

function palm(items: Batches, x: number, z: number, tall: number, random: () => number) {
  const ground = landHeight(x, z);
  const tiltX = (random() - 0.5) * tall * 0.29;
  const tiltZ = (random() - 0.5) * tall * 0.26;
  const crown: Position = [x + tiltX, ground + tall, z + tiltZ];
  const bend: Position = [x + tiltX * 0.37, ground + tall * 0.54, z + tiltZ * 0.37];
  items.beam([x, ground, z], bend, 0.34, '#8b7a58');
  items.beam(bend, crown, 0.26, '#a38e63');
  for (let i = 0; i < 10; i++) {
    const length = tall * (0.42 + random() * 0.31);
    items.add('frond', crown, [length, length * 0.72, length], varied(i % 3 ? '#4b7942' : '#71924b', random),
      [0, i * Math.PI / 5 + random() * 0.56, (random() - 0.5) * 0.42]);
  }
  items.add('leafCluster', crown, [0.4, 0.3, 0.42], '#385936');
}

function bushTree(items: Batches, x: number, z: number, size: number, random: () => number, base = '#456943') {
  const y = landHeight(x, z);
  items.beam([x, y, z], [x + 0.12, y + size * 1.5, z - 0.08], size * 0.17, '#6e593d');
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    const radius = i === 0 ? 0 : size * (0.34 + random() * 0.24);
    const scale = size * (0.48 + random() * 0.27);
    items.add('leafCluster', [
      x + Math.sin(a) * radius,
      y + size * (1.05 + random() * 0.73),
      z + Math.cos(a) * radius,
    ], [scale, scale * 0.72, scale * (0.8 + random() * 0.38)], varied(base, random, 0.42), [0.15, a, 0.1]);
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

  put('patch', [0, 0.04, 0], [1.75, 1, 1.35], '#726345');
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

  put('roof', [0, 2.19, 0], [2.82, 1.35, 2.78], storage ? '#a6824c' : '#9e865b');
  for (let i = 0; i < 13; i++) {
    const dz = -1.36 + i * 0.222;
    for (const side of [-1, 1]) {
      items.beam(local(0, 3.56, dz), local(side * 1.41, 2.23, dz), 0.051 * scale,
        i % 3 ? '#b49661' : '#806644');
    }
  }
  items.beam(local(0, 3.56, -1.42), local(0, 3.56, 1.42), 0.11 * scale, '#bda474');
}

function plotSurfaces(palette: SeasonalPalette) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const random = randomFrom(692);
  const across = 24;
  const down = 24;
  for (const [minX, minZ, maxX, maxZ] of PLOTS) {
    const offset = positions.length / 3;
    for (let row = 0; row <= down; row++) {
      for (let col = 0; col <= across; col++) {
        const x = THREE.MathUtils.lerp(minX, maxX, col / across);
        const z = THREE.MathUtils.lerp(minZ, maxZ, row / down);
        const color = varied(palette.soilBase, random, 0.33);
        positions.push(x, landHeight(x, z) + 0.042, z);
        colors.push(color.r, color.g, color.b);
      }
    }
    const faces: number[] = [];
    grid(faces, across, down);
    indices.push(...faces.map((index) => index + offset));
  }
  const beds = new THREE.Mesh(surface(positions, colors, indices), new THREE.MeshLambertMaterial({ vertexColors: true }));
  beds.receiveShadow = true;
  return beds;
}

function gardens(items: Batches, palette: SeasonalPalette) {
  const random = randomFrom(325);
  for (const [minX, minZ, maxX, maxZ] of PLOTS) {
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const rows = Math.floor(depth / 2);
    const columns = Math.floor(width / 2.2);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const x = minX + width * (col + 0.5) / columns;
        const z = minZ + depth * (row + 0.5) / rows;
        const y = landHeight(x, z);
        items.add('mound', [x, y - 0.025, z], [width / columns * 0.47, 0.28, depth / rows * 0.46],
          varied(palette.state === 'clearing' ? '#887057' : SOIL, random, 0.36));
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

        const stake = 2.7 + random() * 0.8;
        const height = stake * palette.vineHeightRatio;
        const lean = (random() - 0.5) * 0.28;
        items.beam([x, y + 0.15, z], [x + lean, y + stake, z], 0.105, '#b29263');
        const leaves = Math.ceil(height * 7.4);
        let prev: Position = [x + 0.15, y + 0.23, z];
        for (let leaf = 0; leaf < leaves; leaf++) {
          const fraction = (leaf + 1) / leaves;
          const angle = leaf * 0.95;
          const center: Position = [
            x + fraction * lean + Math.cos(angle) * 0.15, y + 0.22 + height * fraction,
            z + Math.sin(angle) * 0.15,
          ];
          const color = varied(leaf % 6 === 0 ? palette.foliageAccent : palette.foliageColor, random, 0.64);
          const size = 0.29 + random() * 0.34;
          items.beam(prev, center, 0.044, '#587b3e');
          items.add('heart', [
            center[0] + Math.cos(angle) * 0.22, center[1] + 0.035, center[2] + Math.sin(angle) * 0.22,
          ], [size, size * 1.23, size], color, [-0.56 + random() * 0.78, 1.57 - angle, 0.55 - random() * 1.1]);
          prev = center;
        }
      }
    }
  }
}

function timberAndStones(items: Batches, random: () => number) {
  const fence = [[FENCE_X, -16.9], [19, -16.9], [19, 17], [FENCE_X, 17], [FENCE_X, -16.9]];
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
  const [stileX, stileZ] = STILE;
  const y = landHeight(stileX, stileZ);
  for (const side of [-1, 1]) {
    for (let step = 1; step <= 3; step++) {
      items.add('cube', [stileX + side * (1.25 - step * 0.34), y + step * 0.36, stileZ],
        [0.42, 0.13, 0.97], '#b59667');
    }
  }
  const stickX = 9.4;
  const stickZ = 5.6;
  const stickY = landHeight(stickX, stickZ);
  items.beam([stickX, stickY + 0.1, stickZ], [stickX + 0.44, stickY + 1.8, stickZ + 0.21], 0.095, '#66452d');
}

export function createLandscape() {
  const random = randomFrom(552);
  const items = batches();
  const group = new THREE.Group();
  for (let i = 0; i < 1060; i++) {
    const x = -33 + random() * 82;
    const z = -25.7 + random() * 51.4;
    const y = landHeight(x, z);
    const inPlots = x > -16 && x < 19 && z > -17 && z < 17;
    const inVillage = Math.hypot(x - VILLAGE[0], (z - VILLAGE[1]) * 0.85) < 13;
    const ridge = x > -33 && x < -22;
    const size = ridge ? 0.17 + random() * 0.8 : 0.08 + random() * 0.22;
    const tint = ridge ? '#c7bba1' : inPlots ? '#a7977d' : '#778356';
    if ((!inVillage || random() < 0.12) && (!inPlots || random() < 0.25)) {
      items.add('stone', [x, y - size * 0.11, z], [size, size * 0.48, size * 0.69], varied(tint, random, 0.48),
        [random(), random() * 6, random()]);
    }
  }

  for (let i = 0; i < 245; i++) {
    const z = random() * 51 - 25.5;
    const x = -52.5 + random() * 17;
    const s = 0.16 + random() * 0.66;
    items.add('patch', [x, 0.003 + random() * 0.007, z], [s, 1, s * (0.52 + random())],
      varied(i % 4 === 0 ? '#5c9f82' : '#378679', random, 0.4), [0, random() * 6, 0]);
  }
  group.add(pathRibbon(REEF_BACK, 1.65, '#6aa69a').translateY(0.14));

  for (let i = 0; i < 205; i++) {
    const x = -31 + random() * 79;
    const z = -25 + random() * 50;
    const ridge = x < -20 && x > -31 && Math.abs(z - 8) > 2.7;
    const grove = x > 21 && Math.hypot((x - 36) * 1.28, z - 1) > 13.6 && Math.abs(z) > 5;
    const border = Math.abs(z) > 18.75 && (x < -16 || x > 17 || z < -19);
    if (!(ridge || grove || border)) continue;
    if ((i % 5 === 0 && (grove || border)) || i % 17 === 0) {
      palm(items, x, z, 3.7 + random() * 3, random);
    } else {
      bushTree(items, x, z, ridge ? 0.62 + random() * 0.83 : 1.05 + random() * 1.73,
        random, ridge ? '#687c50' : '#476a44');
    }
  }
  for (const [x, z, tall] of [[-32, 7, 4.1], [-31, 12, 4.9], [23.2, 10, 6.1], [25.4, 14.5, 5.55], [47.5, -4.4, 5.2]]) {
    palm(items, x, z, tall, random);
  }

  for (let i = 0; i < 105; i++) {
    const x = -28 + random() * 10.2;
    const z = -24 + random() * 47.5;
    if (z > 5 && z < 13) continue;
    const s = 0.24 + Math.pow(random(), 2) * 0.88;
    bushTree(items, x, z, s, random, i % 4 ? '#697c4f' : '#546e44');
  }

  timberAndStones(items, random);
  for (let i = 0; i < 12; i++) {
    const angle = (i + 0.45) * Math.PI / 6;
    const x = VILLAGE[0] + Math.sin(angle) * 10.1;
    const z = VILLAGE[1] + Math.cos(angle) * 13.05;
    if (x < 29 && Math.abs(z - 5) < 3.5) continue;
    house(items, x, z, angle + Math.PI, 0.73 + random() * 0.26, false);
  }
  const plazaColor = '#b6a576';
  items.add('patch', [VILLAGE[0], landHeight(...VILLAGE) + 0.16, VILLAGE[1]], [7.3, 1, 9.0], plazaColor);
  const tile = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ color: '#344b3e', opacity: 0.21 }));
  tile.rotation.x = -Math.PI / 2;
  tile.position.y = -2.89;
  tile.receiveShadow = true;
  group.add(tile, makeTerrain(), lagoon(), pathRibbon(PATH, 1.18, '#c1aa7b'), items.finish());

  return group;
}

export function createSeason(palette: SeasonalPalette) {
  const items = batches();
  const random = randomFrom(15);
  gardens(items, palette);
  for (let i = 0; i < 8; i++) {
    const angle = (i + 0.4) * Math.PI / 4;
    const x = VILLAGE[0] + Math.sin(angle) * 5.15;
    const z = VILLAGE[1] + Math.cos(angle) * 6.75;
    house(items, x, z, angle + Math.PI, 0.9, true, palette.bwaymaFullness);
  }
  house(items, 36, -1.3, -0.67, 1.18, true, palette.bwaymaFullness);

  // The harvest display remains a place in the landscape throughout the cycle.
  for (const [x, z] of [[15.4, -2.4], [16.1, 0.6]]) {
    const y = landHeight(x, z);
    items.add('patch', [x, y + 0.17, z], [0.85, 1, 0.76], '#8f6d4b');
    if (!palette.showKalimomyoHeaps) continue;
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
  return items.finish().add(plotSurfaces(palette));
}

export function disposeModels(group: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  group.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Line)) return;
    geometries.add(node.geometry);
    for (const material of [node.material].flat()) materials.add(material);
    if (node instanceof THREE.InstancedMesh) node.dispose();
  });
  geometries.forEach((shape) => shape.dispose());
  materials.forEach((material) => material.dispose());
}

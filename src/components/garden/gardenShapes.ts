import * as THREE from 'three';
import { randomFrom, swatch, type GardenArt } from './dioramaArt';

function mesh(points: number[], triangles: number[], uv: number[], colors: number[] = []) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  if (uv.length) shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colors.length) shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shape.setIndex(triangles);
  shape.computeVertexNormals();
  return shape;
}

function crown() {
  const shape = new THREE.SphereGeometry(1, 8, 5);
  const p = shape.attributes.position;
  const shades = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = 1 + Math.sin(15 * x + z * 9) * 0.13 + Math.cos(17 * y - 12 * z) * 0.09;
    p.setXYZ(i, x * r, y * r, z * r);
    const light = 0.72 + y * 0.38;
    shades.push(light, light, light);
  }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  return shape;
}

// Short sprays break up the silhouettes of the broadleaf trees. Each spray
// shares the underlying crown's transform, so it stays fixed to its branch.
function sprays() {
  const points = [], colors = [], triangles = [], uv = [];
  for (let i = 0; i < 19; i++) {
    const h = i / 19;
    const r = Math.sqrt(1 - h * h);
    const x = Math.cos(i * 2.4), z = Math.sin(i * 2.4);
    const a = points.length / 3;
    for (const end of [0, 1]) {
      const radius = r * (0.66 + end * 0.59);
      const height = h * (0.64 + end * 0.49) + end * 0.43;
      const light = 0.42 + h * 0.26 + end * 0.65;
      for (const side of [-0.57, 0.57]) {
        points.push(x * radius + z * side, height, z * radius - x * side);
        colors.push(light, light, light);
        uv.push(side < 0 ? 0 : 1, end);
      }
    }
    triangles.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return mesh(points, triangles, uv, colors);
}

// One curved midrib with pairs of tapered leaflets. Colour the fold, sunlit tips
// and shaded undersides separately so palms still read at the scale of the whole map.
function frond() {
  const random = randomFrom(561);
  const points: number[] = [], colors: number[] = [], triangles: number[] = [];
  const arc = (t: number) => 1.05 * t - 1.48 * t * t;
  function point(x: number, y: number, z: number, value: number) {
    points.push(x, y, z);
    colors.push(value, value, value * 0.9);
    return points.length / 3 - 1;
  }
  for (let i = 0; i < 18; i++) {
    const t = i / 18;
    const next = (i + 1) / 18;
    const a = point(t, arc(t), -0.009, 2.1);
    point(t, arc(t), 0.009, 1.45);
    point(next, arc(next), -0.008, 2.1);
    point(next, arc(next), 0.008, 1.45);
    triangles.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    if (i < 2) continue;
    for (const side of [-1, 1]) {
      const span = (0.16 + random() * 0.085) * Math.pow(Math.sin(t * Math.PI), 0.55);
      const light = 0.6 + random() * 0.9;
      const b = point(t - 0.023, arc(t - 0.023), 0, light);
      point(t + 0.03, arc(t + 0.03), 0, light * 1.36);
      point(t + 0.05, arc(t + 0.05) - 0.036, side * span * 0.65, light * 1.15);
      point(t + 0.095, arc(t + 0.095) - 0.23 * span, side * span * 0.58, light);
      point(t + 0.15, arc(t + 0.15) - span, side * span, light * 0.66);
      triangles.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
  }
  return mesh(points, triangles, [], colors);
}

function heart() {
  const points = [], triangles = [], uv = [];
  // From the two basal lobes, fold each blade over its central vein toward the tip.
  const widths = [0.26, 0.46, 0.51, 0.48, 0.39, 0.28, 0.15, 0.07, 0.005];
  for (const [i, w] of widths.entries()) {
    const t = i / (widths.length - 1);
    for (const s of [-1, -0.58, 0, 0.58, 1]) {
      const x = w * s;
      const y = 0.52 - 1.13 * t - (i === 0 ? (s === 0 ? 0.19 : Math.abs(s) === 1 ? 0.04 : 0) : 0);
      const a = points.length / 3;
      points.push(x, y, 0.15 + 0.08 * Math.sin(Math.PI * t) - x * x * 0.54 - t * t * 0.28);
      uv.push(0.5 + x * 0.96, (y + 0.62) / 1.15);
      if (i && s !== -1) triangles.push(a - 6, a - 1, a, a, a - 5, a - 6);
    }
  }
  return mesh(points, triangles, uv);
}

function roof() {
  const points = [], triangles = [], uv = [];
  const random = randomFrom(12);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 64; i++) {
      const z = i / 64 - 0.5;
      for (const t of [0, 0.48, 0.93, 1 + random() * 0.12]) {
        const a = points.length / 3;
        points.push(side * t * 0.5, 1 - t + 0.04 * Math.sin(Math.PI * t) + z * z * 0.16, z * (0.84 + 0.16 * t));
        uv.push(z + 0.5, 1 - t * 0.9);
        if (i && t) triangles.push(a - 5, a - 1, a, a, a - 4, a - 5);
      }
    }
  }
  return mesh(points, triangles, uv);
}

function blades() {
  const points = [], colors = [], triangles = [];
  const random = randomFrom(74);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4;
    const length = 0.62 + random() * 0.48;
    const tilt = 0.3 + random() * 0.6;
    const value = 0.6 + random() * 0.6;
    const base = points.length / 3;
    for (const [r, h, s] of [[0, 0, 0], [0.4, 0.67, -0.092], [0.4, 0.75, 0], [0.4, 0.67, 0.092], [1, 0.86 - tilt * 0.54, 0]]) {
      points.push(r * tilt * Math.cos(a) - s * Math.sin(a), h * length, r * tilt * Math.sin(a) + s * Math.cos(a));
      const light = value * (r === 0 ? 0.32 : s === 0 ? 1.7 : 0.77);
      colors.push(light, light, light);
    }
    for (const j of [1, 2]) triangles.push(base, base + j, base + j + 1, base + j + 1, base + j, base + 4);
  }
  return mesh(points, triangles, [], colors);
}

export const geometry = {
  cube: () => new THREE.BoxGeometry(1, 1, 1),
  stone: () => new THREE.IcosahedronGeometry(1, 0),
  coral: () => swatch(new THREE.DodecahedronGeometry(1, 0), 262, 741, 64, 107),
  pole: () => new THREE.CylinderGeometry(0.42, 0.5, 1, 4),
  mound: () => {
    const mound = new THREE.SphereGeometry(1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    const uv = mound.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.19 + uv.getX(i) * 0.16, 0.78 + uv.getY(i) * 0.088);
    return mound;
  },
  crown, sprays, heart, frond, blades, roof,
};

export type Shape = keyof typeof geometry;

export function materialFor(shape: Shape, art: GardenArt) {
  const textures: Partial<Record<Shape, THREE.Texture>> = {
    crown: art.crown, coral: art.panorama, mound: art.earth, heart: art.leaf, roof: art.thatch, sprays: art.sprays,
  };
  return new THREE.MeshLambertMaterial({
    map: textures[shape] ?? null,
    alphaTest: shape === 'sprays' ? 0.4 : 0,
    vertexColors: ['frond', 'blades', 'crown', 'sprays'].includes(shape),
    side: ['frond', 'heart', 'roof', 'blades', 'sprays'].includes(shape) ? THREE.DoubleSide : THREE.FrontSide,
  });
}

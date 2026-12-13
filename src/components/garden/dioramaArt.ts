import * as THREE from 'three';
import panoramaUrl from '../../assets/garden-panorama.webp';
import earthUrl from '../../assets/garden-plots-resting.webp';

export function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

async function plate(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export async function loadPlates() {
  const [panorama, earth] = await Promise.all([plate(panoramaUrl), plate(earthUrl)]);
  return { panorama, earth };
}

type Plates = Awaited<ReturnType<typeof loadPlates>>;

function paper(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

function pigment(source: HTMLCanvasElement | HTMLImageElement) {
  const map = source instanceof HTMLCanvasElement ? new THREE.CanvasTexture(source) : new THREE.Texture(source);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

// The same samples of graphite and wash wrap the individual shapes at every viewing angle.
export function swatch(shape: THREE.BufferGeometry, x: number, y: number, w: number, h: number) {
  const uv = shape.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (x + uv.getX(i) * w) / 1536, 1 - (y + (1 - uv.getY(i)) * h) / 1024);
  }
  return shape;
}

function thatch() {
  const ctx = paper(384, 384);
  const random = randomFrom(322);
  ctx.fillStyle = '#917955';
  ctx.fillRect(0, 0, 384, 384);
  for (let row = 4; row >= 0; row--) {
    for (let i = 0; i < 320; i++) {
      const x = random() * 404 - 10;
      const y = row * 80 - 36 + random() * 12;
      const width = 1 + random() * 5;
      const dx = random() * 15 - 7;
      const length = 85 + random() * 54;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + length);
      ctx.lineTo(x + width, y);
      ctx.fillStyle = ['#fff2d5', '#e0c496', '#8d7c4a', '#fff3ca', '#fce5ae', '#b9b077'][i % 6];
      ctx.strokeStyle = '#533e2c88';
      ctx.lineWidth = 0.65;
      ctx.fill();
      ctx.stroke();
    }
  }
  return ctx.canvas;
}

function leaf() {
  const ctx = paper(128, 128);
  const wash = ctx.createLinearGradient(0, 0, 128, 24);
  wash.addColorStop(0, '#a9ac87');
  wash.addColorStop(0.52, '#fbf9ba');
  wash.addColorStop(0.53, '#c3c290');
  wash.addColorStop(1, '#fffada');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 128, 128);
  ctx.lineWidth = 2;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = '#fffada';
      ctx.beginPath();
      ctx.moveTo(64, 21 + i * 12);
      ctx.quadraticCurveTo(64 + sign * 34, 15 + i * 14, 64 + sign * 63, 8 + i * 20);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fffdc2';
  ctx.fillRect(62, 0, 4, 128);
  return ctx.canvas;
}

// A stippled spray for the outside of the canopy. Leave paper between the
// leaves so the darker mass of the next branch can show through.
function spray() {
  const ctx = paper(192, 192);
  const random = randomFrom(710);
  const washes = ['#6b773d', '#95994f', '#c1b964', '#d9cf81', '#eee4ad'];
  for (let i = 0; i < 18; i++) {
    const x = 31 + random() * 130;
    const y = 26 + random() * 108;
    ctx.beginPath();
    ctx.moveTo(94, 192);
    ctx.quadraticCurveTo(96 + (x - 96) * 0.32, y + 24, x, y);
    ctx.strokeStyle = i % 2 ? '#a28454' : '#504634';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    for (let j = 0; j < 16; j++) {
      const angle = j * 2.4;
      const radius = Math.sqrt(random()) * 20;
      ctx.beginPath();
      ctx.ellipse(x + radius * Math.cos(angle), y + radius * Math.sin(angle),
        6 + random() * 5, 3 + random() * 3, angle, 0, Math.PI * 2);
      ctx.fillStyle = washes[Math.floor(random() * (j < 11 ? 3 : 5))];
      ctx.strokeStyle = '#423926bc';
      ctx.lineWidth = 1.4;
      ctx.fill();
      ctx.stroke();
    }
  }
  return ctx.canvas;
}

function section({ earth, panorama }: Plates) {
  const ctx = paper(1024, 192);
  const random = randomFrom(424);
  // The upper bank of humus breaks into porous limestone along the cut face.
  for (let x = 0; x < 1024; x += 128) {
    ctx.drawImage(panorama, 264, 742, 67, 134, x, 0, 128, 192);
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= 1024; x += 4) {
    ctx.lineTo(x, 70 + 14 * Math.sin(x / 23) + 6 * Math.cos(x / 8) + random() * 13);
  }
  ctx.lineTo(1024, 0);
  ctx.clip();
  for (let x = 0; x < 1024; x += 256) ctx.drawImage(earth, 72, 70, 192, 104, x, 0, 256, 104);
  ctx.restore();
  for (let i = 0; i < 175; i++) {
    const x = random() * 1024;
    const length = Math.pow(random(), 2) * 100 + 10;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x - 10, 30, x + 12, length * 0.67, x - 6, length);
    ctx.strokeStyle = i % 3 ? '#30221888' : '#f5deaf99';
    ctx.lineWidth = 0.5 + random() * 2;
    ctx.stroke();
  }
  return ctx.canvas;
}

export function createArt(plates: Plates) {
  const bank = pigment(section(plates));
  bank.wrapS = THREE.MirroredRepeatWrapping;
  const leaves = spray();
  const foliage = paper(512, 256);
  foliage.drawImage(plates.panorama, 731, 5, 182, 92, 0, 0, 512, 256);
  foliage.fillStyle = '#26382388';
  foliage.fillRect(0, 0, 512, 256);
  const random = randomFrom(314);
  foliage.globalAlpha = 0.78;
  for (let i = 0; i < 185; i++) {
    foliage.drawImage(leaves, random() * 577 - 65, random() * 320 - 64, 77, 88);
  }
  return {
    panorama: pigment(plates.panorama),
    earth: pigment(plates.earth),
    bank,
    thatch: pigment(thatch()),
    leaf: pigment(leaf()),
    sprays: pigment(leaves),
    crown: pigment(foliage.canvas),
  };
}
export type GardenArt = ReturnType<typeof createArt>;

// A continuous ground wash keeps the paths, clearing and forest floor on the relief,
// including the steep descent from the limestone ridge to the landing.
export function paintGround(art: GardenArt, path: THREE.CatmullRomCurve3, village: [number, number]) {
  const ctx = paper(1800, 1060);
  const random = randomFrom(180);
  // World extent x [-38, 52], z [-26.5, 26.5].
  ctx.setTransform(20, 0, 0, 20, 760, 530);
  ctx.fillStyle = '#727343';
  ctx.fillRect(-38, -26.5, 90, 53);
  const canopy = art.panorama.image;
  for (let i = 0; i < 1250; i++) {
    const x = random() * 91 - 39;
    const z = random() * 56 - 28;
    const rock = x < -25 + Math.sin(z * 1.2) * 1.5 + random() * 4;
    ctx.globalAlpha = 0.52 + random() * 0.43;
    ctx.drawImage(canopy, rock ? 262 : 442, rock ? 740 : 803, 70, 110, x, z, 3 + random() * 4, 4 + random() * 4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#baa579';
  ctx.fillRect(-15.5, -17.4, 35, 35);
  const [cx, cz] = village;
  ctx.fillStyle = '#efdbc2';
  ctx.beginPath();
  for (let i = 0; i < 200; i++) {
    const t = i * Math.PI / 100;
    const r = 12.4 + Math.sin(t * 9) * 0.36 + random() * 0.85;
    ctx.lineTo(cx + r * Math.sin(t), cz + 1.25 * r * Math.cos(t));
  }
  ctx.fill();
  ctx.beginPath();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#e1c69e';
  ctx.lineWidth = 1.23;
  for (const { x, z } of path.getPoints(240)) ctx.lineTo(x, z);
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.moveTo(-14, -7);
  ctx.lineTo(18, -7);
  ctx.stroke();

  // Broken, dry edges to the clearing and the paths.
  for (let i = 0; i < 4600; i++) {
    const angle = random() * Math.PI * 2;
    const r = 12.5 + (random() - 0.5) * 2.7;
    const { x, z } = path.getPoint(random());
    const onPath = i % 2;
    const dx = onPath ? x + random() * 2 - 1 : cx + Math.sin(angle) * r;
    const dz = onPath ? z + random() * 2 - 1 : cz + Math.cos(angle) * r * 1.25;
    ctx.fillStyle = i % 3 ? '#ffddb17d' : '#63533663';
    ctx.fillRect(dx, dz, 0.05 + random() * 0.19, 0.04 + random() * 0.12);
  }
  // Transfer a little of the stipple without staining the pale coral with red earth.
  ctx.globalCompositeOperation = 'luminosity';
  ctx.globalAlpha = 0.16;
  for (let x = -40; x < 52; x += 7) {
    for (let z = -27; z < 27; z += 5) {
      ctx.drawImage(art.earth.image, 68 + random() * 60, 62 + random() * 30, 130, 95, x, z, 7, 5);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 17000; i++) {
    const x = random() * 88 - 38;
    const z = random() * 53 - 26.5;
    ctx.globalAlpha = random() * 0.51;
    ctx.fillStyle = i % 2 ? '#fff5df' : '#67553d';
    ctx.fillRect(x, z, 0.03 + random() ** 3 * 0.21, 0.015 + random() * 0.085);
  }
  return pigment(ctx.canvas);
}

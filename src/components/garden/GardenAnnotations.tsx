import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type CSSProperties } from 'react';
import type { GardenHotspot, LayerId } from '../../types/atlas';
import { LAYER_MAP } from './gardenConfig';
import type { ProjectedPoint } from './dioramaEngine';

// Coordinates are on the 1000 × 680 plate. Named sites use the corresponding
// model anchor in 3D, where some buildings and the village plaza have moved.
export type Site = [x: number, y: number, landmark?: string];
type Project = (site: Site) => ProjectedPoint;
type Note = { at: Site; title: string; detail?: string; step?: number };
type Guide = { points: Site[]; curve?: boolean; closed?: boolean; bothWays?: boolean };

const rites: Note[] = [
  { at: [902, 406, 'baku'], step: 1, title: 'Kayaku', detail: 'Garden council' },
  { at: [362, 336, 'kali'], step: 2, title: 'Yowota', detail: 'Inauguration' },
  { at: [418, 222, 'kamkokola'], step: 3, title: 'Kamkokola', detail: 'Corner rite' },
  { at: [654, 316, 'kalimomyo'], step: 4, title: 'Harvest rite' },
  { at: [826, 284, 'bwayma'], step: 5, title: 'Vilamalia', detail: 'Anchoring the yams' },
];

const notes: Record<LayerId, Note[]> = {
  land: [
    { at: [294, 144], title: 'Odila', detail: 'Fallow land' },
    { at: [520, 140], title: 'Buyagu', detail: 'Allocated baleko plots' },
    { at: [520, 256], title: 'Leywota', detail: 'Showcase plots' },
    { at: [854, 152], title: 'Kaboma', detail: 'Uncut grove boundary' },
  ],
  growth: [
    { at: [536, 308, 'taytu'], title: 'Taytu', detail: 'Twining vine and tubers' },
    { at: [218, 268, 'rayboag'], title: 'Coral humus pocket' },
    { at: [626, 486, 'uri'], title: 'Uri', detail: 'Damp taro hollow' },
    { at: [472, 332, 'baleko'], title: 'Baleko', detail: 'Gridded soil' },
  ],
  people: [
    { at: [436, 204], title: 'Tokwaybagula', detail: 'Master gardener' },
    { at: [454, 416], title: 'Pwakova', detail: 'Household weeding' },
    { at: [608, 196, 'towosi'], title: 'Towosi', detail: 'Garden magician' },
    { at: [854, 282, 'baku'], title: 'Guyau', detail: 'Paramount chief' },
    { at: [794, 468], title: 'Sister’s household', detail: 'Urigubu recipient' },
  ],
  exchange: [
    { at: [642, 236], title: 'Urigubu', detail: 'Gift to a sister’s household' },
    { at: [740, 275], title: 'Chiefly tribute', detail: 'To the central bwayma' },
    { at: [472, 562], title: 'Wasi', detail: 'Coastal fish and inland yams' },
  ],
  words: [
    { at: [88, 142], title: 'bwarita / lumata', detail: 'Sea and reef flat' },
    { at: [438, 172], title: 'baleko / gubwatala', detail: 'Plot and planting square' },
    { at: [854, 436], title: 'baku / bwayma', detail: 'Plaza and storehouse' },
    { at: [214, 148], title: 'rayboag', detail: 'Coral ridge' },
    { at: [296, 210], title: 'odila', detail: 'Fallow bush' },
    { at: [354, 396], title: 'kali / pisila', detail: 'Fence and stile' },
    { at: [604, 282], title: 'leywota', detail: 'Showcase plot' },
    { at: [604, 526], title: 'tukulumwala', detail: 'Boundary stone heap' },
    { at: [762, 204], title: 'kaboma', detail: 'Sacred grove' },
  ],
  magic: rites,
};

function oval(x: number, y: number, rx: number, ry: number): Guide {
  const points = Array.from({ length: 40 }, (_, i): Site => {
    const angle = i * Math.PI / 20;
    return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
  });
  return { points, closed: true };
}

const guides: Record<LayerId, Guide[]> = {
  land: [
    { points: [[252, 144], [336, 144], [336, 550], [252, 550]], closed: true },
    { points: [[350, 140], [690, 140], [690, 550], [350, 550]], closed: true },
    { points: [[360, 256], [680, 256], [680, 350], [360, 350]], closed: true },
    oval(854, 364, 136, 212), oval(854, 364, 62, 98),
  ],
  growth: notes.growth.map(({ at: [x, y] }) => oval(x, y, 38, 23)),
  people: [],
  words: [],
  exchange: [
    { points: [[472, 332, 'baleko'], [600, 188], [718, 220], [826, 284, 'bwayma']], curve: true },
    { points: [[604, 304], [686, 244], [772, 252], [860, 327]], curve: true },
    { points: [[144, 462], [330, 596], [610, 598], [796, 446]], curve: true, bothWays: true },
  ],
  magic: [
    { points: [rites[0].at, [740, 450], [490, 420], rites[1].at], curve: true },
    { points: [rites[1].at, rites[2].at, rites[3].at] },
    { points: [rites[3].at, [728, 304], [782, 294], rites[4].at], curve: true },
  ],
};

type Box = { x: number; y: number; w: number; h: number };
function placeLabel(point: ProjectedPoint, w: number, h: number, width: number, height: number, occupied: Box[]) {
  if (!point.visible) return;
  // Try both sides of the anchor before moving farther away. Never obscure
  // another caption or a landmark. Zooming in makes room for more names.
  for (const gap of [17, 32, 47, 62, 77, 92, 107, 122, 137]) {
    for (const side of [-1, 1]) {
      const target = point.y + side * (gap + h / 2);
      const y = Math.max(h / 2 + 4, Math.min(height - h / 2 - 4, target));
      if (Math.abs(y - point.y) < h / 2 + 7) continue;
      for (const shift of [0, -w * .44, w * .44, -w * .85, w * .85]) {
        const x = Math.max(w / 2 + 4, Math.min(width - w / 2 - 4, point.x + shift));
        if (occupied.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 3 && Math.abs(b.y - y) < (b.h + h) / 2 + 3)) continue;
        const box = { x, y, w, h };
        occupied.push(box);
        return box;
      }
    }
  }
}

export function GardenLayerKey({ layers }: { layers: LayerId[] }) {
  return (
    <details className="garden-layer-key">
      <summary>Read the layer key</summary>
      <div>
        {layers.map(id => (
          <div key={id}>
            <h3>{LAYER_MAP[id].label}</h3>
            <ul>
              {notes[id].map(note => (
                <li key={note.title}>
                  <strong>{note.step && note.step + ' · '}{note.title}</strong>{note.detail && ' · ' + note.detail}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

export type DrawAnnotations = (project: Project, pins: ProjectedPoint[], walking?: boolean) => void;
interface Props {
  layers: LayerId[];
  illustrated?: { scale: number; tx: number; ty: number };
  hotspots: GardenHotspot[];
}

// Keep the annotation geometry in the same animation frame as the camera.
// Labels use screen pixels, even when the underlying plate is magnified.
export const GardenAnnotations = forwardRef<DrawAnnotations, Props>(function GardenAnnotations(
  { layers, illustrated, hotspots }, ref
) {
  const root = useRef<SVGGElement>(null);
  const arrow = useId().replace(/:/g, '');
  const paths = useRef(new Map<Guide, SVGGElement>());
  const leaders = useRef(new Map<Note, SVGGElement>());
  const labels = useRef(new Map<Note, SVGGElement>());

  const draw: DrawAnnotations = (project, pins, walking = false) => {
    const group = root.current;
    const svg = group?.ownerSVGElement;
    if (!group || !svg) return;
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (!width || !height) return;
    if (illustrated) group.setAttribute('transform', `scale(${1000 / width})`);
    const compact = width < 600 || layers.length > 2;
    const pinSize = illustrated ? Math.max(10, width * illustrated.scale * .022) : 24;
    const occupied: Box[] = pins.filter(p => p.visible).map(p => ({ ...p, w: pinSize, h: pinSize }));
    if (illustrated) occupied.push({ x: width - 76, y: height - 29, w: 142, h: 50 });
    const captions = illustrated
      ? svg.querySelectorAll('.cg-hotspot-node:is(.is-selected, .is-connected) .cg-landmark-plaque')
      : svg.parentElement?.querySelectorAll(
        '.garden-diorama__markers [data-in-view="true"]:is([aria-pressed="true"], [data-primary="true"]) .garden-diorama__label'
      );
    if (captions?.length) {
      const origin = svg.getBoundingClientRect();
      for (const caption of captions) {
        const { left, top, width: w, height: h } = caption.getBoundingClientRect();
        if (w && h) occupied.push({ x: left - origin.left + w / 2, y: top - origin.top + h / 2, w, h });
      }
    }

    // Read the text metrics before moving any labels. Interleave layers so
    // a dense vocabulary layer cannot crowd out every other interpretation.
    const entries = layers.flatMap(id => notes[id].map((note, index) => ({ note, index })))
      .sort((a, b) => a.index - b.index)
      .map(({ note }) => {
        const node = labels.current.get(note)!;
        const [title, detail] = node.querySelectorAll('text');
        const titleWidth = Math.ceil(title.getComputedTextLength()) + 16;
        const w = note.detail && !compact ? Math.max(titleWidth, Math.ceil(detail.getComputedTextLength()) + 16) : titleWidth;
        return { note, node, w, titleWidth, detail };
      });

    paths.current.forEach((node, guide) => {
      // Ground-level views can straddle the projection plane. Only draw
      // routes and boundaries from above, and keep nearby names on the walk.
      node.style.display = walking ? 'none' : '';
      if (walking) return;
      const coords = guide.points.map(site => {
        const { x, y } = project(site);
        return x + ',' + y;
      });
      const d = 'M' + coords[0] + (guide.curve ? 'C' : 'L') + coords.slice(1).join(' ') + (guide.closed ? 'Z' : '');
      for (const path of node.children) path.setAttribute('d', d);
    });

    for (const { note, node, w, titleWidth, detail } of entries) {
      const point = project(note.at);
      const full = note.detail && !compact && placeLabel(point, w, 40, width, height, occupied);
      const named = full || placeLabel(point, titleWidth, 24, width, height, occupied);
      // Keep the sequence readable on small maps, even when only a step
      // number fits. The key below the map includes the complete names.
      const box = named || (note.step && placeLabel(point, 24, 24, width, height, occupied));
      const leader = leaders.current.get(note)!;
      node.style.visibility = leader.style.visibility = box ? 'visible' : 'hidden';
      if (!box) continue;
      node.setAttribute('transform', `translate(${box.x},${box.y})`);
      leader.setAttribute('transform', `translate(${point.x},${point.y})`);
      const line = leader.querySelector('line')!;
      line.setAttribute('x2', String(box.x - point.x));
      line.setAttribute('y2', String(box.y - point.y));
      const rect = node.querySelector('rect')!;
      rect.setAttribute('x', String(-box.w / 2));
      rect.setAttribute('y', String(-box.h / 2));
      rect.setAttribute('width', String(box.w));
      rect.setAttribute('height', String(box.h));
      const title = node.querySelector('text')!;
      title.setAttribute('y', full ? '-3' : '4');
      detail.style.visibility = full ? '' : 'hidden';
      if (note.step) {
        title.style.visibility = named ? '' : 'hidden';
        node.querySelector<SVGTextElement>('.garden-annotations__step')!.style.visibility = named ? 'hidden' : '';
      }
    }
  };
  useImperativeHandle(ref, () => draw);

  useEffect(() => {
    const svg = root.current?.ownerSVGElement;
    if (!svg || !illustrated) return;
    function paint() {
      if (!svg || !illustrated) return;
      const ratio = svg.clientWidth / 1000;
      const project: Project = ([x, y]) => {
        x = (x * illustrated.scale + illustrated.tx) * ratio;
        y = (y * illustrated.scale + illustrated.ty) * ratio;
        return { x, y, visible: x >= 0 && y >= 0 && x <= svg.clientWidth && y <= svg.clientHeight };
      };
      draw(project, hotspots.map(spot => project([spot.x, spot.y])));
    }
    const observer = new ResizeObserver(paint);
    observer.observe(svg);
    paint();
    return () => observer.disconnect();
  }, [illustrated, layers, hotspots]);

  return (
    <g ref={root} className="garden-annotations" pointerEvents="none">
      <defs>
        <marker id={arrow} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto-start-reverse">
          <path d="M0 0 7 4 0 8 2 4Z" fill="#ff977e" stroke="#382c24" strokeWidth=".6" />
        </marker>
      </defs>
      {layers.map(id => (
        <g key={id} className={`cg-overlay-${id}`} style={{ '--accent': LAYER_MAP[id].color } as CSSProperties}>
          {guides[id].map((guide, i) => (
            <g className="garden-annotations__guide" key={i}
              ref={node => { if (node) paths.current.set(guide, node); else paths.current.delete(guide); }}>
              <path stroke="#1b302a" strokeOpacity=".8" strokeWidth="5" />
              <path stroke="var(--accent)" strokeWidth="2.6"
                strokeDasharray={id === 'magic' ? '5 5' : id === 'growth' ? undefined : '9 5'}
                markerEnd={id === 'exchange' ? `url(#${arrow})` : undefined}
                markerStart={guide.bothWays ? `url(#${arrow})` : undefined}
                className={id === 'exchange' ? 'cg-flow-path' : undefined} />
            </g>
          ))}
          {notes[id].map(note => (
            <g key={note.title} visibility="hidden"
              ref={node => { if (node) leaders.current.set(note, node); else leaders.current.delete(note); }}>
              <line stroke="var(--accent)" strokeWidth="1.6" />
              <circle r="4" fill="var(--accent)" stroke="#162c24" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      ))}
      {layers.map(id => (
        <g key={id} data-layer={id} style={{ '--accent': LAYER_MAP[id].color } as CSSProperties}>
          {notes[id].map(note => (
            <g key={note.title} className="garden-annotations__label" visibility="hidden"
              ref={node => { if (node) labels.current.set(note, node); else labels.current.delete(note); }}>
              <rect rx="4" fill="#172f29" stroke="var(--accent)" strokeWidth="1.5" />
              <text fill="#fffbed">{note.step && note.step + ' · '}{note.title}</text>
              <text y="12" fill="#e0ebe1" fontWeight="450">{note.detail}</text>
              {note.step && <text className="garden-annotations__step" y="4" fill="#fffbed">{note.step}</text>}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
});

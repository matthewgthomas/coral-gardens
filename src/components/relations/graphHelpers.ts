import * as d3 from 'd3';
import type {
  AtlasDataset,
  AtlasEntity,
  AtlasRelationship,
  EntityType,
  EvidenceCategory,
  LayerId,
  RelationshipType,
} from '../../types/atlas';

export interface RelationshipStyleMeta {
  label: string;
  inverseLabel: string;
  stroke: string;
  dashArray?: string;
  description: string;
}

export const RELATIONSHIP_META: Record<RelationshipType, RelationshipStyleMeta> = {
  cultivates: {
    label: 'cultivates',
    inverseLabel: 'is cultivated through',
    stroke: '#B6CB87',
    description: 'Skilled agricultural tending, planting, staking, or soil work.',
  },
  gives_to: {
    label: 'gives to',
    inverseLabel: 'receives gift from',
    stroke: '#DD826D',
    description: 'Presentation of harvest produce, wealth, or obligatory gifts.',
  },
  receives_from: {
    label: 'receives from',
    inverseLabel: 'provides to',
    stroke: '#E8C879',
    description: 'Receipt of yams, valuables, or redistributive support.',
  },
  has_access_to: {
    label: 'has access to',
    inverseLabel: 'is accessed by',
    stroke: '#54B9B2',
    description: 'Documented tenure, usufruct rights, or sub-clan entitlement.',
  },
  is_associated_with: {
    label: 'is associated with',
    inverseLabel: 'is associated with',
    stroke: '#8FD4CE',
    description: 'Documented structural, spatial, or institutional connection.',
  },
  precedes: {
    label: 'precedes',
    inverseLabel: 'follows',
    stroke: '#C8DC9B',
    description: 'Sequential order in the Kiriwinian agricultural and ritual cycle.',
  },
  takes_place_at: {
    label: 'takes place at',
    inverseLabel: 'hosts practice or rite',
    stroke: '#54B9B2',
    description: 'Spatial anchoring of labour, deliberation, storage, or ceremony.',
  },
  is_described_by: {
    label: 'is described by',
    inverseLabel: 'names or classifies',
    stroke: '#B8C6EA',
    description: 'Kilivila lexical classification or ethnographic documentation.',
  },
  is_interpreted_as: {
    label: 'is interpreted as',
    inverseLabel: 'interprets',
    stroke: '#E8C879',
    dashArray: '6 3',
    description: 'Theoretical or analytical framing by Malinowski or subsequent scholars.',
  },
  is_disputed_by: {
    label: 'is disputed by',
    inverseLabel: 'critiques or qualifies',
    stroke: '#F29B86',
    dashArray: '3 3',
    description: 'Contested or revised by later anthropological and linguistic research.',
  },
};

export interface EntityTypeMeta {
  label: string;
  shortLabel: string;
  accent: string;
  fill: string;
  zoneAngle: number;
  zoneRadius: number;
}

export const ENTITY_TYPE_META: Record<EntityType, EntityTypeMeta> = {
  object_plant: {
    label: 'Plants & Material Objects',
    shortLabel: 'Plant / Object',
    accent: '#B6CB87',
    fill: '#1E4638',
    zoneAngle: 0,
    zoneRadius: 72,
  },
  place: {
    label: 'Places & Land Units',
    shortLabel: 'Place',
    accent: '#54B9B2',
    fill: '#154448',
    zoneAngle: Math.PI * 0.82,
    zoneRadius: 195,
  },
  practice: {
    label: 'Gardening Practices',
    shortLabel: 'Practice',
    accent: '#97C47D',
    fill: '#234432',
    zoneAngle: Math.PI * 0.54,
    zoneRadius: 185,
  },
  person_role: {
    label: 'People & Social Roles',
    shortLabel: 'Role',
    accent: '#E8C879',
    fill: '#3B3726',
    zoneAngle: -Math.PI * 0.74,
    zoneRadius: 195,
  },
  kinship: {
    label: 'Kinship Concepts',
    shortLabel: 'Kinship',
    accent: '#DD826D',
    fill: '#412B2B',
    zoneAngle: -Math.PI * 0.48,
    zoneRadius: 210,
  },
  social_group: {
    label: 'Social Groups',
    shortLabel: 'Group',
    accent: '#ECA08D',
    fill: '#3F2B30',
    zoneAngle: -Math.PI * 0.34,
    zoneRadius: 215,
  },
  obligation: {
    label: 'Rights & Obligations',
    shortLabel: 'Obligation',
    accent: '#DD826D',
    fill: '#442A27',
    zoneAngle: -Math.PI * 0.16,
    zoneRadius: 205,
  },
  ritual: {
    label: 'Rituals & Ceremonies',
    shortLabel: 'Ritual',
    accent: '#E8C879',
    fill: '#3D3422',
    zoneAngle: Math.PI * 0.12,
    zoneRadius: 215,
  },
  period: {
    label: 'Seasons & Historical Periods',
    shortLabel: 'Period',
    accent: '#82D2CB',
    fill: '#1A3E46',
    zoneAngle: Math.PI * 0.32,
    zoneRadius: 240,
  },
  linguistic_concept: {
    label: 'Linguistic Concepts',
    shortLabel: 'Language',
    accent: '#BCC8EB',
    fill: '#242C4B',
    zoneAngle: -Math.PI * 0.94,
    zoneRadius: 250,
  },
  interpretation: {
    label: 'Ethnographic Interpretations',
    shortLabel: 'Interpretation',
    accent: '#E8C879',
    fill: '#2D2F48',
    zoneAngle: -Math.PI * 0.02,
    zoneRadius: 265,
  },
};

export const LAYER_META: Record<LayerId, { label: string; accent: string }> = {
  land: { label: 'Land', accent: '#54B9B2' },
  growth: { label: 'Growth', accent: '#B6CB87' },
  people: { label: 'People', accent: '#ECA08D' },
  exchange: { label: 'Exchange', accent: '#DD826D' },
  words: { label: 'Words', accent: '#BCC8EB' },
  magic: { label: 'Magic', accent: '#E8C879' },
};

export const EVIDENCE_META: Record<
  EvidenceCategory,
  { label: string; shortLabel: string; badgeTone: string }
> = {
  documented_account: {
    label: 'Documented account',
    shortLabel: 'Documented',
    badgeTone: '#54B9B2',
  },
  reported_knowledge: {
    label: 'Reported knowledge',
    shortLabel: 'Reported',
    badgeTone: '#B6CB87',
  },
  malinowski_interpretation: {
    label: "Malinowski's interpretation",
    shortLabel: 'Malinowski',
    badgeTone: '#E8C879',
  },
  later_scholarship: {
    label: 'Later scholarship',
    shortLabel: 'Later scholarship',
    badgeTone: '#DD826D',
  },
  illustrative_reconstruction: {
    label: 'Illustrative reconstruction',
    shortLabel: 'Reconstruction',
    badgeTone: '#BCC8EB',
  },
  uncertainty: {
    label: 'Uncertainty',
    shortLabel: 'Uncertainty',
    badgeTone: '#F29B86',
  },
};

export interface CoralGraphNode extends d3.SimulationNodeDatum {
  id: string;
  entity: AtlasEntity;
  degree: number;
  radius: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
}

export interface CoralGraphLink extends d3.SimulationLinkDatum<CoralGraphNode> {
  id: string;
  relationship: AtlasRelationship;
  sourceId: string;
  targetId: string;
  parallelIndex: number;
  parallelTotal: number;
}

export interface CoralGraphLayout {
  width: number;
  height: number;
  nodes: CoralGraphNode[];
  nodeMap: Map<string, CoralGraphNode>;
  links: CoralGraphLink[];
}

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export function computeCoralGraphLayout(
  entities: AtlasEntity[],
  relationships: AtlasRelationship[],
  width = 1080,
  height = 720,
): CoralGraphLayout {
  const cx = width / 2;
  const cy = height / 2;

  const degreeMap = new Map<string, number>();
  for (const e of entities) degreeMap.set(e.id, 0);
  for (const r of relationships) {
    degreeMap.set(r.source, (degreeMap.get(r.source) ?? 0) + 1);
    degreeMap.set(r.target, (degreeMap.get(r.target) ?? 0) + 1);
  }

  const nodes: CoralGraphNode[] = entities.map((entity) => {
    const meta = ENTITY_TYPE_META[entity.type];
    const h1 = deterministicHash(entity.id);
    const h2 = deterministicHash(`${entity.id}:radial`);
    const degree = degreeMap.get(entity.id) ?? 0;
    const radius = Math.min(24, Math.max(12, 11 + Math.sqrt(degree) * 2.4));

    const angleJitter = (h1 - 0.5) * 0.65;
    const radialJitter = (h2 - 0.5) * 70;
    const angle = entity.type === 'object_plant' ? h1 * Math.PI * 2 : meta.zoneAngle + angleJitter;
    const dist = Math.max(24, meta.zoneRadius + radialJitter - Math.min(45, degree * 2.5));

    const targetX = cx + Math.cos(angle) * dist * 1.24;
    const targetY = cy + Math.sin(angle) * dist * 0.92;

    return {
      id: entity.id,
      entity,
      degree,
      radius,
      targetX,
      targetY,
      x: targetX,
      y: targetY,
    };
  });

  const nodeIds = new Set(nodes.map((n) => n.id));
  const pairGroups = new Map<string, AtlasRelationship[]>();
  for (const rel of relationships) {
    if (!nodeIds.has(rel.source) || !nodeIds.has(rel.target)) continue;
    const pairKey = [rel.source, rel.target].sort().join('::');
    const existing = pairGroups.get(pairKey);
    if (existing) {
      existing.push(rel);
    } else {
      pairGroups.set(pairKey, [rel]);
    }
  }

  const links: CoralGraphLink[] = [];
  for (const group of pairGroups.values()) {
    group.forEach((rel, idx) => {
      links.push({
        id: rel.id,
        relationship: rel,
        source: rel.source,
        target: rel.target,
        sourceId: rel.source,
        targetId: rel.target,
        parallelIndex: idx,
        parallelTotal: group.length,
      });
    });
  }

  if (nodes.length > 0) {
    const sim = d3
      .forceSimulation<CoralGraphNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<CoralGraphNode, CoralGraphLink>(links)
          .id((d) => d.id)
          .distance((l) => {
            const sDeg = degreeMap.get(l.sourceId) ?? 1;
            const tDeg = degreeMap.get(l.targetId) ?? 1;
            return 84 + Math.min(54, (sDeg + tDeg) * 2.2);
          })
          .strength(0.36),
      )
      .force('charge', d3.forceManyBody<CoralGraphNode>().strength(-275))
      .force(
        'collide',
        d3
          .forceCollide<CoralGraphNode>()
          .radius((d) => d.radius + 20)
          .iterations(3),
      )
      .force('x', d3.forceX<CoralGraphNode>((d) => d.targetX).strength(0.2))
      .force('y', d3.forceY<CoralGraphNode>((d) => d.targetY).strength(0.22))
      .stop();

    for (let i = 0; i < 280; i += 1) {
      sim.tick();
    }

    // Fit cleanly into padded bounds so coral colony fills the frame without edge clipping
    const padX = 88;
    const padY = 68;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const targetSpanX = width - padX * 2;
    const targetSpanY = height - padY * 2;

    for (const n of nodes) {
      n.x = padX + ((n.x - minX) / spanX) * targetSpanX;
      n.y = padY + ((n.y - minY) / spanY) * targetSpanY;
    }
  }

  const nodeMap = new Map<string, CoralGraphNode>();
  for (const n of nodes) nodeMap.set(n.id, n);

  return { width, height, nodes, nodeMap, links };
}

export interface FilamentGeometry {
  d: string;
  midX: number;
  midY: number;
}

export function buildCoralFilamentPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  idSeed: string,
  parallelIndex = 0,
  parallelTotal = 1,
): FilamentGeometry {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const baseSign = deterministicHash(idSeed) > 0.5 ? 1 : -1;
  const parallelOffset =
    parallelTotal > 1 ? (parallelIndex - (parallelTotal - 1) / 2) * 26 : 0;
  const organicBend = Math.min(46, dist * 0.16) * baseSign + parallelOffset;

  const c1x = x1 + dx * 0.32 + nx * organicBend;
  const c1y = y1 + dy * 0.32 + ny * organicBend;
  const c2x = x1 + dx * 0.68 + nx * (organicBend * 0.62);
  const c2y = y1 + dy * 0.68 + ny * (organicBend * 0.62);

  // Exact cubic Bezier midpoint at t = 0.5
  const midX = 0.125 * x1 + 0.375 * c1x + 0.375 * c2x + 0.125 * x2;
  const midY = 0.125 * y1 + 0.375 * c1y + 0.375 * c2y + 0.125 * y2;

  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    midX,
    midY,
  };
}

export interface PathStep {
  relationship: AtlasRelationship;
  from: AtlasEntity;
  to: AtlasEntity;
  direction: 'forward' | 'reverse';
  verbLabel: string;
}

export interface DocumentedPath {
  id: string;
  nodes: AtlasEntity[];
  steps: PathStep[];
  entityIds: Set<string>;
  relationshipIds: Set<string>;
  layersTraversed: LayerId[];
  hasDisputedOrUncertainStep: boolean;
}

export function findDocumentedPaths(
  dataset: AtlasDataset,
  startId: string,
  endId: string,
  maxPaths = 4,
  maxDepth = 6,
): DocumentedPath[] {
  if (!startId || !endId || startId === endId) return [];

  const entityMap = new Map<string, AtlasEntity>();
  for (const e of dataset.entities) entityMap.set(e.id, e);
  if (!entityMap.has(startId) || !entityMap.has(endId)) return [];

  interface AdjEdge {
    neighborId: string;
    rel: AtlasRelationship;
    direction: 'forward' | 'reverse';
  }

  const adj = new Map<string, AdjEdge[]>();
  for (const e of dataset.entities) adj.set(e.id, []);

  for (const rel of dataset.relationships) {
    if (!entityMap.has(rel.source) || !entityMap.has(rel.target)) continue;
    adj.get(rel.source)?.push({
      neighborId: rel.target,
      rel,
      direction: 'forward',
    });
    adj.get(rel.target)?.push({
      neighborId: rel.source,
      rel,
      direction: 'reverse',
    });
  }

  interface QueueState {
    nodeIds: string[];
    edges: AdjEdge[];
  }

  const queue: QueueState[] = [{ nodeIds: [startId], edges: [] }];
  const found: DocumentedPath[] = [];
  const seenSignatures = new Set<string>();
  let shortestLen: number | null = null;

  while (queue.length > 0 && found.length < maxPaths) {
    const current = queue.shift()!;
    const lastId = current.nodeIds[current.nodeIds.length - 1];

    if (shortestLen !== null && current.edges.length > shortestLen + 2) {
      break;
    }

    if (lastId === endId && current.edges.length > 0) {
      const nodeSignature = current.nodeIds.join('->');
      if (!seenSignatures.has(nodeSignature)) {
        seenSignatures.add(nodeSignature);
        if (shortestLen === null) shortestLen = current.edges.length;

        const nodes = current.nodeIds.map((id) => entityMap.get(id)!);
        const steps: PathStep[] = current.edges.map((edge, idx) => {
          const from = nodes[idx];
          const to = nodes[idx + 1];
          const meta = RELATIONSHIP_META[edge.rel.type];
          const verbLabel =
            edge.direction === 'forward'
              ? edge.rel.label || meta.label
              : meta.inverseLabel;
          return {
            relationship: edge.rel,
            from,
            to,
            direction: edge.direction,
            verbLabel,
          };
        });

        const layerSet = new Set<LayerId>();
        let hasDisputedOrUncertainStep = false;
        for (const step of steps) {
          for (const l of step.relationship.layers) layerSet.add(l);
          if (
            step.relationship.type === 'is_disputed_by' ||
            step.relationship.evidenceCategory === 'uncertainty' ||
            Boolean(step.relationship.uncertaintyNote)
          ) {
            hasDisputedOrUncertainStep = true;
          }
        }

        found.push({
          id: `path-${found.length + 1}-${nodeSignature}`,
          nodes,
          steps,
          entityIds: new Set(current.nodeIds),
          relationshipIds: new Set(steps.map((s) => s.relationship.id)),
          layersTraversed: Array.from(layerSet),
          hasDisputedOrUncertainStep,
        });
      }
      continue;
    }

    if (current.edges.length >= maxDepth) continue;

    const neighbors = adj.get(lastId) ?? [];
    for (const edge of neighbors) {
      if (current.nodeIds.includes(edge.neighborId)) continue;
      queue.push({
        nodeIds: [...current.nodeIds, edge.neighborId],
        edges: [...current.edges, edge],
      });
    }
  }

  return found;
}

export interface CuratedPair {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  subtitle: string;
  whyItMatters: string;
}

export function getCuratedPairs(dataset: AtlasDataset): CuratedPair[] {
  const ids = new Set(dataset.entities.map((e) => e.id));

  const candidates: CuratedPair[] = [
    {
      id: 'bwayma-dala',
      fromId: 'bwayma',
      toId: 'dala',
      label: 'bwayma ↔ dala (Yam house & matriline)',
      subtitle: 'Architecture & matrilineal sub-clan identity',
      whyItMatters:
        'Shows how a physical log storehouse in the village ring makes matrilineal kinship obligations and affinal harvest transfers publicly visible.',
    },
    {
      id: 'taytu-doba',
      fromId: 'taytu',
      toId: 'doba-womens-wealth',
      label: "taytu ↔ doba (Small yam & women's wealth)",
      subtitle: 'Men’s garden yams & Annette Weiner’s critique',
      whyItMatters:
        'Connects everyday yam cultivation to later feminist scholarship showing how male urigubu harvests interlock with women’s banana-leaf wealth in mortuary sagali.',
    },
    {
      id: 'dayma-context',
      fromId: 'dayma',
      toId: 'context-of-situation',
      label: 'dayma ↔ context of situation (Digging stick & speech)',
      subtitle: 'Wooden implement & Volume II linguistic theory',
      whyItMatters:
        'Traces how the simplest agricultural tool leads through garden labour and ritual speech into Malinowski’s pragmatic philosophy of language.',
    },
    {
      id: 'kamkokola-urigubu',
      fromId: 'kamkokola',
      toId: 'urigubu',
      label: 'kamkokola ↔ urigubu (Magical prism & harvest gift)',
      subtitle: 'Plot-corner magic & affinal political economy',
      whyItMatters:
        'Follows the chain from consecrating the plot boundary and supporting vine growth to the harvest presentation owed to a sister’s household.',
    },
    {
      id: 'kali-colonial',
      fromId: 'kali',
      toId: 'colonial-papua-1915',
      label: 'kali ↔ Colonial Papua 1915–18 (Fence & historical context)',
      subtitle: 'Material garden enclosure & ethnographic production',
      whyItMatters:
        'Links everyday Kiriwinian garden architecture to the historical and colonial conditions under which Malinowski recorded his Omarakana fieldwork.',
    },
  ];

  const valid = candidates.filter((c) => ids.has(c.fromId) && ids.has(c.toId));
  if (valid.length >= 3 || dataset.entities.length < 2) {
    return valid;
  }

  // Fallback pairs if testing with a minimal custom dataset
  const e0 = dataset.entities[0];
  const eLast = dataset.entities[dataset.entities.length - 1];
  return [
    ...valid,
    {
      id: `${e0.id}-${eLast.id}`,
      fromId: e0.id,
      toId: eLast.id,
      label: `${e0.kilivila ?? e0.name} ↔ ${eLast.kilivila ?? eLast.name}`,
      subtitle: 'Documented association trail',
      whyItMatters:
        'Reveals intermediate practices, roles, and obligations linking two distinct concepts in the corpus.',
    },
  ];
}

export interface SharedNeighborItem {
  neighbor: AtlasEntity;
  linksWithA: AtlasRelationship[];
  linksWithB: AtlasRelationship[];
}

export interface ConceptComparison {
  entityA: AtlasEntity;
  entityB: AtlasEntity;
  directLinks: AtlasRelationship[];
  sharedNeighbors: SharedNeighborItem[];
  onlyANeighbors: { neighbor: AtlasEntity; relationship: AtlasRelationship }[];
  onlyBNeighbors: { neighbor: AtlasEntity; relationship: AtlasRelationship }[];
  sharedLayers: LayerId[];
  onlyALayers: LayerId[];
  onlyBLayers: LayerId[];
  sharedPassageIds: string[];
  shortestPath: DocumentedPath | null;
}

export function compareConcepts(
  dataset: AtlasDataset,
  idA: string,
  idB: string,
): ConceptComparison | null {
  const entityMap = new Map<string, AtlasEntity>();
  for (const e of dataset.entities) entityMap.set(e.id, e);

  const entityA = entityMap.get(idA);
  const entityB = entityMap.get(idB);
  if (!entityA || !entityB) return null;

  const directLinks = dataset.relationships.filter(
    (r) =>
      (r.source === idA && r.target === idB) ||
      (r.source === idB && r.target === idA),
  );

  const mapNeighbors = (targetId: string) => {
    const byNeighbor = new Map<string, AtlasRelationship[]>();
    for (const r of dataset.relationships) {
      let otherId: string | null = null;
      if (r.source === targetId) otherId = r.target;
      else if (r.target === targetId) otherId = r.source;
      if (!otherId || otherId === idA || otherId === idB) continue;
      if (!entityMap.has(otherId)) continue;
      const list = byNeighbor.get(otherId) ?? [];
      list.push(r);
      byNeighbor.set(otherId, list);
    }
    return byNeighbor;
  };

  const neighborsA = mapNeighbors(idA);
  const neighborsB = mapNeighbors(idB);

  const sharedNeighbors: SharedNeighborItem[] = [];
  const onlyANeighbors: { neighbor: AtlasEntity; relationship: AtlasRelationship }[] = [];
  const onlyBNeighbors: { neighbor: AtlasEntity; relationship: AtlasRelationship }[] = [];

  for (const [nId, linksA] of neighborsA.entries()) {
    const neighbor = entityMap.get(nId)!;
    const linksB = neighborsB.get(nId);
    if (linksB) {
      sharedNeighbors.push({
        neighbor,
        linksWithA: linksA,
        linksWithB: linksB,
      });
    } else {
      onlyANeighbors.push({ neighbor, relationship: linksA[0] });
    }
  }

  for (const [nId, linksB] of neighborsB.entries()) {
    if (!neighborsA.has(nId)) {
      onlyBNeighbors.push({
        neighbor: entityMap.get(nId)!,
        relationship: linksB[0],
      });
    }
  }

  const sharedLayers = entityA.layers.filter((l) => entityB.layers.includes(l));
  const onlyALayers = entityA.layers.filter((l) => !entityB.layers.includes(l));
  const onlyBLayers = entityB.layers.filter((l) => !entityA.layers.includes(l));
  const sharedPassageIds = entityA.passageIds.filter((p) =>
    entityB.passageIds.includes(p),
  );

  const paths = idA === idB ? [] : findDocumentedPaths(dataset, idA, idB, 1, 6);

  return {
    entityA,
    entityB,
    directLinks,
    sharedNeighbors,
    onlyANeighbors,
    onlyBNeighbors,
    sharedLayers,
    onlyALayers,
    onlyBLayers,
    sharedPassageIds,
    shortestPath: paths[0] ?? null,
  };
}

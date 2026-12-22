import type {
  GardenVisualState,
  GardenZone,
  LayerId,
  RelationshipType,
} from '../../types/atlas';

export interface ZoneDefinition {
  id: GardenZone;
  name: string;
  shortName: string;
  kilivila: string;
  xMin: number;
  xMax: number;
  zoomTarget: { scale: number; tx: number; ty: number };
  summary: string;
  reconstructionNote: string;
}

export const GARDEN_ZONES: ZoneDefinition[] = [
  {
    id: 'reef_coast',
    name: 'Coral Reef & Lagoon',
    shortName: 'Reef & lagoon',
    kilivila: 'lumata / bwarita',
    xMin: 0,
    xMax: 180,
    zoomTarget: { scale: 2.05, tx: 0, ty: -140 },
    summary:
      'A shallow reef fringes the island. Regular exchanges link the fishing villages along the lagoon with the yam gardens of inland Kiriwina.',
    reconstructionNote:
      'The illustration brings the coast closer to inland Kiriwina to show the ties between fishing villages and yam gardens.',
  },
  {
    id: 'rayboag_odila',
    name: 'Rayboag Ridge & Odila Bush',
    shortName: 'Ridge & bush',
    kilivila: 'rayboag · odila',
    xMin: 180,
    xMax: 340,
    zoomTarget: { scale: 2.05, tx: -310, ty: -140 },
    summary:
      'Deep pockets of humus fill the coral limestone of the ridge (rayboag). Inland, the ridge slopes down to low bush (odila), where land rests between periods of cultivation.',
    reconstructionNote:
      'The profile of the ridge follows Malinowski’s description of Kiriwina in Volume I, Chapter I.',
  },
  {
    id: 'buyagu_garden',
    name: 'Consecrated Buyagu Garden',
    shortName: 'Yam plots',
    kilivila: 'buyagu · baleko',
    xMin: 340,
    xMax: 700,
    zoomTarget: { scale: 1.75, tx: -410, ty: -115 },
    summary:
      'A stout fence (kali) keeps pigs out of the communal garden. Gardeners mark the corners of each plot (baleko) with kamkokola and divide the soil into planting squares (gubwatala).',
    reconstructionNote:
      'The plot divisions, tula poles, kamkokola corner posts and kalimomyo bowers follow Malinowski’s plans in Volume I, Figures 3–5.',
  },
  {
    id: 'village_baku',
    name: 'Omarakana Village & Baku',
    shortName: 'Omarakana',
    kilivila: 'kaboma · bwayma · baku',
    xMin: 700,
    xMax: 1000,
    zoomTarget: { scale: 1.95, tx: -920, ty: -155 },
    summary:
      'A sacred grove (kaboma) surrounds Omarakana. Family dwellings form the outer ring and yam houses (bwayma) the inner ring. The paramount chief’s storehouse stands on the central plaza (baku).',
    reconstructionNote:
      'The two rings of buildings follow Malinowski’s surveyed plan of Omarakana (1935, Volume I, Figure 2).',
  },
];

export interface LayerDefinition {
  id: LayerId;
  label: string;
  kilivilaHint: string;
  shortReveal: string;
  color: string;
  badgeTextDark: boolean;
}

export const LAYER_DEFINITIONS: LayerDefinition[] = [
  {
    id: 'land',
    label: 'Land',
    kilivilaHint: 'pwaypwaya · baleko',
    shortReveal: 'Plots, boundaries, dala tenure & access',
    color: '#B6CB87',
    badgeTextDark: true,
  },
  {
    id: 'growth',
    label: 'Growth',
    kilivilaHint: 'taytu · sopu',
    shortReveal: 'Crops, coral humus, vines & husbandry',
    color: '#88c576',
    badgeTextDark: true,
  },
  {
    id: 'people',
    label: 'People',
    kilivilaHint: 'dala · tokwaybagula',
    shortReveal: 'Social roles, skilled labour & kinship',
    color: '#54B9B2',
    badgeTextDark: true,
  },
  {
    id: 'exchange',
    label: 'Exchange',
    kilivilaHint: 'urigubu · bwayma',
    shortReveal: 'Harvest gifts, affinal duties & prestige',
    color: '#DD826D',
    badgeTextDark: true,
  },
  {
    id: 'words',
    label: 'Words',
    kilivilaHint: 'biga · megwa',
    shortReveal: 'Spatial Kilivila terms & speech in situ',
    color: '#F1E9D6',
    badgeTextDark: true,
  },
  {
    id: 'magic',
    label: 'Magic',
    kilivilaHint: 'towosi · kamkokola',
    shortReveal: 'Documented ritual sequence & authority',
    color: '#E8C879',
    badgeTextDark: true,
  },
];

export const LAYER_MAP: Record<LayerId, LayerDefinition> = Object.fromEntries(
  LAYER_DEFINITIONS.map((d) => [d.id, d])
) as Record<LayerId, LayerDefinition>;

export interface SeasonalPalette {
  state: GardenVisualState;
  badgeLabel: string;
  skyTop: string;
  skyBottom: string;
  soilBase: string;
  soilMound: string;
  odilaBrush: string;
  vineHeightRatio: number; // 0..1
  foliageColor: string;
  foliageAccent: string;
  showClearingSmoke: boolean;
  showKalimomyoHeaps: boolean;
  bwaymaFullness: number; // 0..1
  showFestiveGlow: boolean;
  landscapeNote: string;
}

export const SEASONAL_PALETTES: Record<GardenVisualState, SeasonalPalette> = {
  clearing: {
    state: 'clearing',
    badgeLabel: 'Land Preparation & Burning',
    skyTop: '#16353A',
    skyBottom: '#355A5C',
    soilBase: '#87654E',
    soilMound: '#74533E',
    odilaBrush: '#6F7F54',
    vineHeightRatio: 0.08,
    foliageColor: '#7D8C5C',
    foliageAccent: '#B8A978',
    showClearingSmoke: true,
    showKalimomyoHeaps: false,
    bwaymaFullness: 0.35,
    showFestiveGlow: false,
    landscapeNote:
      'Following the kayaku council on the baku, scrub is cut (takaywa) and burnt (gabu); pale wood-ash enriches the coral humus before fencing.',
  },
  planting: {
    state: 'planting',
    badgeLabel: 'Inauguration, Tula Grid & Planting',
    skyTop: '#102E32',
    skyBottom: '#28575B',
    soilBase: '#6C4B3B',
    soilMound: '#5B3D2F',
    odilaBrush: '#527B50',
    vineHeightRatio: 0.28,
    foliageColor: '#6A9460',
    foliageAccent: '#B6CB87',
    showClearingSmoke: false,
    showKalimomyoHeaps: false,
    bwaymaFullness: 0.25,
    showFestiveGlow: false,
    landscapeNote:
      'Tula poles divide each baleko into neat gubwatala squares; seed yams (yagogu) are set into loosened mounds with the dayma digging stick as young shoots emerge.',
  },
  growing: {
    state: 'growing',
    badgeLabel: 'Full Vine Canopy & Staking',
    skyTop: '#0F2D33',
    skyBottom: '#2B6468',
    soilBase: '#694A3A',
    soilMound: '#583C2E',
    odilaBrush: '#497349',
    vineHeightRatio: 0.96,
    foliageColor: '#527B50',
    foliageAccent: '#B6CB87',
    showClearingSmoke: false,
    showKalimomyoHeaps: false,
    bwaymaFullness: 0.2,
    showFestiveGlow: false,
    landscapeNote:
      'Slender kavatam poles and monumental kamkokola corner prisms carry a dense green canopy of counter-clockwise twining taytu vines over weeded earth (pwakova).',
  },
  harvest: {
    state: 'harvest',
    badgeLabel: 'Main Harvest & Kalimomyo Bowers',
    skyTop: '#18343A',
    skyBottom: '#3D6764',
    soilBase: '#7A5745',
    soilMound: '#6A4939',
    odilaBrush: '#5D7B52',
    vineHeightRatio: 0.65,
    foliageColor: '#7E8F56',
    foliageAccent: '#D9BE77',
    showClearingSmoke: false,
    showKalimomyoHeaps: true,
    bwaymaFullness: 0.72,
    showFestiveGlow: false,
    landscapeNote:
      'Dug tubers are brushed clean and stacked inside conical kalimomyo latticework bowers in the plots so gardening skill and urigubu heaps can be admired before transport.',
  },
  storage_festive: {
    state: 'storage_festive',
    badgeLabel: 'Bwayma Storage, Vilamalia & Milamala',
    skyTop: '#19243D',
    skyBottom: '#293D54',
    soilBase: '#7D604E',
    soilMound: '#6C5141',
    odilaBrush: '#4B6B4B',
    vineHeightRatio: 0.14,
    foliageColor: '#647D58',
    foliageAccent: '#E8C879',
    showClearingSmoke: false,
    showKalimomyoHeaps: false,
    bwaymaFullness: 1.0,
    showFestiveGlow: true,
    landscapeNote:
      'Garden plots rest after harvest while Omarakana’s open-log bwayma storehouses gleam with tiered taytu stacks, anchored by vilamalia rites ahead of festive milamala.',
  },
};

const LAYER_NOTES: Record<LayerId, string> = {
  land: 'Follow the boundaries of the fallow bush, the fenced garden and the grove around Omarakana.',
  growth: 'Look for pockets of coral soil, yam vines on stakes and taro in the wetter hollows.',
  people: 'Find the gardeners, the towosi and the households that receive the harvest.',
  exchange: 'Follow the arrows from yam plots to storehouses and between fishing and gardening villages.',
  words: 'Read the Kilivila names for places and structures alongside their English meanings.',
  magic: 'Follow the numbered rites from the kayaku council to the anchoring of stored yams.',
};

const PAIR_NOTES: Record<string, string> = {
  'land+people': 'Land rights shape who can cultivate each plot. Gardeners allocate plots at the kayaku council.',
  'growth+magic': 'In Malinowski’s account, the towosi’s rites mark the rhythm of planting, weeding and staking.',
  'exchange+people': 'A gardener sends urigubu yams to his sister’s household. Women’s wealth also sustains ties within the dala.',
  'exchange+land': 'Gardeners display the harvest first in the plots and later in the village storehouses.',
  'magic+words': 'Ritual speech takes its meaning from what the towosi does at fences, plot corners and storehouses.',
  'land+words': 'Compare the names for a whole garden (buyagu), an individual plot (baleko) and a planting square (gubwatala).',
  'exchange+magic': 'Once urigubu yams reach the storehouses, vilamalia rites concern how long the supply will last.',
  'growth+land': 'Gardeners match crops to the soil, from yam mounds to damp hollows for taro.',
};

export function computeLayerSynthesis(layers: LayerId[]): string {
  if (!layers.length) return 'Choose one or more layers to highlight matching landmarks.';
  if (layers.length === 1) return LAYER_NOTES[layers[0]];
  const pair = PAIR_NOTES[[...layers].sort().join('+')];
  if (pair) return pair;
  return layers.map(id => LAYER_MAP[id].label).join(' + ') + ' · Landmarks matching any of these layers are highlighted.';
}

export function formatRelationshipVerb(type: RelationshipType, label?: string): string {
  if (label && label.trim().length > 0) {
    return label;
  }
  return type.replace(/_/g, ' ');
}

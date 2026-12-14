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
      'The atlas brings the coast closer to inland Kiriwina to show the ties between fishing villages and yam gardens.',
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
    color: '#527B50',
    badgeTextDark: false,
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
      'Following the kayaku council on the baku, scrub is cut (takaywa) and burned (gabu); pale wood-ash enriches the coral humus before fencing.',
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

const PAIR_SYNTHESES: Record<string, { title: string; body: string }> = {
  'land+people': {
    title: 'Territory & Social Organisation (Land + People)',
    body: 'Sub-clan emergence rights (dala and tolipwaypwaya), pre-season kayaku plot allocation on the baku, and individual household cultivation rights map social standing directly onto physical baleko plots and the showcase leywota plots near the path.',
  },
  'growth+magic': {
    title: 'Empirical Husbandry & Ritual Pacing (Growth + Magic)',
    body: 'In Malinowski’s account, towosi rites at the baku, plot corners (kamkokola), and mounds pace and coordinate technical cultivation stages—never substituting for soil knowledge, weeding (pwakova), or staking, and presented here without asserting supernatural causation.',
  },
  'exchange+people': {
    title: 'Kinship Materialised in Yams (People + Exchange)',
    body: 'Roughly half of a married man’s finest taytu harvest moves out of his own garden plot as urigubu to fill the bwayma of his sister’s household—while later scholarship (Annette Weiner) shows how women’s doba wealth reciprocally sustains matrilineal dala continuity.',
  },
  'land+exchange': {
    title: 'From Plot Soil to Public Prestige (Land + Exchange)',
    body: 'Soil fertility inside fenced baleko plots is publicly evaluated first in conical kalimomyo garden bowers and then between the open horizontal logs of village bwayma storehouses encircling the baku.',
  },
  'magic+words': {
    title: 'Pragmatic Speech in Situ (Words + Magic)',
    body: 'Volume II analyses how ritual language (biga megwa) and everyday gardening terms take meaning from their spatial context of situation—anchored to fences, kamkokola posts, seed yams, and storehouse foundations rather than abstract lexicon pages.',
  },
  'land+words': {
    title: 'A Named Landscape (Land + Words)',
    body: 'Kilivila spatial vocabulary partitions the island from uncut sacred grove (kaboma) and fallow bush (odila) to consecrated enclosure (buyagu), individual plot (baleko), and working square (gubwatala).',
  },
  'exchange+magic': {
    title: 'Enduring Abundance & Display (Exchange + Magic)',
    body: 'Once urigubu yams fill village storehouses, vilamalia prosperity rites address the solidity and endurance of stored tubers on the baku rather than crop growth in the soil.',
  },
  'growth+land': {
    title: 'Micro-Ecology of Coral Pockets (Land + Growth)',
    body: 'Gardeners match crop species—twining taytu, deep-rooted ceremonial kuvi, and moisture-loving uri taro—to humus pockets in raised coral limestone and gridded baleko earth.',
  },
};

const SINGLE_SYNTHESES: Record<LayerId, { title: string; body: string }> = {
  land: {
    title: 'Land Layer: Plots, Boundaries & Dala Tenure',
    body: 'Reveals how uncut sacred groves (kaboma), fallow bush (odila), fenced garden enclosures (buyagu), subdivided baleko plots, and central village ground (baku) organise rights of access and matriclan belonging.',
  },
  growth: {
    title: 'Growth Layer: Crops, Coral Soil & Husbandry',
    body: 'Highlights ecological gradients from coastal limestone pockets to volcanic-humus yam mounds, counter-clockwise taytu vine spirals on kavatam stakes, and seasonal plant development.',
  },
  people: {
    title: 'People Layer: Skilled Labour, Roles & Kinship',
    body: 'Shows where social roles intersect the landscape—from the paramount chief (guyau) and garden magician (towosi) on the baku to master gardeners (tokwaybagula) and communal weeding teams.',
  },
  exchange: {
    title: 'Exchange Layer: Urigubu Flows, Gifts & Prestige',
    body: 'Traces harvested tubers from garden plots and kalimomyo display bowers along the village path into sister-household bwayma storehouses and chiefly tribute bins.',
  },
  words: {
    title: 'Words Layer: Kilivila Spatial & Practical Vocabulary',
    body: 'Places indigenous Kiriwinian terminology directly onto the boundaries, tools, structures, and crops where Malinowski recorded speech in contexts of action.',
  },
  magic: {
    title: 'Magic Layer: Documented Towosi Rite Sequence',
    body: 'Maps the spatial sequence of public and plot-level agricultural rites—from kayaku and yowota inauguration to kamkokola corner structures and vilamalia storehouse anchoring—as an ethnographic institution.',
  },
};

export function computeLayerSynthesis(
  activeLayers: LayerId[],
  matchingHotspots: number,
  matchingRelations: number
): { title: string; body: string; statsLabel: string } {
  const statsLabel = `${matchingHotspots} landscape loci · ${matchingRelations} documented relations in view`;
  if (activeLayers.length === 0) {
    return {
      title: 'Surface Landscape — Toggle Layers to Reveal Invisible Systems',
      body: 'Activate any combination of Land, Growth, People, Exchange, Words, and Magic above to see how ecological, kinship, linguistic, and ritual systems coexist across the same physical ground.',
      statsLabel: 'All landscape hotspots visible',
    };
  }

  if (activeLayers.length === 1) {
    const single = SINGLE_SYNTHESES[activeLayers[0]];
    return { ...single, statsLabel };
  }

  const sorted = [...activeLayers].sort();
  if (sorted.length === 2) {
    const key = `${sorted[0]}+${sorted[1]}`;
    if (PAIR_SYNTHESES[key]) {
      return { ...PAIR_SYNTHESES[key], statsLabel };
    }
  }

  const names = activeLayers.map((id) => LAYER_MAP[id].label).join(' + ');
  const hasLandAndPeople =
    activeLayers.includes('land') && activeLayers.includes('people');
  const hasGrowthAndMagic =
    activeLayers.includes('growth') && activeLayers.includes('magic');
  const hasExchange = activeLayers.includes('exchange');

  const clauses: string[] = [];
  if (hasLandAndPeople) {
    clauses.push(
      'matrilineal dala land rights and kayaku plot divisions align territory with social roles'
    );
  }
  if (hasGrowthAndMagic) {
    clauses.push(
      'practical yam husbandry and towosi ritual sequences unfold along a shared seasonal discipline (without implying supernatural causation)'
    );
  }
  if (hasExchange) {
    clauses.push(
      'urigubu harvest transfers convert skilled garden work into visible affinal and political prestige in Omarakana’s bwayma ring'
    );
  }
  if (clauses.length === 0) {
    clauses.push(
      'material cultivation, spatial terminology, and social obligations overlap on the same plots, fences, and village storehouses'
    );
  }

  return {
    title: `Combined Perspective (${names})`,
    body: `Viewing ${names} together shows how ${clauses.join('; while ')}.`,
    statsLabel,
  };
}

export function formatRelationshipVerb(type: RelationshipType, label?: string): string {
  if (label && label.trim().length > 0) {
    return label;
  }
  return type.replace(/_/g, ' ');
}

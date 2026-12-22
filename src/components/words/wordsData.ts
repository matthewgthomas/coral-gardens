import type { IllustrationKey, LexiconDomain } from '../../types/atlas';

export const LEXICON_DOMAIN_META: Record<
  LexiconDomain,
  { label: string; shortLabel: string; description: string }
> = {
  land_space: {
    label: 'Land & Spatial Divisions',
    shortLabel: 'Land & Space',
    description:
      'Terms partitioning coral ridge, fallow bush, sacred groves, garden enclosures, plots, and village rings.',
  },
  crops_growth: {
    label: 'Crops, Tubers & Growth',
    shortLabel: 'Crops & Growth',
    description:
      'Botanical and developmental distinctions for yams, taro, vines, seed tubers, and abundance.',
  },
  labour_tools: {
    label: 'Labour, Implements & Structures',
    shortLabel: 'Labour & Tools',
    description:
      'Words naming digging sticks, axes, vine poles, fences, bowers, storehouses, and collective work stages.',
  },
  exchange_kinship: {
    label: 'Exchange, Kinship & Authority',
    shortLabel: 'Exchange & Kinship',
    description:
      'Social categories governing matrilineal land rights, affinal harvest gifts, household stores, and leadership.',
  },
  magic_speech: {
    label: 'Ritual, Speech & Pragmatic Theory',
    shortLabel: 'Magic & Speech',
    description:
      'Concepts describing garden magic, ritual registers, council deliberation, and Malinowski’s Volume II theory of language.',
  },
};

export interface SpatialContextStation {
  id: string;
  entityId: string;
  term: string;
  english: string;
  /** Height of the marker above the bottom of the illustration, in percent. */
  markerHeight: number;
  /** Background position for the circular detail of the same landscape. */
  detailPosition: string;
  zoneTag: string;
  speechInAction: string;
  pragmaticInsight: string;
}

export const SPATIAL_CONTEXT_STATIONS: SpatialContextStation[] = [
  {
    id: 'station-odila',
    entityId: 'odila',
    term: 'odila',
    english: 'Uncultivated bush & fallow land',
    markerHeight: 35,
    detailPosition: '1% 61%',
    zoneTag: 'Outer Bush',
    speechInAction:
      'Named during kayaku council deliberations when elders and the towosi weigh which tract of regenerating bush is ready to become this year’s garden.',
    pragmaticInsight:
      'Contrasts directly with buyagu: the same soil shifts lexical category once chosen, consecrated, and fenced.',
  },
  {
    id: 'station-kaboma',
    entityId: 'kaboma',
    term: 'kaboma',
    english: 'Tabooed sacred grove',
    markerHeight: 58,
    detailPosition: '13% 20%',
    zoneTag: 'Uncut Grove',
    speechInAction:
      'Invoked as a spatial prohibition during clearing (takaywa): axes must stop at its edge, preserving ancestral trees and spirits associated with the locality.',
    pragmaticInsight:
      'Demonstrates how a single topological noun carries binding ecological and ritual restraint.',
  },
  {
    id: 'station-buyagu',
    entityId: 'buyagu',
    term: 'buyagu',
    english: 'Enclosed communal garden site',
    markerHeight: 43,
    detailPosition: '30% 63%',
    zoneTag: 'Garden Whole',
    speechInAction:
      'Used to coordinate collective fencing (kali) and shared protection against bush pigs; marks the consecrated arena of a season’s collective labour.',
    pragmaticInsight:
      'Not merely physical acreage — buyagu names a bounded project of coordinated seasonal work and towosi oversight.',
  },
  {
    id: 'station-baleko',
    entityId: 'baleko',
    term: 'baleko',
    english: 'Individual named garden plot',
    markerHeight: 36,
    detailPosition: '52% 95%',
    zoneTag: 'Tenure Unit',
    speechInAction:
      'Claimed, leased, or assigned by proper name at the kayaku council; pairs sub-clan land title (dala / tolipwaypwaya) with an active cultivator’s skill.',
    pragmaticInsight:
      'Anchors accountability: neighbours praise a clean, well-staked baleko as the mark of a tokwaybagula (model gardener).',
  },
  {
    id: 'station-gubwatala',
    entityId: 'gubwatala',
    term: 'gubwatala & kamkokola',
    english: 'Subdivided square & magical corner prism',
    markerHeight: 44,
    detailPosition: '75% 58%',
    zoneTag: 'Plot Geometry',
    speechInAction:
      'Measured out with boundary stone heaps (tukulumwala) and upright corner poles (kamkokola), ordering both daily weeding (pwakova) and ritual progression.',
    pragmaticInsight:
      'Aesthetics, agronomy, and ceremony converge inside the geometry of a single plot.',
  },
  {
    id: 'station-bwayma',
    entityId: 'bwayma',
    term: 'baku & bwayma',
    english: 'Central plaza & open-log yam house',
    markerHeight: 54,
    detailPosition: '98% 24%',
    zoneTag: 'Village Ring',
    speechInAction:
      'At harvest, conical kalimomyo heaps are carried into the village baku and stacked in raised log bwayma where fullness is publicly admired — yet hedged by etiquette.',
    pragmaticInsight:
      'Completes the spatial arc: words of soil and vine become words of affinal obligation, prestige, and permanence (vilamalia).',
  },
];

export interface YamClassificationStage {
  id: string;
  entityId: string;
  term: string;
  gloss: string;
  situation: string;
  contrastNote: string;
  illustration: IllustrationKey;
}

export const YAM_CLASSIFICATION_STAGES: YamClassificationStage[] = [
  {
    id: 'yam-yagogu',
    entityId: 'yagogu',
    term: 'yagogu',
    gloss: 'Selected seed tuber reserved for planting',
    situation:
      'Sorted after harvest and kept safe until sopu planting; never treated as ordinary meal food while earmarked for regeneration.',
    contrastNote:
      'Physically a small yam tuber, socially future continuity of the garden.',
    illustration: 'yagogu',
  },
  {
    id: 'yam-taytu',
    entityId: 'taytu',
    term: 'taytu',
    gloss: 'Staple small yam (Dioscorea esculenta) in cultivation',
    situation:
      'Twines upwards on kavatam poles inside the baleko plot; the central crop around which Kiriwinian time-reckoning and prestige revolve.',
    contrastNote:
      'Distinguished sharply from kuvi (large ceremonial yams) and uri (taro) in soil needs, labour, and exchange destiny.',
    illustration: 'taytu',
  },
  {
    id: 'yam-urigubu',
    entityId: 'urigubu',
    term: 'urigubu',
    gloss: 'Prime harvest presentation to a sister’s household',
    situation:
      'Displayed in conical kalimomyo bowers, carried in peta baskets, and stacked in the recipient’s bwayma yam storehouse.',
    contrastNote:
      'Names both the finest portion of the crop and the enduring matrilineal-affinal relationship binding brother, sister, and sister’s husband.',
    illustration: 'urigubu',
  },
  {
    id: 'yam-taytumwala',
    entityId: 'taytumwala',
    term: 'taytumwala',
    gloss: 'Cultivator’s own household yam share',
    situation:
      'Retained by the gardener’s household alongside yagogu seed yams and secondary tubers while a household’s main store arrives from the wife’s brothers.',
    contrastNote:
      'Paired with urigubu, it shows why “my harvest” and “my household’s food” are distinct categories in Kilivila.',
    illustration: 'peta',
  },
];

export interface MagicConstellationNode {
  id: string;
  entityId: string;
  title: string;
  kilivila: string;
  caption: string;
  shortLabel?: string;
  roleTag: string;
  x: number;
  y: number;
  accent: string;
  illustration: IllustrationKey;
  synthesis: string;
  analyticalLens: string;
}

export const MAGIC_CONSTELLATION_NODES = [
  {
    id: 'mc-megwa',
    entityId: 'megwa',
    title: 'System of Agricultural Magic',
    kilivila: 'megwa',
    roleTag: 'Centrepiece Institution',
    caption: 'Garden magic',
    x: 50,
    y: 44,
    accent: '#E8C879',
    illustration: 'towosi',
    synthesis:
      'In Malinowski’s account, garden magic is not an occasional emergency appeal; it is a public, institutionalised sequence accompanying every turning point of cultivation from yowota inaugurative rites to vilamalia storehouse magic.',
    analyticalLens:
      'Malinowski emphasises how megwa sets collective tempo and confidence, while never substituting for empirical agronomic labour.',
  },
  {
    id: 'mc-towosi',
    entityId: 'towosi',
    title: 'Hereditary Garden Magician',
    kilivila: 'towosi',
    roleTag: 'Ritual & Organisational Authority',
    caption: 'Garden magician',
    x: 18.5,
    y: 35,
    accent: '#E8C879',
    illustration: 'towosi',
    synthesis:
      'The towosi convenes the kayaku garden council alongside the village leader, inspects soil and plot readiness, and performs the inherited rites of the locality in strict coordination with practical work.',
    analyticalLens:
      'Shows that magical speech requires legitimate social office: words carry force only when spoken by the authorised specialist.',
  },
  {
    id: 'mc-dala',
    entityId: 'dala',
    title: 'Matrilineal Sub-clan Charter',
    kilivila: 'dala',
    roleTag: 'Kinship & Mythic Provenance',
    caption: 'Sub-clan',
    x: 34,
    y: 15,
    accent: '#DD826D',
    illustration: 'dala',
    synthesis:
      'Specific garden magic systems are hereditary possessions of a local dala sub-clan, linked in Trobriand tradition to ancestors who emerged from local limestone openings bringing crops, land title, and rites together.',
    analyticalLens:
      'Explains why ritual formulae are hereditary cultural property rather than generic public folklore.',
  },
  {
    id: 'mc-biga',
    entityId: 'biga-megwa',
    title: 'Magical Register & Poetics',
    kilivila: 'biga megwa',
    roleTag: 'Volume II Linguistic Analysis',
    caption: 'Ritual speech',
    x: 66,
    y: 72,
    accent: '#BCC8EB',
    illustration: 'kamkokola',
    synthesis:
      'Malinowski analyses biga megwa through twin poles: a “coefficient of weirdness” (archaic compounds, rhythmic cadence, sacred names setting ritual speech apart) and a “coefficient of intelligibility” (concrete metaphors of rooting, anchoring, and lush foliage understood by listeners).',
    analyticalLens:
      'Discussed analytically here without reproducing restricted spell texts.',
  },
  {
    id: 'mc-labour',
    entityId: 'tokwaybagula',
    title: 'Skilled Practical Agriculture',
    kilivila: 'tokwaybagula',
    roleTag: 'Empirical Knowledge & Skill',
    caption: 'Skilled cultivation',
    x: 18.5,
    y: 53,
    accent: '#B6CB87',
    illustration: 'dayma',
    synthesis:
      'Trobriand gardeners distinguish sharply between technical soil knowledge — choosing fertile pockets, clearing, burning, staking kavatam, weeding — and megwa rites that address uncertainties beyond human control such as drought, blight, or bush pigs.',
    analyticalLens:
      'Refutes colonial caricatures of “primitive mysticism”: no amount of magic excuses poor fencing or negligent weeding.',
  },
  {
    id: 'mc-anchors',
    entityId: 'kamkokola',
    title: 'Material Anchors & Substances',
    kilivila: 'kamkokola & vilamalia',
    roleTag: 'Objects, Herbs & Architecture',
    caption: '& vilamalia',
    shortLabel: 'kamkokola',
    x: 34,
    y: 72,
    accent: '#54B9B2',
    illustration: 'kamkokola',
    synthesis:
      'Ritual words act upon concrete material media: botanical leaves, mineral pigments, axe blades, upright kamkokola corner structures in the plot, and foundation stones of bwayma yam houses during vilamalia.',
    analyticalLens:
      'Connects spoken imagery of firmness, anchoring, and heaviness directly to garden architecture.',
  },
  {
    id: 'mc-context',
    entityId: 'context-of-situation',
    title: 'Context of Situation',
    kilivila: 'Vol. II, Part IV',
    roleTag: 'Pragmatic Theory of Language',
    caption: 'Context of situation',
    x: 81.5,
    y: 53,
    accent: '#6FD0C9',
    illustration: 'kayaku',
    synthesis:
      'Reflecting on why word-for-word glosses of Kilivila garden speech fail, Malinowski formulated his influential argument that utterances are modes of social action intelligible only within their full cultural, material, and institutional situation.',
    analyticalLens:
      'Became foundational for J. R. Firth, systemic functional linguistics, and linguistic anthropology.',
  },
  {
    id: 'mc-tambiah',
    entityId: 'tambiah-performative',
    title: 'Performative Speech Acts',
    kilivila: 'Stanley Tambiah',
    roleTag: 'Later Linguistic Critique',
    caption: 'Speech acts',
    x: 81.5,
    y: 35,
    accent: '#F3A18D',
    illustration: 'kayaku',
    synthesis:
      'Stanley Tambiah reinterpreted Trobriand ritual language not as emotional catharsis or pseudo-science, but as persuasive metaphorical transfer and performative action uniting poetic form with social authority.',
    analyticalLens:
      'Reframes Malinowski’s Volume II material through speech-act theory and formal poetics.',
  },
  {
    id: 'mc-weiner',
    entityId: 'doba-womens-wealth',
    title: 'Women’s Wealth & Cosmic Renewal',
    kilivila: 'doba · Annette Weiner',
    roleTag: 'Feminist Reinterpretation',
    caption: 'Annette Weiner',
    shortLabel: 'doba',
    x: 66,
    y: 15,
    accent: '#DD826D',
    illustration: 'urigubu',
    synthesis:
      'Annette Weiner demonstrated that Malinowski’s focus on male garden magic and urigubu yams missed half the system: women’s banana-leaf bundles (doba) and skirts in sagali distributions regenerate matrilineal dala identity across generations.',
    analyticalLens:
      'Reveals the gendered limits of viewing Trobriand exchange and ritual solely through men’s yam houses.',
  },
] as const satisfies readonly MagicConstellationNode[];

type TopicId = typeof MAGIC_CONSTELLATION_NODES[number]['id'];

// Each undirected link appears once. The control points share the buttons'
// percentage coordinates, so the curves follow the stars on a taller sky too.
export const MAGIC_CONSTELLATION_LINKS: [TopicId, TopicId, string][] = [
  ['mc-megwa', 'mc-dala', 'Q41 34'],
  ['mc-megwa', 'mc-weiner', 'Q59 34'],
  ['mc-megwa', 'mc-towosi', 'Q37 36'],
  ['mc-megwa', 'mc-tambiah', 'Q63 36'],
  ['mc-megwa', 'mc-labour', 'Q37 51'],
  ['mc-megwa', 'mc-context', 'Q63 51'],
  ['mc-megwa', 'mc-anchors', 'Q41 54'],
  ['mc-megwa', 'mc-biga', 'Q59 54'],
  ['mc-dala', 'mc-weiner', 'Q50 9'],
  ['mc-towosi', 'mc-dala', 'C35 34 36 28'],
  ['mc-weiner', 'mc-tambiah', 'C64 28 65 34'],
  ['mc-towosi', 'mc-labour', 'Q15 43'],
  ['mc-tambiah', 'mc-context', 'Q85 43'],
  ['mc-labour', 'mc-anchors', 'C36 53 37 60'],
  ['mc-context', 'mc-biga', 'C64 53 63 60'],
  ['mc-towosi', 'mc-anchors', 'C-3 42 -7 78'],
  ['mc-tambiah', 'mc-biga', 'C103 42 107 78'],
];

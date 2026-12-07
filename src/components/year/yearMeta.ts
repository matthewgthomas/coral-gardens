import type {
  EvidenceCategory,
  GardenVisualState,
  IllustrationKey,
  RhythmId,
} from '../../types/atlas';

export interface RhythmMeta {
  id: RhythmId;
  label: string;
  shortLabel: string;
  question: string;
  stroke: string;
  fillSoft: string;
  inkOnLight: string;
  badgeOnDark: string;
  ringOuter: number;
  ringInner: number;
}

export const RHYTHM_ORDER: RhythmId[] = [
  'ecological',
  'labour',
  'ritual',
  'social',
  'exchange',
];

export const RHYTHM_META: Record<RhythmId, RhythmMeta> = {
  ecological: {
    id: 'ecological',
    label: 'Ecological processes',
    shortLabel: 'Ecology',
    question: 'Winds, rainfall, reef spawning, soil moisture, and vine biology',
    stroke: '#54B9B2',
    fillSoft: 'rgba(84, 185, 178, 0.16)',
    inkOnLight: '#175450',
    badgeOnDark: '#86DFD9',
    ringOuter: 218,
    ringInner: 205,
  },
  labour: {
    id: 'labour',
    label: 'Agricultural labour',
    shortLabel: 'Labour',
    question: 'Clearing scrub, burning, planting, staking poles, weeding, and harvesting',
    stroke: '#B6CB87',
    fillSoft: 'rgba(182, 203, 135, 0.2)',
    inkOnLight: '#2E4C2B',
    badgeOnDark: '#C9DC9E',
    ringOuter: 199,
    ringInner: 186,
  },
  ritual: {
    id: 'ritual',
    label: 'Ritual practices',
    shortLabel: 'Ritual',
    question: 'Documented towosi rites inaugurating and pacing collective stages of work',
    stroke: '#E8C879',
    fillSoft: 'rgba(232, 200, 121, 0.22)',
    inkOnLight: '#5C430E',
    badgeOnDark: '#F0D796',
    ringOuter: 180,
    ringInner: 167,
  },
  social: {
    id: 'social',
    label: 'Social organisation',
    shortLabel: 'Social',
    question: 'Council deliberation, communal work teams, public scrutiny, and festivities',
    stroke: '#DD826D',
    fillSoft: 'rgba(221, 130, 109, 0.18)',
    inkOnLight: '#6E2D1E',
    badgeOnDark: '#F0A796',
    ringOuter: 161,
    ringInner: 148,
  },
  exchange: {
    id: 'exchange',
    label: 'Exchange & distribution',
    shortLabel: 'Exchange',
    question: 'Harvest display heaps, urigubu obligations, bwayma storage, and sagali gifts',
    stroke: '#F1E9D6',
    fillSoft: 'rgba(241, 233, 214, 0.2)',
    inkOnLight: '#4A352C',
    badgeOnDark: '#F7F1E3',
    ringOuter: 142,
    ringInner: 129,
  },
};

export interface VisualStateMeta {
  label: string;
  accent: string;
  wedgeFill: string;
  wedgeActiveFill: string;
  fallbackIllustration: IllustrationKey;
  botanicalNote: string;
}

export const VISUAL_STATE_META: Record<GardenVisualState, VisualStateMeta> = {
  clearing: {
    label: 'Council & Land Preparation',
    accent: '#C99A7E',
    wedgeFill: '#243C3D',
    wedgeActiveFill: '#3B483F',
    fallbackIllustration: 'kayaku',
    botanicalNote: 'Fallow odila bush cut, dried, and cleared down to coral-limestone pockets',
  },
  planting: {
    label: 'Consecration & Planting',
    accent: '#B6CB87',
    wedgeFill: '#1E3D3A',
    wedgeActiveFill: '#2D5244',
    fallbackIllustration: 'yagogu',
    botanicalNote: 'Seed tubers (yagogu) set into loosened humus with the dayma digging stick',
  },
  growing: {
    label: 'Vine Ascent & Tending',
    accent: '#78AE73',
    wedgeFill: '#1B3F38',
    wedgeActiveFill: '#285947',
    fallbackIllustration: 'kavatam',
    botanicalNote: 'Taytu vines twine counter-clockwise up tall kavatam stakes above weeded plots',
  },
  harvest: {
    label: 'Digging & Harvest Display',
    accent: '#DD826D',
    wedgeFill: '#2A3A3A',
    wedgeActiveFill: '#49453E',
    fallbackIllustration: 'kalimomyo',
    botanicalNote: 'Mature tubers lifted, cleaned, and stacked in conical kalimomyo bowers',
  },
  storage_festive: {
    label: ' Presentation, Storage & Renewal',
    accent: '#E8C879',
    wedgeFill: '#253642',
    wedgeActiveFill: '#3D484A',
    fallbackIllustration: 'bwayma',
    botanicalNote: 'Urigubu yams carried to village bwayma storehouses ahead of Milamala Moon',
  },
};

export const EVIDENCE_LABELS: Record<EvidenceCategory, string> = {
  documented_account: 'Documented account',
  reported_knowledge: 'Reported knowledge',
  malinowski_interpretation: "Malinowski's interpretation",
  later_scholarship: 'Later scholarship',
  illustrative_reconstruction: 'Illustrative reconstruction',
  uncertainty: 'Interpretive uncertainty',
};

const ROMAN = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
];

export function toRoman(num: number): string {
  if (num >= 1 && num <= ROMAN.length) {
    return ROMAN[num - 1];
  }
  return String(num);
}

/**
 * Estimates relative prominence (0.45..1.0) of a temporal rhythm during a phase
 * from the length and specificity of its documented description so concentric
 * rhythm rings show organic cadence across the agricultural cycle.
 */
export function estimateRhythmCadence(description: string | undefined): number {
  if (!description) return 0.45;
  const trimmed = description.trim();
  if (!trimmed) return 0.45;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('minimal') ||
    lower.startsWith('quiet') ||
    lower.startsWith('dormant') ||
    lower.includes('little direct')
  ) {
    return 0.48;
  }
  if (
    lower.includes('peak') ||
    lower.includes('culminat') ||
    lower.includes('major') ||
    lower.includes('central') ||
    lower.includes('inaugurat') ||
    lower.includes('ceremonial') ||
    lower.includes('communal') ||
    trimmed.length > 135
  ) {
    return 0.96;
  }
  if (trimmed.length > 85) {
    return 0.78;
  }
  return 0.64;
}

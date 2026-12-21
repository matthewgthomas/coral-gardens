import type { EvidenceCategory, GardenVisualState, RhythmId } from '../../types/atlas';

interface RhythmMeta {
  label: string;
  shortLabel: string;
  ink: string;
  radius: number;
}

export const RHYTHM_ORDER: RhythmId[] = ['ecological', 'labour', 'ritual', 'social', 'exchange'];

export const RHYTHM_META: Record<RhythmId, RhythmMeta> = {
  ecological: { label: 'Ecological processes', shortLabel: 'Ecology', ink: '#315C70', radius: 219 },
  labour: { label: 'Agricultural labour', shortLabel: 'Labour', ink: '#527B50', radius: 199 },
  ritual: { label: 'Ritual practices', shortLabel: 'Ritual', ink: '#886315', radius: 179 },
  social: { label: 'Social organisation', shortLabel: 'Social', ink: '#9C4F3E', radius: 159 },
  exchange: { label: 'Exchange and distribution', shortLabel: 'Exchange', ink: '#795648', radius: 139 },
};

interface VisualStateMeta {
  panel: number;
  plate: string;
  label: string;
  accent: string;
  botanicalNote: string;
}

export const VISUAL_STATE_META: Record<GardenVisualState, VisualStateMeta> = {
  clearing: {
    panel: 0, plate: 'garden-plot',
    label: 'Council and land preparation',
    accent: '#795648',
    botanicalNote: 'Gardeners cut and dry fallow odila bush, exposing pockets of coral limestone',
  },
  planting: {
    panel: 1, plate: 'seed-yam',
    label: 'Consecration and planting',
    accent: '#687849',
    botanicalNote: 'Gardeners use a dayma digging stick to set seed tubers (yagogu) in loosened humus',
  },
  growing: {
    panel: 2, plate: 'cultivation',
    label: 'Vine growth and tending',
    accent: '#405D42',
    botanicalNote: 'Taytu vines twine counter-clockwise up tall kavatam stakes above weeded plots',
  },
  harvest: {
    panel: 3, plate: 'harvest',
    label: 'Digging and harvest display',
    accent: '#8C493C',
    botanicalNote: 'Gardeners lift and clean mature tubers, then stack them in conical kalimomyo bowers',
  },
  storage_festive: {
    panel: 4, plate: 'yam-house',
    label: 'Presentation, storage and renewal',
    accent: '#315C70',
    botanicalNote: 'Urigubu yams go to village bwayma storehouses ahead of the Milamala moon',
  },
};

export const EVIDENCE_LABELS: Record<EvidenceCategory, string> = {
  documented_account: 'Documented account',
  reported_knowledge: 'Reported knowledge',
  malinowski_interpretation: 'Malinowski’s interpretation',
  later_scholarship: 'Later scholarship',
  illustrative_reconstruction: 'Illustrative reconstruction',
  uncertainty: 'Interpretive uncertainty',
};

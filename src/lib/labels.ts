import type {
  EntityType,
  EvidenceCategory,
  LayerId,
  PerspectiveId,
  RelationshipType,
} from '../types/atlas';

export const SITE_SUBTITLE = 'An interactive exploration of gardening in the Trobriand Islands';

export interface PerspectiveMeta {
  id: PerspectiveId;
  shortLabel: string;
  title: string;
  question: string;
  theme: 'lagoon' | 'limestone' | 'indigo';
}

export const PERSPECTIVES: PerspectiveMeta[] = [
  {
    id: 'garden',
    shortLabel: 'Garden',
    title: 'The Living Garden',
    question: 'How is a garden connected to the rest of society?',
    theme: 'lagoon',
  },
  {
    id: 'year',
    shortLabel: 'Year',
    title: 'The Turning Year',
    question: 'How do practices and relationships unfold through time?',
    theme: 'lagoon',
  },
  {
    id: 'journey',
    shortLabel: 'Journey',
    title: 'The Journey of a Yam',
    question: 'What happens as an object moves through society?',
    theme: 'limestone',
  },
  {
    id: 'relations',
    shortLabel: 'Relations',
    title: 'The Web of Relations',
    question: 'How are people, places and obligations interconnected?',
    theme: 'lagoon',
  },
  {
    id: 'words',
    shortLabel: 'Words',
    title: 'Words and Worlds',
    question: 'How do language, ritual and action relate?',
    theme: 'lagoon',
  },
  {
    id: 'notebook',
    shortLabel: 'Notebook',
    title: 'The Field Notebook',
    question: 'How do we know what we think we know?',
    theme: 'limestone',
  },
];

export const PERSPECTIVE_BY_ID: Record<PerspectiveId, PerspectiveMeta> = {
  garden: PERSPECTIVES[0],
  year: PERSPECTIVES[1],
  journey: PERSPECTIVES[2],
  relations: PERSPECTIVES[3],
  words: PERSPECTIVES[4],
  notebook: PERSPECTIVES[5],
};

export const EVIDENCE_META: Record<
  EvidenceCategory,
  { label: string; shortLabel: string; explanation: string }
> = {
  documented_account: {
    label: 'Documented account',
    shortLabel: 'Documented account',
    explanation:
      'Material directly recorded through observation, measurement, or concrete description in the historical ethnographic sources.',
  },
  reported_knowledge: {
    label: 'Reported knowledge',
    shortLabel: 'Reported knowledge',
    explanation:
      'Accounts, classifications, or explanations attributed in the source text to Trobriand interlocutors or particular communities.',
  },
  malinowski_interpretation: {
    label: "Malinowski's interpretation",
    shortLabel: "Malinowski's interpretation",
    explanation:
      "Bronisław Malinowski's functionalist, pragmatic, or sociological claims explaining how practices and words operate—treated critically rather than as infallible fact.",
  },
  later_scholarship: {
    label: 'Later scholarship',
    shortLabel: 'Later scholarship',
    explanation:
      'Subsequent anthropological and linguistic research (including Annette Weiner, Edmund Leach, Stanley Tambiah, and Gunter Senft) that revises, expands, or critiques the 1935 account.',
  },
  illustrative_reconstruction: {
    label: 'Illustrative reconstruction',
    shortLabel: 'Illustrative reconstruction',
    explanation:
      'A schematic illustration or narrative created for Coral Gardens and informed by documented layouts and plates.',
  },
  uncertainty: {
    label: 'Uncertainty',
    shortLabel: 'Uncertainty',
    explanation:
      'Unresolved questions, regional differences across districts, or points where historical evidence is incomplete or contested.',
  },
};

export const ENTITY_TYPE_LABELS: Record<EntityType, string> = {
  person_role: 'Social Role',
  kinship: 'Kinship',
  social_group: 'Social Group',
  place: 'Place & Space',
  object_plant: 'Plant & Object',
  practice: 'Gardening Practice',
  ritual: 'Ritual & Magic',
  linguistic_concept: 'Language & Concept',
  obligation: 'Right & Obligation',
  period: 'Historical Context',
  interpretation: 'Scholarly Interpretation',
};

export const RELATIONSHIP_TYPE_LABELS: Record<RelationshipType, string> = {
  cultivates: 'cultivates',
  gives_to: 'gives to',
  receives_from: 'receives from',
  has_access_to: 'has access to',
  is_associated_with: 'is associated with',
  precedes: 'precedes',
  takes_place_at: 'takes place at',
  is_described_by: 'is described by',
  is_interpreted_as: 'is interpreted as',
  is_disputed_by: 'is disputed by',
};

export const LAYER_META: Record<LayerId, { label: string; reveals: string }> = {
  land: {
    label: 'Land',
    reveals: 'Plots, boundaries, tenure and access',
  },
  growth: {
    label: 'Growth',
    reveals: 'Crops, soil, cultivation and techniques',
  },
  people: {
    label: 'People',
    reveals: 'Social roles, work and relationships',
  },
  exchange: {
    label: 'Exchange',
    reveals: 'Produce, gifts, obligations and prestige',
  },
  words: {
    label: 'Words',
    reveals: 'Terminology, linguistic distinctions and speech',
  },
  magic: {
    label: 'Magic',
    reveals: 'Documented ritual relationships and practices',
  },
};

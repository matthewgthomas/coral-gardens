export type PerspectiveId =
  | 'garden'
  | 'year'
  | 'journey'
  | 'relations'
  | 'words'
  | 'notebook';

export type LayerId =
  | 'land'
  | 'growth'
  | 'people'
  | 'exchange'
  | 'words'
  | 'magic';

export type EntityType =
  | 'person_role'
  | 'kinship'
  | 'social_group'
  | 'place'
  | 'object_plant'
  | 'practice'
  | 'ritual'
  | 'linguistic_concept'
  | 'obligation'
  | 'period'
  | 'interpretation';

export type RelationshipType =
  | 'cultivates'
  | 'gives_to'
  | 'receives_from'
  | 'has_access_to'
  | 'is_associated_with'
  | 'precedes'
  | 'takes_place_at'
  | 'is_described_by'
  | 'is_interpreted_as'
  | 'is_disputed_by';

export type EvidenceCategory =
  | 'documented_account'
  | 'reported_knowledge'
  | 'malinowski_interpretation'
  | 'later_scholarship'
  | 'illustrative_reconstruction'
  | 'uncertainty';

export type IllustrationKey =
  | 'taytu'
  | 'kuvi'
  | 'uri'
  | 'yagogu'
  | 'bwayma'
  | 'kalimomyo'
  | 'kamkokola'
  | 'kavatam'
  | 'dayma'
  | 'kema'
  | 'kali'
  | 'rayboag'
  | 'kaboma'
  | 'baleko'
  | 'towosi'
  | 'urigubu'
  | 'kayaku'
  | 'vilamalia'
  | 'milamala'
  | 'dala'
  | 'peta'
  | 'baku';

export type RhythmId =
  | 'ecological'
  | 'labour'
  | 'ritual'
  | 'social'
  | 'exchange';

export type GardenZone =
  | 'reef_coast'
  | 'rayboag_odila'
  | 'buyagu_garden'
  | 'village_baku';

export type GardenVisualState =
  | 'clearing'
  | 'planting'
  | 'growing'
  | 'harvest'
  | 'storage_festive';

export type LexiconDomain =
  | 'land_space'
  | 'crops_growth'
  | 'labour_tools'
  | 'exchange_kinship'
  | 'magic_speech';

export type NotebookEssayCategory =
  | 'historical_context'
  | 'methodology'
  | 'interpretation_layers'
  | 'later_scholarship'
  | 'cultural_responsibility'
  | 'corrections_process';

export interface SourcePassage {
  id: string;
  sourceTitle: string;
  edition: string;
  author: string;
  year: number;
  volume: 1 | 2 | null;
  part?: string;
  chapter: string;
  pages: string;
  scanUrl?: string;
  excerpt: string;
  contextSummary: string;
  indigenousTerms: string[];
  evidenceCategory: EvidenceCategory;
  ocrVerified: boolean;
  permissionsNote: string;
  editorialNotes: string;
}

export interface AtlasEntity {
  id: string;
  type: EntityType;
  name: string;
  kilivila?: string;
  altSpellings?: string[];
  summary: string;
  extended: string;
  significance: string;
  layers: LayerId[];
  spatialContext?: string;
  temporalPhaseIds?: string[];
  illustration: IllustrationKey;
  passageIds: string[];
  evidenceCategory: EvidenceCategory;
  uncertainties?: string;
  culturalSensitivityNote?: string;
  reviewStatus: 'verified';
}

export interface AtlasRelationship {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  label: string;
  explanation: string;
  layers: LayerId[];
  passageIds: string[];
  scope: string;
  evidenceCategory: EvidenceCategory;
  uncertaintyNote?: string;
  reviewStatus: 'verified';
}

export interface GardenHotspot {
  id: string;
  entityId: string;
  label: string;
  kilivila?: string;
  x: number;
  y: number;
  zone: GardenZone;
  layers: LayerId[];
  isReconstruction: boolean;
  caption: string;
}

export interface CalendarPhase {
  id: string;
  order: number;
  name: string;
  kilivila: string;
  seasonLabel: string;
  summary: string;
  gardenVisualState: GardenVisualState;
  rhythms: Record<RhythmId, string>;
  regionalVariation: string;
  entityIds: string[];
  passageIds: string[];
}

export interface JourneyBranch {
  id: string;
  title: string;
  kilivila?: string;
  summary: string;
  socialMeaning: string;
  entityIds: string[];
  passageIds: string[];
}

export interface JourneyStage {
  id: string;
  step: number;
  question: string;
  slug: string;
  title: string;
  kilivila: string;
  subtitle: string;
  narrative: string[];
  questionsRevealed: { question: string; answer: string }[];
  illustration: IllustrationKey;
  primaryEntityId: string;
  connectedEntityIds: string[];
  calendarPhaseId: string;
  passageIds: string[];
  branches?: JourneyBranch[];
  inspectionPrompts: { label: string; detail: string; entityId: string; passageId: string }[];
}

export interface LexiconEntry {
  id: string;
  term: string;
  altSpellings: string[];
  gloss: string;
  untranslatabilityNote: string;
  domain: LexiconDomain;
  contextOfUse: string;
  malinowskiInterpretation: string;
  laterCommentary: string;
  entityId: string;
  passageIds: string[];
  illustration: IllustrationKey;
}

export interface NotebookEssay {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: NotebookEssayCategory;
  paragraphs: string[];
  passageIds: string[];
}

export interface BibliographyItem {
  id: string;
  authors: string;
  year: number;
  title: string;
  shortTitle?: string;
  annotation: string;
  passageIds: string[];
  publication: string;
  url?: string;
  roleInAtlas: string;
}

export interface AtlasDataset {
  entities: AtlasEntity[];
  relationships: AtlasRelationship[];
  passages: SourcePassage[];
  hotspots: GardenHotspot[];
  calendar: CalendarPhase[];
  journey: JourneyStage[];
  lexicon: LexiconEntry[];
  essays: NotebookEssay[];
  bibliography: BibliographyItem[];
}

export interface AtlasNavigationOptions {
  relatedId?: string;
  entityId?: string | null;
  seasonId?: string;
  journeySlug?: string;
  branchId?: string;
  mode?: string;
  wordQuery?: string;
  passageId?: string;
  section?: 'readings' | 'sources';
}

export interface AtlasViewProps {
  relatedId?: string;
  dataset: AtlasDataset;
  selectedEntityId: string | null;
  activeLayers: LayerId[];
  activeSeasonId: string;
  activeJourneySlug?: string;
  activeBranchId?: string;
  activeViewMode?: string;
  wordQuery?: string;
  notebookSection?: 'readings' | 'sources';
  firstDiscoveryActive?: boolean;
  onSelectEntity: (entityId: string | null, opts?: { openDrawer?: boolean }) => void;
  onNavigate: (
    perspective: PerspectiveId,
    opts?: AtlasNavigationOptions
  ) => void;
  onToggleLayer: (layer: LayerId) => void;
  onClearLayers: () => void;
  onViewMode: (mode: string) => void;
  onSelectBranch: (branchId: string, entityId?: string) => void;
  onSelectSeason: (seasonId: string) => void;
  onInspectPassage: (passageId: string, trigger?: HTMLElement) => void;
  onCompleteFirstDiscovery?: () => void;
}

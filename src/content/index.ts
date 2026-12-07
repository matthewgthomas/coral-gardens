import type {
  AtlasDataset,
  AtlasEntity,
  AtlasRelationship,
  BibliographyItem,
  CalendarPhase,
  GardenHotspot,
  JourneyStage,
  LexiconEntry,
  NotebookEssay,
  SourcePassage,
} from '../types/atlas';

import bibliographyJson from './bibliography.json';
import calendarJson from './calendar.json';
import entitiesJson from './entities.json';
import hotspotsJson from './hotspots.json';
import journeyJson from './journey.json';
import lexiconJson from './lexicon.json';
import essaysJson from './notebook.json';
import passagesJson from './passages.json';
import relationshipsJson from './relationships.json';

export const entities = entitiesJson as unknown as AtlasEntity[];
export const relationships = relationshipsJson as unknown as AtlasRelationship[];
export const passages = passagesJson as unknown as SourcePassage[];
export const hotspots = hotspotsJson as unknown as GardenHotspot[];
export const calendar = calendarJson as unknown as CalendarPhase[];
export const journey = journeyJson as unknown as JourneyStage[];
export const lexicon = lexiconJson as unknown as LexiconEntry[];
export const essays = essaysJson as unknown as NotebookEssay[];
export const bibliography = bibliographyJson as unknown as BibliographyItem[];

export const atlasDataset: AtlasDataset = {
  entities,
  relationships,
  passages,
  hotspots,
  calendar,
  journey,
  lexicon,
  essays,
  bibliography,
};

export default atlasDataset;

import { atlasDataset } from '../content';
import type { AtlasNavigationOptions, GardenHotspot, PerspectiveId } from '../types/atlas';

// Keep the subject intact, even where a scene or phase is only a point of reference.
export function perspectiveFocus(view: PerspectiveId, id: string | null): AtlasNavigationOptions {
  const { entities, journey, calendar } = atlasDataset;
  const entity = entities.find(item => item.id === id);
  if (!entity) return view === 'garden' ? { mode: 'map' } : {};
  const entityId = entity.id;
  if (view === 'journey') {
    const stage = journey.find(s => s.primaryEntityId === id)
      ?? journey.find(s => s.inspectionPrompts.some(p => p.entityId === id))
      ?? journey.find(s => s.connectedEntityIds.includes(entityId))
      ?? journey.find(s => s.passageIds.some(p => entity.passageIds.includes(p)));
    return { entityId, journeySlug: stage?.slug };
  }
  if (view === 'year') {
    const phase = journey.find(s => s.primaryEntityId === id)?.calendarPhaseId
      ?? calendar.find(p => p.entityIds.includes(entityId))?.id ?? entity.temporalPhaseIds?.[0];
    return { entityId, seasonId: phase };
  }
  if (view === 'garden') return { entityId, mode: 'map' };
  if (view === 'notebook') return { entityId, section: 'sources' };
  return { entityId };
}

const landscapeAnchors: Partial<Record<string, string>> = {
  urigubu: 'bwayma', 'sister-household': 'bwayma', peta: 'kalimomyo', taytumwala: 'taytu',
  yagogu: 'taytu', sopu: 'taytu', pwakova: 'kavatam', kousisuwa: 'kalimomyo',
  milamala: 'baku', vilamalia: 'bwayma', sagali: 'baku', buyagu: 'baleko',
  dala: 'baleko', tolipwaypwaya: 'baleko', 'doba-womens-wealth': 'baku',
  megwa: 'towosi', 'biga-megwa': 'towosi', kayaku: 'baku', omarakana: 'baku',
  guyau: 'bwayma', liku: 'bwayma',
};

export function gardenLandmarkId(hotspots: readonly GardenHotspot[], entityId: string | null): string | null {
  if (!entityId) return null;
  if (hotspots.some(spot => spot.entityId === entityId)) return entityId;
  const anchorId = landscapeAnchors[entityId];
  return anchorId && hotspots.some(spot => spot.entityId === anchorId) ? anchorId : null;
}

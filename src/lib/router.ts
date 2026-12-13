import type { LayerId, PerspectiveId } from '../types/atlas';

const VALID_PERSPECTIVES = new Set<PerspectiveId>([
  'garden',
  'year',
  'journey',
  'relations',
  'words',
  'notebook',
]);

const VALID_LAYERS = new Set<LayerId>([
  'land',
  'growth',
  'people',
  'exchange',
  'words',
  'magic',
]);

export interface AtlasRouteState {
  isArrival: boolean;
  perspective: PerspectiveId;
  entityId: string | null;
  drawerOpen: boolean;
  seasonId: string | null;
  journeySlug: string | undefined;
  passageId: string | null;
  layers: LayerId[] | null;
  isCanonicalEntityRoute: boolean;
  branchId?: string;
  relatedId?: string;
  mode?: string;
  wordQuery?: string;
  section?: 'readings' | 'sources';
  trail?: string[];
}

export function getNormalizedBase(rawBase?: string): string {
  const envBase = (
    import.meta as unknown as { env?: { BASE_URL?: string } }
  ).env?.BASE_URL;
  const b = rawBase ?? envBase ?? '/';
  if (!b || b === '/') return '/';
  const withLeading = b.startsWith('/') ? b : `/${b}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function stripBasePath(pathname: string, rawBase?: string): string {
  const base = getNormalizedBase(rawBase);
  let clean = pathname || '/';

  if (base !== '/') {
    const baseNoTrailing = base.slice(0, -1);
    if (clean === baseNoTrailing) {
      clean = '/';
    } else if (clean.startsWith(base)) {
      clean = `/${clean.slice(base.length)}`;
    }
  }

  // Normalize /index.html suffixes from static servers
  if (clean.endsWith('/index.html')) {
    clean = clean.slice(0, -'/index.html'.length) || '/';
  }

  return clean;
}

export function parseLocation(
  pathname: string,
  search: string,
  rawBase?: string
): AtlasRouteState {
  const relPath = stripBasePath(pathname, rawBase);
  const segments = relPath.split('/').filter(Boolean);
  const params = new URLSearchParams(search || '');

  const [first, second] = segments;
  const canonical = first === 'entity' && Boolean(second);
  const requestedPerspective = (canonical ? params.get('from') : first) as PerspectiveId;
  const perspective = VALID_PERSPECTIVES.has(requestedPerspective) ? requestedPerspective : 'garden';
  let segmentId: string | undefined;
  try {
    segmentId = second && decodeURIComponent(second);
  } catch {
    segmentId = undefined;
  }
  const entityId = canonical ? segmentId || null : params.get('entity')?.trim() || null;
  const layers = [...new Set((params.get('layers') ?? '').split(',').map(layer => layer.trim() as LayerId))]
    .filter(layer => VALID_LAYERS.has(layer));
  const section = params.get('section');
  return {
    isArrival: !first && !entityId,
    perspective,
    entityId,
    drawerOpen: Boolean(entityId && (!first || canonical || params.get('folio') !== '0')),
    seasonId: params.get('season')?.trim() || null,
    journeySlug: first === 'journey' && segmentId ? segmentId : undefined,
    passageId: params.get('passage')?.trim() || null,
    layers: layers.length ? layers : null,
    isCanonicalEntityRoute: canonical,
    relatedId: perspective === 'relations' ? params.get('related') || undefined : undefined,
    branchId: params.get('branch') || undefined,
    mode: params.get('view') || undefined,
    wordQuery: params.get('word') || undefined,
    section: section === 'readings' || section === 'sources' ? section : undefined,
    trail: params.getAll('stop').slice(0, 6),
  };
}

export interface BuildUrlInput {
  isArrival?: boolean;
  perspective: PerspectiveId;
  entityId?: string | null;
  drawerOpen?: boolean;
  seasonId?: string | null;
  defaultSeasonId?: string;
  journeySlug?: string;
  passageId?: string | null;
  useCanonicalEntityPath?: boolean;
  layers?: LayerId[] | null;
  branchId?: string;
  relatedId?: string;
  mode?: string;
  wordQuery?: string;
  section?: 'readings' | 'sources';
  trail?: string[];
}

export function buildAtlasUrl(input: BuildUrlInput, rawBase?: string): string {
  const base = getNormalizedBase(rawBase);

  let subPath = input.isArrival ? '' : `${input.perspective}/`;

  if (input.useCanonicalEntityPath && input.entityId) {
    subPath = `entity/${encodeURIComponent(input.entityId)}/`;
  } else if (input.perspective === 'journey' && input.journeySlug) {
    subPath = `journey/${encodeURIComponent(input.journeySlug)}/`;
  }

  const params = new URLSearchParams();
  if (input.entityId && !input.useCanonicalEntityPath) {
    params.set('entity', input.entityId);
    if (input.drawerOpen === false) {
      params.set('folio', '0');
    }
  }
  if (
    input.seasonId &&
    (!input.defaultSeasonId || input.seasonId !== input.defaultSeasonId)
  ) {
    params.set('season', input.seasonId);
  }
  if (input.passageId) {
    params.set('passage', input.passageId);
  }

  if (input.layers?.length) params.set('layers', input.layers.join(','));
  if (input.relatedId && input.perspective === 'relations') params.set('related',input.relatedId);
  if (input.branchId) params.set('branch', input.branchId);
  if (input.mode) params.set('view', input.mode);
  if (input.wordQuery) params.set('word', input.wordQuery);
  if (input.section) params.set('section', input.section);
  for (const stop of input.trail ?? []) params.append('stop', stop);
  const qs = params.toString();
  return `${base}${subPath}${qs ? `?${qs}` : ''}`;
}

export function buildEntityCanonicalUrl(entityId: string, rawBase?: string): string {
  const base = getNormalizedBase(rawBase);
  return `${base}entity/${encodeURIComponent(entityId)}/`;
}

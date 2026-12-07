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
  const segments = relPath.split('/').filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(search || '');

  const queryEntity = params.get('entity')?.trim() || null;
  const querySeason = params.get('season')?.trim() || null;
  const queryPassage = params.get('passage')?.trim() || null;
  const rawLayers = params.get('layers');
  const parsedLayers = rawLayers
    ? rawLayers
        .split(',')
        .map((s) => s.trim() as LayerId)
        .filter((l) => VALID_LAYERS.has(l))
    : null;

  // Root arrival route: `/` or `/coral-gardens/`
  if (segments.length === 0) {
    if (queryEntity) {
      return {
        isArrival: false,
        perspective: 'garden',
        entityId: queryEntity,
        drawerOpen: true,
        seasonId: querySeason,
        journeySlug: undefined,
        passageId: queryPassage,
        layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
        isCanonicalEntityRoute: false,
      };
    }
    return {
      isArrival: true,
      perspective: 'garden',
      entityId: null,
      drawerOpen: false,
      seasonId: querySeason,
      journeySlug: undefined,
      passageId: queryPassage,
      layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
      isCanonicalEntityRoute: false,
    };
  }

  // Canonical entity route: `/entity/<id>/`
  if (segments[0] === 'entity' && segments[1]) {
    const targetPerspectiveRaw = params.get('from') as PerspectiveId | null;
    const perspective: PerspectiveId =
      targetPerspectiveRaw && VALID_PERSPECTIVES.has(targetPerspectiveRaw)
        ? targetPerspectiveRaw
        : 'garden';

    return {
      isArrival: false,
      perspective,
      entityId: segments[1],
      drawerOpen: true,
      seasonId: querySeason,
      journeySlug: undefined,
      passageId: queryPassage,
      layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
      isCanonicalEntityRoute: true,
    };
  }

  // Journey stage route: `/journey/<slug>/`
  if (segments[0] === 'journey') {
    const journeySlug = segments[1] || undefined;
    return {
      isArrival: false,
      perspective: 'journey',
      entityId: queryEntity,
      drawerOpen: Boolean(queryEntity && params.get('folio') !== '0'),
      seasonId: querySeason,
      journeySlug,
      passageId: queryPassage,
      layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
      isCanonicalEntityRoute: false,
    };
  }

  // Perspective route: `/garden/`, `/year/`, `/relations/`, `/words/`, `/notebook/`
  const first = segments[0] as PerspectiveId;
  if (VALID_PERSPECTIVES.has(first)) {
    return {
      isArrival: false,
      perspective: first,
      entityId: queryEntity,
      drawerOpen: Boolean(queryEntity && params.get('folio') !== '0'),
      seasonId: querySeason,
      journeySlug: undefined,
      passageId: queryPassage,
      layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
      isCanonicalEntityRoute: false,
    };
  }

  // Unknown subpath gracefully falls back to The Living Garden
  return {
    isArrival: false,
    perspective: 'garden',
    entityId: queryEntity,
    drawerOpen: Boolean(queryEntity),
    seasonId: querySeason,
    journeySlug: undefined,
    passageId: queryPassage,
    layers: parsedLayers && parsedLayers.length > 0 ? parsedLayers : null,
    isCanonicalEntityRoute: false,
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
}

export function buildAtlasUrl(input: BuildUrlInput, rawBase?: string): string {
  const base = getNormalizedBase(rawBase);

  if (input.isArrival) {
    return base;
  }

  let subPath = `${input.perspective}/`;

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

  const qs = params.toString();
  return `${base}${subPath}${qs ? `?${qs}` : ''}`;
}

export function buildEntityCanonicalUrl(entityId: string, rawBase?: string): string {
  const base = getNormalizedBase(rawBase);
  return `${base}entity/${encodeURIComponent(entityId)}/`;
}

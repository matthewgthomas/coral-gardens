import { useCallback, useEffect, useState } from 'react';
import type { PerspectiveId } from '../types/atlas';

const STORAGE_KEY = 'coral-gardens:discovery-v1';

export interface BreadcrumbStep {
  entityId: string;
  perspective: PerspectiveId;
  viaRelationLabel?: string;
}

interface StoredDiscoveryState {
  discoveredEntityIds: string[];
  breadcrumbs: BreadcrumbStep[];
  recentStops: string[];
  firstDiscoveryCompleted: boolean;
  wholeGardenOpened: boolean;
}

const DEFAULT_STORED: StoredDiscoveryState = {
  discoveredEntityIds: [],
  breadcrumbs: [],
  recentStops: [],
  firstDiscoveryCompleted: false,
  wholeGardenOpened: false,
};

function readStoredState(): StoredDiscoveryState {
  if (typeof window === 'undefined') return DEFAULT_STORED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORED;
    const parsed = JSON.parse(raw) as Partial<StoredDiscoveryState>;
    return {
      discoveredEntityIds: Array.isArray(parsed.discoveredEntityIds)
        ? parsed.discoveredEntityIds.filter((id): id is string => typeof id === 'string')
        : [],
      breadcrumbs: Array.isArray(parsed.breadcrumbs)
        ? parsed.breadcrumbs
            .filter(
              (b): b is BreadcrumbStep =>
                Boolean(b) &&
                typeof b.entityId === 'string' &&
                typeof b.perspective === 'string'
            )
            .slice(-14)
        : [],
      recentStops: Array.isArray(parsed.recentStops)
        ? parsed.recentStops.filter(stop => typeof stop === 'string').slice(-6)
        : [],
      firstDiscoveryCompleted: Boolean(parsed.firstDiscoveryCompleted),
      wholeGardenOpened: Boolean(parsed.wholeGardenOpened),
    };
  } catch {
    return DEFAULT_STORED;
  }
}

function writeStoredState(next: StoredDiscoveryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function useDiscoveryState(validEntityIds: Set<string>) {
  const [state, setState] = useState<StoredDiscoveryState>(() => {
    const initial = readStoredState();
    return {
      ...initial,
      discoveredEntityIds: initial.discoveredEntityIds.filter((id) =>
        validEntityIds.has(id)
      ),
      breadcrumbs: initial.breadcrumbs.filter((b) => validEntityIds.has(b.entityId)),
    };
  });

  useEffect(() => {
    writeStoredState(state);
  }, [state]);

  const recordDiscovery = useCallback(
    (entityId: string, perspective: PerspectiveId, viaRelationLabel?: string) => {
      if (!validEntityIds.has(entityId)) return;
      setState((prev) => {
        const nextDiscovered = prev.discoveredEntityIds.includes(entityId)
          ? prev.discoveredEntityIds
          : [...prev.discoveredEntityIds, entityId];

        const lastCrumb = prev.breadcrumbs[prev.breadcrumbs.length - 1];
        const nextBreadcrumbs =
          lastCrumb && lastCrumb.entityId === entityId
            ? prev.breadcrumbs
            : [
                ...prev.breadcrumbs.slice(-11),
                { entityId, perspective, viaRelationLabel },
              ];

        return {
          ...prev,
          discoveredEntityIds: nextDiscovered,
          breadcrumbs: nextBreadcrumbs,
        };
      });
    },
    [validEntityIds]
  );

  const recordStop = useCallback((href: string) => {
    setState(prev => prev.recentStops.at(-1) === href ? prev : {
      ...prev,
      recentStops: [...prev.recentStops.filter(stop => stop !== href), href].slice(-6),
    });
  }, []);

  const completeFirstDiscovery = useCallback(() => {
    setState((prev) =>
      prev.firstDiscoveryCompleted
        ? prev
        : { ...prev, firstDiscoveryCompleted: true }
    );
  }, []);

  const openWholeGarden = useCallback(() => {
    setState((prev) => prev.wholeGardenOpened ? prev : { ...prev, wholeGardenOpened: true });
  }, []);

  const clearBreadcrumbs = useCallback(() => {
    setState((prev) => ({
      ...prev,
      breadcrumbs: [],
    }));
  }, []);

  const resetDiscoveryMap = useCallback(() => {
    setState({
      discoveredEntityIds: [],
      breadcrumbs: [],
      recentStops: [],
      firstDiscoveryCompleted: false,
      wholeGardenOpened: false,
    });
  }, []);

  return {
    discoveredEntityIds: state.discoveredEntityIds,
    breadcrumbs: state.breadcrumbs,
    recentStops: state.recentStops,
    recordStop,
    firstDiscoveryCompleted: state.firstDiscoveryCompleted,
    wholeGardenOpened: state.wholeGardenOpened,
    recordDiscovery,
    completeFirstDiscovery,
    openWholeGarden,
    clearBreadcrumbs,
    resetDiscoveryMap,
  };
}

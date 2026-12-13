import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'coral-gardens:discovery-v1';

interface StoredDiscoveryState {
  firstDiscoveryCompleted: boolean;
  wholeGardenOpened: boolean;
}

const DEFAULT_STORED: StoredDiscoveryState = {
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

export function useDiscoveryState() {
  const [state, setState] = useState(readStoredState);

  useEffect(() => {
    writeStoredState(state);
  }, [state]);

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

  return {
    firstDiscoveryCompleted: state.firstDiscoveryCompleted,
    wholeGardenOpened: state.wholeGardenOpened,
    completeFirstDiscovery,
    openWholeGarden,
  };
}

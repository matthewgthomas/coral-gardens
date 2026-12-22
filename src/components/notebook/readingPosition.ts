import type { SyntheticEvent } from 'react';

type ReadingPosition = { open: string[]; triggerId: string; scrollY: number };

// Each history entry has its own set of open rows, even on repeat visits to the same book.
export function rememberReadingPosition(trigger: HTMLElement) {
  const guide = trigger.closest('.nb-guide');
  if (!guide) return;
  const open = [...guide.querySelectorAll('details[open]')].map(row => row.id);
  window.history.replaceState({
    ...window.history.state,
    readingPosition: { open, triggerId: trigger.id, scrollY: window.scrollY },
  }, '');
}

export function restoreReadingPosition(mode?: string) {
  const saved: ReadingPosition | undefined = window.history.state?.readingPosition;
  const trigger = saved && document.getElementById(saved.triggerId);
  const guide = trigger?.closest('.nb-guide');
  if (guide && saved && trigger) {
    for (const row of guide.querySelectorAll('details')) row.open = saved.open.includes(row.id);
    window.scrollTo({ top: saved.scrollY, behavior: 'instant' });
    const target = trigger instanceof HTMLDetailsElement ? trigger.querySelector('summary') : trigger;
    target?.focus({ preventScroll: true });
    return true;
  }

  return focusNotebookEntry(mode);
}

// Search results, cross-links and bookmarked URLs all use the original view IDs.
export function focusNotebookEntry(mode?: string) {
  const row = mode && document.getElementById(`entry-${mode}`);
  if (!(row instanceof HTMLDetailsElement)) return false;
  row.open = true;
  row.querySelector('summary')?.focus({ preventScroll: true });
  row.scrollIntoView({ block: 'start', behavior: 'instant' });
  return true;
}

// Native Back can leave the page without going through a notebook link.
export function rememberToggle(event: SyntheticEvent<HTMLDetailsElement>) {
  const row = event.currentTarget;
  if (row.querySelector('summary') === document.activeElement) rememberReadingPosition(row);
}


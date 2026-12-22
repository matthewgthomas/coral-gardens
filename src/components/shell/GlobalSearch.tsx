import { useEffect, useMemo, useRef, useState } from 'react';
import type { AtlasDataset, PerspectiveId } from '../../types/atlas';
import {
  createAtlasSearch,
  type AtlasSearchHit,
  type SearchDocKind,
} from '../../lib/search';

export interface GlobalSearchProps {
  open: boolean;
  dataset: AtlasDataset;
  onClose: () => void;
  onSelectEntity: (entityId: string, targetPerspective?: PerspectiveId) => void;
  onSelectBook: (id:string) => void;
  onSelectPassage: (passageId: string) => void;
  onSelectJourneyStage: (slug: string, entityId: string | null) => void;
}

const FILTER_OPTIONS: { id: SearchDocKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'entity', label: 'Concepts & Places' },
  { id: 'lexicon', label: 'Kilivila Lexicon' },
  { id: 'passage', label: 'Source notes' },
  { id: 'journey', label: 'Yam Journey' },
];

export function GlobalSearch({
  open,
  dataset,
  onClose,
  onSelectEntity,
  onSelectBook,
  onSelectPassage,
  onSelectJourneyStage,
}: GlobalSearchProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<SearchDocKind | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const searchEngine = useMemo(() => createAtlasSearch(dataset), [dataset]);
  const hits = useMemo(
    () => searchEngine.search(query, kindFilter),
    [searchEngine, query, kindFilter]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, kindFilter]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const activateHit = (hit: AtlasSearchHit) => {
    onClose();
    if (hit.id.startsWith('bib:')) {
      onSelectBook(hit.id.slice(4));
      return;
    }
    if (hit.kind === 'passage' && hit.passageId) {
      onSelectPassage(hit.passageId);
      return;
    }
    if (hit.kind === 'journey' && hit.journeySlug) {
      onSelectJourneyStage(hit.journeySlug, hit.entityId);
      return;
    }
    if (hit.entityId) {
      onSelectEntity(
        hit.entityId,
        hit.kind === 'lexicon' ? 'words' : undefined
      );
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog folio-surface"
      aria-labelledby="global-search-heading"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="modal-card">
        <div className="search-dialog__controls">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <label
              id="global-search-heading"
              htmlFor="atlas-global-search-input"
              className="entity-folio__type-pill"
            >
              Search Coral Gardens
            </label>
            <button type="button" className="modal-card__close" onClick={onClose}>
              Esc
            </button>
          </div>

          <div className="search-dialog__input-row">
            <input
              ref={inputRef}
              id="atlas-global-search-input"
              type="search"
              className="search-dialog__input"
              placeholder="Try taytu, urigubu, bwayma, yam house, land tenure, Weiner…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  onClose();
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    hits.length > 0 ? (prev + 1) % hits.length : 0
                  );
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    hits.length > 0 ? (prev - 1 + hits.length) % hits.length : 0
                  );
                } else if (e.key === 'Enter' && hits[activeIndex]) {
                  e.preventDefault();
                  activateHit(hits[activeIndex]);
                }
              }}
            />
          </div>

          <div
            className="search-dialog__filters"
            role="group"
            aria-label="Filter search results by type"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="search-dialog__filter-tab"
                aria-pressed={kindFilter === opt.id}
                onClick={() => setKindFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="search-dialog__results" aria-label="Search results">
          {!query.trim() && (
            <li
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--ink-on-light-muted)',
                padding: '2px 4px 4px',
              }}
            >
              Start with a word or place
            </li>
          )}

          {hits.length === 0 ? (
            <li
              style={{
                padding: '20px 12px',
                textAlign: 'center',
                color: 'var(--ink-on-light-secondary)',
                fontSize: '0.92rem',
              }}
            >
              No matching concepts or passages for &ldquo;{query}&rdquo;. Try a Kilivila
              term like <em>taytu</em>, <em>baleko</em>, or <em>urigubu</em>, or an
              English term like <em>yam</em> or <em>magic</em>.
            </li>
          ) : (
            hits.map((hit, index) => (
              <li key={hit.id}>
                <button
                  type="button"
                  className={`search-dialog__hit${
                    index === activeIndex ? ' search-dialog__hit--active' : ''
                  }`}
                  onClick={() => activateHit(hit)}
                >
                  <div className="search-dialog__hit-top">
                    <span>
                      <span className="search-dialog__hit-title">{hit.title}</span>
                      {hit.kilivila && hit.kilivila !== hit.title && (
                        <span className="search-dialog__hit-kilivila">
                          ({hit.kilivila})
                        </span>
                      )}
                    </span>
                    <span className="search-dialog__hit-badge">{hit.badge}</span>
                  </div>
                  <p className="search-dialog__hit-summary">{hit.summary}</p>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </dialog>
  );
}

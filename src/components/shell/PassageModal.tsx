import { useEffect, useRef } from 'react';
import type { AtlasDataset, SourcePassage } from '../../types/atlas';
import { EVIDENCE_META } from '../../lib/labels';

export interface PassageModalProps {
  passage: SourcePassage | null;
  dataset: AtlasDataset;
  onClose: () => void;
  onSelectEntity: (entityId: string) => void;
  onOpenInNotebook: (passageId: string) => void;
}

export function PassageModal({
  passage,
  dataset,
  onClose,
  onSelectEntity,
  onOpenInNotebook,
}: PassageModalProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (passage && !dialog.open) {
      dialog.showModal();
    } else if (!passage && dialog.open) {
      dialog.close();
    }
  }, [passage]);

  const linkedEntities = passage
    ? dataset.entities.filter((ent) => ent.passageIds.includes(passage.id))
    : [];

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog folio-surface"
      aria-labelledby={passage ? 'passage-modal-title' : undefined}
      aria-label={passage ? undefined : 'Source passage record'}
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
      {passage && (
        <div className="modal-card">
          <header className="modal-card__header">
            <div>
              <p className="entity-folio__type-pill" style={{ margin: '0 0 4px' }}>
                Source record
              </p>
              <h2 id="passage-modal-title" className="modal-card__title">
                {passage.author} ({passage.year}) —{' '}
                {passage.volume ? `Volume ${passage.volume === 1 ? 'I' : 'II'}, ` : ''}
                {passage.chapter}
              </h2>
            </div>
            <button type="button" className="modal-card__close" onClick={onClose}>
              Close
            </button>
          </header>

          <div className="modal-card__body" style={{ display: 'grid', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                className={`evidence-badge evidence-badge--${passage.evidenceCategory}`}
              >
                {EVIDENCE_META[passage.evidenceCategory].label}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--ink-on-light-secondary)',
                }}
              >
                {passage.sourceTitle} ({passage.edition}) · {passage.part ? `${passage.part} · ` : ''}
                {passage.pages}
              </span>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: passage.ocrVerified
                    ? 'rgba(43, 81, 42, 0.12)'
                    : 'rgba(104, 75, 16, 0.14)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'var(--ink-on-light)',
                }}
              >
                {passage.ocrVerified ? '✓ Text & spelling verified' : 'Verification pending'}
              </span>
            </div>

            <section>
              <h3 className="entity-folio__section-heading">Contextual Summary</h3>
              <p className="entity-folio__summary">{passage.contextSummary}</p>
            </section>

            <div
              aria-label="Atlas paraphrase"
              style={{
                margin: 0,
                padding: '14px 18px',
                borderLeft: '3px solid var(--color-deep-lagoon)',
                background: 'var(--limestone-light)',
                borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                fontFamily: 'var(--font-reading)',
                fontSize: '0.96rem',
                lineHeight: 1.68,
                color: 'var(--ink-on-light)',
              }}
            >
              <strong>Atlas paraphrase</strong>
              <p style={{ margin: '4px 0 0' }}>{passage.excerpt}</p>
            </div>

            {passage.indigenousTerms.length > 0 && (
              <section>
                <h3 className="entity-folio__section-heading">
                  Documented Kilivila Terms in Passage
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {passage.indigenousTerms.map((term) => (
                    <span
                      key={term}
                      className="kilivila-term"
                      style={{
                        padding: '3px 10px',
                        borderRadius: '999px',
                        background: 'var(--limestone-light)',
                        border: '1px solid var(--limestone-border-strong)',
                        fontSize: '0.9rem',
                      }}
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="entity-folio__callout">
              <h3 className="entity-folio__section-heading">
                Editorial &amp; Critical Notes
              </h3>
              <p className="entity-folio__prose">{passage.editorialNotes}</p>
              <p
                style={{
                  margin: '8px 0 0',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.76rem',
                  color: 'var(--ink-on-light-muted)',
                }}
              >
                <strong>Permissions &amp; provenance:</strong> {passage.permissionsNote}
              </p>
            </section>

            {linkedEntities.length > 0 && (
              <section>
                <h3 className="entity-folio__section-heading">
                  Entities Grounded in This Passage
                </h3>
                <div className="entity-folio__perspectives-grid">
                  {linkedEntities.map((ent) => (
                    <button
                      key={ent.id}
                      type="button"
                      className="entity-folio__jump-btn"
                      onClick={() => {
                        onClose();
                        onSelectEntity(ent.id);
                      }}
                    >
                      {ent.kilivila ? `${ent.kilivila} · ${ent.name}` : ent.name}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingTop: '6px',
              }}
            >
              <button
                type="button"
                className="entity-folio__jump-btn"
                onClick={() => {
                  const pid = passage.id;
                  onClose();
                  onOpenInNotebook(pid);
                }}
              >
                Inspect in The Field Notebook →
              </button>

              {passage.scanUrl && (
                <a
                  href={passage.scanUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="entity-folio__jump-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Archival Digital Edition ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

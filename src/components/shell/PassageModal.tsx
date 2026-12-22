import { useEffect, useRef } from 'react';
import type { AtlasDataset, SourcePassage } from '../../types/atlas';
import { SourceReading } from '../notebook/SourceReading';

export interface PassageModalProps {
  passage: SourcePassage | null;
  dataset: AtlasDataset;
  onClose: () => void;
  onSelectEntity: (entityId: string) => void;
  onOpenInNotebook: (passageId: string) => void;
  onOpenPublication?: (id: string) => void;
  openLabel?: string;
  returnFocus?: HTMLElement;
}

export function PassageModal({
  passage,
  dataset,
  onClose,
  onSelectEntity,
  onOpenInNotebook,
  onOpenPublication,
  openLabel = 'Open in Field Notebook',
  returnFocus,
}: PassageModalProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  function dismiss() {
    dialogRef.current?.close();
    returnFocus?.focus({ preventScroll: true });
    onClose();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (passage && !dialog.open) {
      dialog.showModal();
      if (returnFocus) dialog.querySelector<HTMLButtonElement>('.modal-card__close')?.focus();
    } else if (!passage && dialog.open) {
      dialog.close();
    }
  }, [passage, returnFocus]);

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog folio-surface"
      aria-labelledby={passage ? 'passage-modal-title' : undefined}
      aria-label={passage ? undefined : 'Source passage record'}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          dismiss();
        }
      }}
    >
      {passage && (
        <div className="modal-card">
          <header className="modal-card__header">
            <button className="source-link" onClick={() => onOpenInNotebook(passage.id)}>{openLabel}</button>
            <button type="button" className="modal-card__close" onClick={dismiss}>Close</button>
          </header>
          <div className="modal-card__body">
            <SourceReading modal passage={passage} dataset={dataset} onTerm={onSelectEntity}
              onOpenPublication={onOpenPublication} />
          </div>
        </div>
      )}
    </dialog>
  );
}

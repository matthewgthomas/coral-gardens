import { useEffect, useRef } from 'react';
import type { AtlasDataset, SourcePassage } from '../../types/atlas';
import { SourceReading } from '../notebook/SourceReading';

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
            <button className="source-link" onClick={() => onOpenInNotebook(passage.id)}>Open in Field Notebook</button>
            <button type="button" className="modal-card__close" onClick={onClose}>Close</button>
          </header>
          <div className="modal-card__body">
            <SourceReading modal passage={passage} dataset={dataset} onTerm={onSelectEntity} />
          </div>
        </div>
      )}
    </dialog>
  );
}

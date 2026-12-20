import { useEffect, useRef } from 'react';
export interface AboutWorldDialogProps {
  open: boolean;
  onClose: () => void;
  onOpenNotebook: () => void;
}

export function AboutWorldDialog({
  open,
  onClose,
  onOpenNotebook,
}: AboutWorldDialogProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog folio-surface"
      aria-labelledby="about-world-title"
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
        <header className="modal-card__header">
          <h2 id="about-world-title" className="modal-card__title">About this atlas</h2>
          <button type="button" className="modal-card__close" onClick={onClose}>Close</button>
        </header>
        <div className="modal-card__body source-reading">
          <p>What does a yam tell us about the people who grew it? This atlas follows an account of gardening in the Trobriand Islands, in present-day Papua New Guinea.</p>
          <p>Bronisław Malinowski worked in the islands between 1915 and 1918, when Australia administered the Territory of Papua. His 1935 books record what he saw, what people told him and what he thought it meant. Later writers, including Annette Weiner, asked different questions.</p>
          <p>Trobriand communities continue to shape their own languages and practices. This historical reading has no community endorsement. The plates and scenes are interpretations, some made with AI. The atlas omits the texts of ritual formulae since they are hereditary cultural knowledge entrusted to authorised garden magicians.</p>
          <p>This atlas was built by <a href="https://matthewgthomas.co.uk" target="_blank" rel="noopener noreferrer">Matthew Gwynfryn Thomas</a>. The source code is <a href="https://github.com/matthewgthomas/coral-gardens" target="_blank" rel="noopener noreferrer">available on GitHub</a>.</p>
          <button className="source-link" onClick={() => { onClose(); onOpenNotebook(); }}>How to read the evidence</button>
        </div>
      </div>
    </dialog>
  );
}

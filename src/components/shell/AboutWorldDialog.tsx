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
          <h2 id="about-world-title" className="modal-card__title">About this project</h2>
          <button type="button" className="modal-card__close" onClick={onClose}>Close</button>
        </header>
        <div className="modal-card__body source-reading">
          <p>What does a yam tell us about the people who grew it? Explore a garden in the Trobriand Islands, in present-day Papua New Guinea.</p>
          <p>Bronisław Malinowski worked on the islands between 1915 and 1918, when Australia administered the Territory of Papua. His 1935 books record what he saw, what people told him and what he thought it meant. Later writers, including Annette Weiner, asked different questions, some of which you can also explore here.</p>
          <p>Trobriand communities continue to shape their own languages and practices. This historical reading has no community endorsement.</p>
          <p>We leave out the texts of ritual formulae since they are hereditary cultural knowledge entrusted to authorised garden magicians.</p>
          <p>The illustrations are interpretations, made with AI but based on images in Malinowski's books. The cover image of this website shows an imagined view of a village storehouse, a garden and the lagoon. The form and skin of the tuber follow the species description from the <a href="https://www.jircas.go.jp/en/database/thaivege/046">Japan International Research Center for Agricultural Sciences</a>.</p>
          <p><a href="https://matthewgthomas.co.uk" target="_blank" rel="noopener noreferrer">Matthew Gwynfryn Thomas</a> built Coral Gardens. The source code is <a href="https://github.com/matthewgthomas/coral-gardens" target="_blank" rel="noopener noreferrer">available on GitHub</a>.</p>
          <button className="source-link" onClick={() => { onClose(); onOpenNotebook(); }}>How to read the evidence</button>
        </div>
      </div>
    </dialog>
  );
}

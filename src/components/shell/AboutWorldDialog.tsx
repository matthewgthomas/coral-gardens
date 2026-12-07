import { useEffect, useRef } from 'react';
import type { EvidenceCategory } from '../../types/atlas';
import { EVIDENCE_META } from '../../lib/labels';

export interface AboutWorldDialogProps {
  open: boolean;
  onClose: () => void;
  onOpenNotebook: () => void;
}

const EVIDENCE_ORDER: EvidenceCategory[] = [
  'documented_account',
  'reported_knowledge',
  'malinowski_interpretation',
  'later_scholarship',
  'illustrative_reconstruction',
  'uncertainty',
];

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
          <div>
            <p className="entity-folio__type-pill" style={{ margin: '0 0 4px' }}>
              Historical, Editorial &amp; Cultural Framing
            </p>
            <h2 id="about-world-title" className="modal-card__title">
              About This World
            </h2>
          </div>
          <button type="button" className="modal-card__close" onClick={onClose}>
            Close
          </button>
        </header>

        <div className="modal-card__body" style={{ display: 'grid', gap: '16px' }}>
          <section>
            <h3 className="entity-folio__section-heading">
              1. Historical Scope &amp; Living Culture
            </h3>
            <p className="entity-folio__prose">
              This interactive atlas reinterprets Bronisław Malinowski&rsquo;s two-volume
              1935 monograph,{' '}
              <em>
                Coral Gardens and Their Magic: A Study of the Methods of Tilling the Soil
                and of Agricultural Rites in the Trobriand Islands
              </em>
              , based on fieldwork conducted primarily on Kiriwina between 1915 and 1918.
              It documents a specific historical account from the early twentieth
              century—not a portrait of contemporary Trobriand society in Milne Bay
              Province, Papua New Guinea.
            </p>
          </section>

          <section>
            <h3 className="entity-folio__section-heading">
              2. Colonial Context &amp; Critical Scholarship
            </h3>
            <p className="entity-folio__prose">
              Malinowski worked under the Australian colonial administration of the
              Territory of Papua, where missionary presence, pearl trading, colonial
              taxation, and administrative regulations were already reshaping island life.
              Later scholars—notably Annette Weiner on women&rsquo;s <em>doba</em> wealth
              and matrilineal reproduction, Edmund Leach on territory and kinship, Stanley
              Tambiah on performative ritual speech, and Gunter Senft on Kilivila
              linguistics—have significantly revised and expanded Malinowski&rsquo;s
              interpretations.
            </p>
          </section>

          <section>
            <h3 className="entity-folio__section-heading">
              3. Six Layers of Interpretation
            </h3>
            <p className="entity-folio__prose" style={{ marginBottom: '10px' }}>
              Every entity, relationship, and passage in the atlas is tagged so visitors
              can distinguish observation from interpretation and reconstruction:
            </p>
            <div style={{ display: 'grid', gap: '8px' }}>
              {EVIDENCE_ORDER.map((cat) => (
                <div key={cat} className="entity-folio__evidence-box">
                  <span className={`evidence-badge evidence-badge--${cat}`}>
                    {EVIDENCE_META[cat].label}
                  </span>
                  <p className="entity-folio__evidence-desc">
                    {EVIDENCE_META[cat].explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="entity-folio__callout entity-folio__callout--sensitivity">
            <h3 className="entity-folio__section-heading" style={{ color: '#242C4B' }}>
              4. Cultural Responsibility &amp; Restricted Material
            </h3>
            <p className="entity-folio__prose">
              Public availability of a 1935 print source does not automatically confer
              cultural permission to turn lineage-owned magical formulae (<em>megwa</em>)
              into performative entertainment. This atlas examines the social,
              institutional, and linguistic context of garden ritual seriously, without
              reproducing restricted performance texts, fabricating Indigenous decorative
              motifs, or gamifying cultural practices.
            </p>
          </section>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              paddingTop: '6px',
            }}
          >
            <button
              type="button"
              className="entity-folio__jump-btn"
              onClick={() => {
                onClose();
                onOpenNotebook();
              }}
            >
              Read full essays &amp; bibliography in The Field Notebook →
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

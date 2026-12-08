import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  AtlasDataset,
  AtlasEntity,
  AtlasNavigationOptions,
  EvidenceCategory,
  PerspectiveId,
} from '../../types/atlas';
import {
  ENTITY_TYPE_LABELS,
  EVIDENCE_META,
  LAYER_META,
  RELATIONSHIP_TYPE_LABELS,
} from '../../lib/labels';
import { BotanicalArt } from '../illustrations/BotanicalArt';

export interface EntitySheetProps {
  entity: AtlasEntity | null;
  open: boolean;
  dataset: AtlasDataset;
  activePerspective: PerspectiveId;
  onClose: () => void;
  onFollowEntity: (entityId: string, viaRelationLabel?: string) => void;
  onNavigate: (
    perspective: PerspectiveId,
    opts?: AtlasNavigationOptions
  ) => void;
  onInspectPassage: (passageId: string) => void;
}

const ALL_EVIDENCE_CATEGORIES: EvidenceCategory[] = [
  'documented_account',
  'reported_knowledge',
  'malinowski_interpretation',
  'later_scholarship',
  'illustrative_reconstruction',
  'uncertainty',
];

export function EntitySheet({
  entity,
  open,
  dataset,
  activePerspective,
  onClose,
  onFollowEntity,
  onNavigate,
  onInspectPassage,
}: EntitySheetProps): JSX.Element | null {
  const [linkStatus, setLinkStatus] = useState<'copied' | 'manual' | null>(null);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 960px)').matches);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 960px)');
    const sync = () => setMobile(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !mobile || !dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('.entity-folio__close')?.focus();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger !== document.body) {
        requestAnimationFrame(() => {
          if (trigger.isConnected && !document.querySelector('dialog[open]')) trigger.focus();
        });
      }
    };
  }, [open, mobile]);
  const [showAllEvidenceKey, setShowAllEvidenceKey] = useState(false);

  useEffect(() => {
    setLinkStatus(null);
  }, [entity?.id, activePerspective, open]);

  useEffect(() => {
    if (!open || !entity || mobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const openDialog = document.querySelector('dialog[open]');
        if (!openDialog) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, entity, onClose, mobile]);

  if (!open || !entity) return null;

  const entityMap = new Map(dataset.entities.map((item) => [item.id, item]));
  const passageMap = new Map(dataset.passages.map((p) => [p.id, p]));

  const relatedEdges = dataset.relationships.filter(
    (rel) => rel.source === entity.id || rel.target === entity.id
  );

  const entityPassages = entity.passageIds
    .map((pid) => passageMap.get(pid))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const evidenceInfo = EVIDENCE_META[entity.evidenceCategory];

  const lexiconEntry = dataset.lexicon.find(entry => entry.entityId === entity.id);
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkStatus('copied');
    } catch {
      setLinkStatus('manual');
    }
  };

  const folio = (
      <aside
        className="entity-folio folio-surface"
        aria-label={`Ethnographic folio: ${entity.name}`}
      >
        <div className="entity-folio__header">
          <span className="entity-folio__type-pill">
            {ENTITY_TYPE_LABELS[entity.type]}
          </span>
          <div className="entity-folio__header-actions">
            <button
              type="button"
              className="entity-folio__icon-btn"
              onClick={handleCopyLink}
              aria-label={`Copy shareable link for ${entity.name}`}
            >
              <span>{linkStatus === 'copied' ? 'Copied' : 'Share link'}</span>
            </button>
            <button
              type="button"
              className="entity-folio__icon-btn entity-folio__close"
              onClick={onClose}
              aria-label="Close entity folio"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {linkStatus === 'manual' && (
          <label className="entity-folio__share-field">Copy this link
            <input readOnly value={window.location.href} onFocus={event => event.currentTarget.select()} />
          </label>
        )}
        <div className="entity-folio__body">
          {/* Kilivila & English Title Block */}
          <div className="entity-folio__title-block">
            {entity.kilivila ? (
              <>
                <span className="entity-folio__kilivila">{entity.kilivila}</span>
                <h2 className="entity-folio__name">{entity.name}</h2>
              </>
            ) : (
              <h2 className="entity-folio__name entity-folio__name--primary">
                {entity.name}
              </h2>
            )}
            {entity.altSpellings && entity.altSpellings.length > 0 && (
              <p className="entity-folio__alt-spellings">
                Documented / contemporary spellings:{' '}
                <em>{entity.altSpellings.join(', ')}</em>
              </p>
            )}
          </div>

          {/* Botanical & Ethnographic Plate */}
          <figure className="entity-folio__plate" style={{ margin: 0 }}>
            <BotanicalArt name={entity.illustration} size={136} />
            <figcaption className="entity-folio__plate-caption">
              Illustrative Reconstruction · Botanical &amp; ethnographic folio plate (
              <em>{entity.illustration}</em>)
            </figcaption>
          </figure>

          {/* Evidence Classification & Six Interpretation Layers Key */}
          <div className="entity-folio__evidence-box">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <span
                className={`evidence-badge evidence-badge--${entity.evidenceCategory}`}
              >
                {evidenceInfo.label}
              </span>
              <button
                type="button"
                onClick={() => setShowAllEvidenceKey((prev) => !prev)}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(36, 44, 75, 0.25)',
                  borderRadius: '999px',
                  minHeight: '28px',
                  padding: '4px 10px',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--accent-indigo-ink)',
                }}
                aria-expanded={showAllEvidenceKey}
              >
                {showAllEvidenceKey ? 'Hide 6 layers key' : 'About interpretation layers'}
              </button>
            </div>
            <p className="entity-folio__evidence-desc">{evidenceInfo.explanation}</p>

            {showAllEvidenceKey && (
              <div
                style={{
                  marginTop: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--limestone-border)',
                  display: 'grid',
                  gap: '6px',
                }}
              >
                {ALL_EVIDENCE_CATEGORIES.map((cat) => (
                  <div key={cat} style={{ fontSize: '0.75rem', lineHeight: 1.4 }}>
                    <strong>{EVIDENCE_META[cat].label}:</strong>{' '}
                    <span style={{ color: 'var(--ink-on-light-secondary)' }}>
                      {EVIDENCE_META[cat].explanation}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Core Summary & Extended Ethnographic Explanation */}
          <p className="entity-folio__summary">{entity.summary}</p>
          <p className="entity-folio__prose">{entity.extended}</p>

          <section>
            <h3 className="entity-folio__section-heading">Ethnographic Significance</h3>
            <p className="entity-folio__prose">{entity.significance}</p>
          </section>

          {entity.spatialContext && (
            <section>
              <h3 className="entity-folio__section-heading">Spatial &amp; Social Setting</h3>
              <p className="entity-folio__prose">{entity.spatialContext}</p>
            </section>
          )}

          {/* Layers of Meaning tags */}
          {entity.layers.length > 0 && (
            <section>
              <h3 className="entity-folio__section-heading">Layers of Meaning</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {entity.layers.map((layer) => (
                  <span
                    key={layer}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '999px',
                      background: 'rgba(16, 46, 50, 0.08)',
                      border: '1px solid rgba(16, 46, 50, 0.2)',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      color: 'var(--ink-on-light)',
                    }}
                    title={LAYER_META[layer].reveals}
                  >
                    {LAYER_META[layer].label}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Uncertainties & Cultural Responsibility Notes */}
          {entity.uncertainties && (
            <div className="entity-folio__callout">
              <h3 className="entity-folio__section-heading">
                Interpretive Uncertainties &amp; Critiques
              </h3>
              <p style={{ margin: 0 }}>{entity.uncertainties}</p>
            </div>
          )}

          {entity.culturalSensitivityNote && (
            <div className="entity-folio__callout entity-folio__callout--sensitivity">
              <h3
                className="entity-folio__section-heading"
                style={{ color: 'var(--accent-indigo-ink)' }}
              >
                Cultural Responsibility Note
              </h3>
              <p style={{ margin: 0 }}>{entity.culturalSensitivityNote}</p>
            </div>
          )}

          {/* Perspective Jump Actions retaining selectedEntityId (SPEC 14) */}
          <section>
            <h3 className="entity-folio__section-heading">
              Explore Across Perspectives
            </h3>
            <div className="entity-folio__perspectives-grid">
              {activePerspective !== 'garden' && (
                <button
                  type="button"
                  className="entity-folio__jump-btn"
                  onClick={() => onNavigate('garden', { entityId: entity.id })}
                >
                  View in Garden
                </button>
              )}
              {entity.temporalPhaseIds &&
                entity.temporalPhaseIds.length > 0 &&
                activePerspective !== 'year' && (
                  <button
                    type="button"
                    className="entity-folio__jump-btn"
                    onClick={() =>
                      onNavigate('year', {
                        entityId: entity.id,
                        seasonId: entity.temporalPhaseIds?.[0],
                      })
                    }
                  >
                    Turning Year
                  </button>
                )}
              {activePerspective !== 'relations' && (
                <button
                  type="button"
                  className="entity-folio__jump-btn"
                  onClick={() => onNavigate('relations', { entityId: entity.id })}
                >
                  Trace in Web
                </button>
              )}
              {activePerspective !== 'words' && (
                <button
                  type="button"
                  className="entity-folio__jump-btn"
                  onClick={() => onNavigate('words', lexiconEntry
                    ? { entityId: lexiconEntry.entityId }
                    : { wordQuery: entity.kilivila ?? entity.name })}
                >
                  {lexiconEntry ? 'Read the lexicon entry' : 'Search the lexicon'}
                </button>
              )}
              {activePerspective !== 'notebook' && (
                <button
                  type="button"
                  className="entity-folio__jump-btn"
                  onClick={() => onNavigate('notebook', { entityId: entity.id })}
                >
                  Notebook
                </button>
              )}
            </div>
          </section>

          {/* Connected Relationship Threads */}
          {relatedEdges.length > 0 && (
            <section>
              <h3 className="entity-folio__section-heading">
                Connected Threads ({relatedEdges.length})
              </h3>
              <ul className="entity-folio__rel-list">
                {relatedEdges.map((rel) => {
                  const isOutgoing = rel.source === entity.id;
                  const otherId = isOutgoing ? rel.target : rel.source;
                  const other = entityMap.get(otherId);
                  if (!other) return null;

                  const verbText = isOutgoing
                    ? rel.label || RELATIONSHIP_TYPE_LABELS[rel.type]
                    : `← ${rel.label || RELATIONSHIP_TYPE_LABELS[rel.type]} (from ${other.kilivila || other.name})`;

                  return (
                    <li key={rel.id}>
                      <button
                        type="button"
                        className="entity-folio__rel-card"
                        onClick={() =>
                          onFollowEntity(
                            other.id,
                            rel.label || RELATIONSHIP_TYPE_LABELS[rel.type]
                          )
                        }
                      >
                        <span className="entity-folio__rel-verb">{verbText}</span>
                        <span className="entity-folio__rel-target">
                          {other.kilivila ? (
                            <>
                              <em>{other.kilivila}</em> · {other.name}
                            </>
                          ) : (
                            other.name
                          )}
                        </span>
                        <span className="entity-folio__rel-desc">
                          {rel.explanation}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Supporting Source Passages */}
          {entityPassages.length > 0 && (
            <section>
              <h3 className="entity-folio__section-heading">
                Documented Source Passages ({entityPassages.length})
              </h3>
              <div className="entity-folio__passage-list">
                {entityPassages.map((p) => {
                  const vol = p.volume ? `Vol. ${p.volume === 1 ? 'I' : 'II'}, ` : '';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="entity-folio__passage-btn"
                      onClick={() => onInspectPassage(p.id)}
                    >
                      <span className="entity-folio__passage-cite">
                        {p.author} ({p.year}) · {vol}
                        {p.chapter}, pp. {p.pages}
                      </span>
                      <span className="entity-folio__passage-excerpt">
                        {p.contextSummary}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </aside>
  );

  return mobile ? (
    <dialog ref={dialogRef} className="entity-folio-dialog" aria-label={`Ethnographic folio: ${entity.name}`}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      {folio}
    </dialog>
  ) : folio;
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  AtlasDataset,
  AtlasEntity,
  AtlasNavigationOptions,
  PerspectiveId,
} from '../../types/atlas';
import { ENTITY_TYPE_LABELS } from '../../lib/labels';
import { gardenLandmarkId } from '../../lib/focus';
import { subjectArt } from '../illustrations/plates';
import { SourceLinks } from '../notebook/SourceReading';

const useDialogLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface EntitySheetProps {
  entity: AtlasEntity | null;
  open: boolean;
  dataset: AtlasDataset;
  activePerspective: PerspectiveId;
  onClose: () => void;
  onFollowEntity: (entityId: string) => void;
  onNavigate: (
    perspective: PerspectiveId,
    opts?: AtlasNavigationOptions
  ) => void;
  onInspectPassage: (passageId: string) => void;
}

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
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 960px)').matches);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 960px)');
    const sync = () => setMobile(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useDialogLayout(() => {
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

  const relatedEdges = dataset.relationships.filter(
    (rel) => rel.source === entity.id || rel.target === entity.id
  );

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
        <div className="entity-folio__body folio-reading" key={entity.id}>
          <h2>{entity.kilivila ?? entity.name}</h2>
          {entity.kilivila && <i>{entity.name}</i>}
          <p>{entity.summary}</p>
          {entity.culturalSensitivityNote && <p className="reading-margin">{entity.culturalSensitivityNote}</p>}
          <div className="atlas-study__actions">
            {lexiconEntry && activePerspective !== 'words' && <button className="source-link" onClick={() => onNavigate('words',{entityId:entity.id})}>Read the word</button>}
            {activePerspective !== 'relations' && <button className="source-link" onClick={() => onNavigate('relations',{entityId:entity.id})}>Trace connections</button>}
            {activePerspective !== 'garden' && gardenLandmarkId(dataset.hotspots, entity.id) && (
              <button className="source-link" onClick={() => onNavigate('garden', { mode: 'map', entityId: entity.id })}>Find in the garden</button>
            )}
          </div>
          {subjectArt[entity.id] && <img className="folio-plate" src={subjectArt[entity.id]} alt="" />}
          <details><summary>In context</summary>
            {entity.altSpellings?.length ? <p>Also recorded as {entity.altSpellings.join(', ')}.</p> : null}
            <p>{entity.extended}</p><p>{entity.significance}</p>
            {entity.spatialContext && <p>{entity.spatialContext}</p>}
          </details>
          {entity.uncertainties && <details><summary>What remains uncertain?</summary><p>{entity.uncertainties}</p></details>}
          {relatedEdges.length > 0 && <details><summary>Related people, places and words</summary>
            <ul>{relatedEdges.map(edge => {
              const peer = entityMap.get(edge.source === entity.id ? edge.target : edge.source);
              return peer && <li key={edge.id}><button className="source-link" onClick={() => onFollowEntity(peer.id)}>{peer.kilivila ?? peer.name}</button> · {edge.label}</li>;
            })}</ul>
          </details>}
          <h3>Sources</h3>
          <SourceLinks ids={entity.passageIds} onRead={onInspectPassage}/>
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

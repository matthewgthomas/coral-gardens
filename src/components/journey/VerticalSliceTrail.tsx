import { useMemo, useState, type JSX } from 'react';
import type {
  AtlasDataset,
  AtlasRelationship,
  PerspectiveId,
} from '../../types/atlas';

export interface VerticalSliceTrailProps {
  dataset: AtlasDataset;
  activeStageStep: number;
  onSelectEntity: (entityId: string | null, opts?: { openDrawer?: boolean }) => void;
  onNavigate: (
    perspective: PerspectiveId,
    opts?: { entityId?: string | null; seasonId?: string; journeySlug?: string }
  ) => void;
  onInspectPassage: (passageId: string) => void;
}

interface SliceStopSpec {
  index: number;
  label: string;
  kilivilaHint: string;
  candidateEntityIds: string[];
  targetPerspective: PerspectiveId;
  perspectiveActionLabel: string;
  relatedJourneyStep?: number;
  fallbackSummary: string;
  isSourcePassageStop?: boolean;
}

const SLICE_STOPS: SliceStopSpec[] = [
  {
    index: 0,
    label: 'Yam',
    kilivilaHint: 'taytu',
    candidateEntityIds: ['taytu', 'yagogu'],
    targetPerspective: 'garden',
    perspectiveActionLabel: 'Locate taytu in Living Garden',
    relatedJourneyStep: 1,
    fallbackSummary:
      'Small staple yam (Dioscorea esculenta) — simultaneously daily nourishment, seed stock, and future social gift.',
  },
  {
    index: 1,
    label: 'Garden plot',
    kilivilaHint: 'baleko',
    candidateEntityIds: ['baleko', 'buyagu'],
    targetPerspective: 'garden',
    perspectiveActionLabel: 'Inspect baleko plot in Garden',
    relatedJourneyStep: 2,
    fallbackSummary:
      'Subdivided unit of garden land allocated at the kayaku council through matrilineal dala land tenure.',
  },
  {
    index: 2,
    label: 'Cultivation',
    kilivilaHint: 'sopu · kavatam',
    candidateEntityIds: ['sopu', 'kavatam', 'pwakova', 'dayma'],
    targetPerspective: 'words',
    perspectiveActionLabel: 'Explore cultivation terms in Words & Worlds',
    relatedJourneyStep: 3,
    fallbackSummary:
      'Skilled planting with the dayma digging stick, tall kavatam vine stakes, weeding, and inaugurating towosi rites.',
  },
  {
    index: 3,
    label: 'Agricultural calendar',
    kilivilaHint: 'kousisuwa',
    candidateEntityIds: ['kousisuwa', 'kayaku', 'milamala'],
    targetPerspective: 'year',
    perspectiveActionLabel: 'Open harvest phase in The Turning Year',
    relatedJourneyStep: 4,
    fallbackSummary:
      'Temporal coordination of digging, cleaning, and displaying mature tubers in conical kalimomyo bowers.',
  },
  {
    index: 4,
    label: 'Social obligation',
    kilivilaHint: 'urigubu',
    candidateEntityIds: ['urigubu', 'dala'],
    targetPerspective: 'relations',
    perspectiveActionLabel: 'Trace urigubu in Web of Relations',
    relatedJourneyStep: 5,
    fallbackSummary:
      'Principle requiring a gardener to present the finest share of his taytu harvest to his matrilineal sister’s household.',
  },
  {
    index: 5,
    label: 'Recipient',
    kilivilaHint: "sister's household",
    candidateEntityIds: ['sister-household', 'guyau', 'dala'],
    targetPerspective: 'relations',
    perspectiveActionLabel: 'View kinship link in Web of Relations',
    relatedJourneyStep: 5,
    fallbackSummary:
      'Affinal household of the sister’s husband (or a guyau chief through tributary marriage alliances) receiving the harvest.',
  },
  {
    index: 6,
    label: 'Yam house',
    kilivilaHint: 'bwayma',
    candidateEntityIds: ['bwayma', 'liku', 'vilamalia'],
    targetPerspective: 'garden',
    perspectiveActionLabel: 'See village bwayma in Living Garden',
    relatedJourneyStep: 6,
    fallbackSummary:
      'Raised horizontal-log storehouse around the central baku where displayed tubers embody household and chiefly prestige.',
  },
  {
    index: 7,
    label: 'Source passage',
    kilivilaHint: 'Malinowski 1935',
    candidateEntityIds: ['bwayma', 'urigubu', 'taytu'],
    targetPerspective: 'notebook',
    perspectiveActionLabel: 'Open Source Index in Field Notebook',
    relatedJourneyStep: 7,
    fallbackSummary:
      'Verified archival passage in Coral Gardens and Their Magic anchoring the entire chain in inspectable primary evidence.',
    isSourcePassageStop: true,
  },
];

function stageStepToDefaultStopIndex(step: number): number {
  if (step <= 1) return 0;
  if (step === 2) return 1;
  if (step === 3) return 2;
  if (step === 4) return 3;
  if (step === 5) return 4;
  if (step === 6) return 6;
  return 7;
}

export function VerticalSliceTrail({
  dataset,
  activeStageStep,
  onSelectEntity,
  onNavigate,
  onInspectPassage,
}: VerticalSliceTrailProps): JSX.Element {
  const [manualStopIndex, setManualStopIndex] = useState<number | null>(null);

  const activeStopIndex =
    manualStopIndex ?? stageStepToDefaultStopIndex(activeStageStep);
  const activeStop = SLICE_STOPS[activeStopIndex] ?? SLICE_STOPS[0];

  const resolvedStops = useMemo(() => {
    const entityById = new Map(dataset.entities.map((e) => [e.id, e]));
    return SLICE_STOPS.map((stop) => {
      const matchedEntity =
        stop.candidateEntityIds
          .map((id) => entityById.get(id))
          .find(Boolean) ?? null;
      return {
        ...stop,
        entity: matchedEntity,
      };
    });
  }, [dataset.entities]);

  const currentResolved = resolvedStops[activeStopIndex] ?? resolvedStops[0];
  const nextResolved =
    activeStopIndex < resolvedStops.length - 1
      ? resolvedStops[activeStopIndex + 1]
      : null;

  const connectingEdge = useMemo<AtlasRelationship | null>(() => {
    if (!currentResolved.entity || !nextResolved?.entity) return null;
    const a = currentResolved.entity.id;
    const b = nextResolved.entity.id;
    return (
      dataset.relationships.find(
        (rel) =>
          (rel.source === a && rel.target === b) ||
          (rel.source === b && rel.target === a)
      ) ?? null
    );
  }, [currentResolved, nextResolved, dataset.relationships]);

  const featuredPassage = useMemo(() => {
    const entityPassageIds = currentResolved.entity?.passageIds ?? [];
    for (const pid of entityPassageIds) {
      const found = dataset.passages.find((p) => p.id === pid);
      if (found) return found;
    }
    return dataset.passages[0] ?? null;
  }, [currentResolved, dataset.passages]);

  const harvestPhaseId = useMemo(() => {
    const kousisuwaPhase = dataset.calendar.find(
      (p) =>
        p.id.includes('kousisuwa') ||
        p.kilivila.toLowerCase().includes('kousisuwa') ||
        p.gardenVisualState === 'harvest'
    );
    return kousisuwaPhase?.id ?? dataset.calendar[0]?.id;
  }, [dataset.calendar]);

  const handleJumpPerspective = () => {
    if (activeStop.isSourcePassageStop && featuredPassage) {
      onInspectPassage(featuredPassage.id);
      return;
    }
    if (activeStop.targetPerspective === 'year') {
      onNavigate('year', {
        seasonId: harvestPhaseId,
        entityId: currentResolved.entity?.id ?? null,
      });
      return;
    }
    onNavigate(activeStop.targetPerspective, {
      entityId: currentResolved.entity?.id ?? null,
      seasonId: activeStop.index === 3 ? harvestPhaseId : undefined,
    });
  };

  const matchingStage = useMemo(() => {
    if (!activeStop.relatedJourneyStep) return null;
    return (
      dataset.journey.find((s) => s.step === activeStop.relatedJourneyStep) ??
      null
    );
  }, [dataset.journey, activeStop.relatedJourneyStep]);

  return (
    <section
      className="yj-slice-banner"
      aria-labelledby="yj-slice-heading"
    >
      <div className="yj-slice-header">
        <div className="yj-slice-title-wrap">
          <span className="yj-slice-kicker">Complete Exploration Pathway</span>
          <h2 id="yj-slice-heading" className="yj-slice-title">
            From Soil to Evidence: Trace One Yam Across All Six Perspectives
          </h2>
        </div>

        <div className="yj-slice-step-controls">
          <button
            type="button"
            className="yj-slice-step-btn"
            disabled={activeStopIndex === 0}
            onClick={() => setManualStopIndex(Math.max(0, activeStopIndex - 1))}
          >
            &larr; Prev link
          </button>
          <span className="yj-slice-step-count">
            Stop {activeStopIndex + 1} of {SLICE_STOPS.length}
          </span>
          <button
            type="button"
            className="yj-slice-step-btn"
            disabled={activeStopIndex === SLICE_STOPS.length - 1}
            onClick={() =>
              setManualStopIndex(
                Math.min(SLICE_STOPS.length - 1, activeStopIndex + 1)
              )
            }
          >
            Next link &rarr;
          </button>
        </div>
      </div>

      {/* 8-Stop Interactive Pathway Chain */}
      <ol className="yj-slice-chain" aria-label="Vertical slice pathway stops">
        {resolvedStops.map((stop, idx) => {
          const isCurrent = idx === activeStopIndex;
          const isVisited = idx < activeStopIndex;
          return (
            <li key={stop.label} className="yj-slice-item">
              <button
                type="button"
                className={[
                  'yj-slice-node',
                  isCurrent ? 'yj-slice-node--active' : '',
                  isVisited ? 'yj-slice-node--visited' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => {
                  setManualStopIndex(idx);
                  const stage = dataset.journey.find(
                    (s) => s.step === stop.relatedJourneyStep
                  );
                  if (stage && stage.step !== activeStageStep && !stop.isSourcePassageStop) {
                    onNavigate('journey', {
                      journeySlug: stage.slug,
                      entityId: stop.entity?.id ?? stage.primaryEntityId,
                    });
                  }
                }}
              >
                <span className="yj-slice-node-num">{idx + 1}</span>
                <span className="yj-slice-node-text">
                  <span className="yj-slice-node-label">{stop.label}</span>
                  <span className="yj-slice-node-kilivila">
                    {stop.entity?.kilivila ?? stop.kilivilaHint}
                  </span>
                </span>
              </button>
              {idx < resolvedStops.length - 1 && (
                <span className="yj-slice-arrow" aria-hidden="true">
                  &rarr;
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {/* Active Stop Detail & Cross-Perspective Bridge */}
      <div className="yj-slice-detail" aria-live="polite">
        <div className="yj-slice-detail-copy">
          <div className="yj-slice-detail-head">
            <strong>
              {activeStopIndex + 1}. {currentResolved.label}
            </strong>
            {currentResolved.entity?.kilivila && (
              <span className="yj-slice-detail-term">
                ({currentResolved.entity.kilivila})
              </span>
            )}
            {nextResolved && (
              <span className="yj-slice-next-hint">
                connects next to <strong>{nextResolved.label}</strong>
                {connectingEdge ? ` — “${connectingEdge.label}”` : ''}
              </span>
            )}
          </div>
          <p className="yj-slice-detail-summary">
            {activeStop.isSourcePassageStop && featuredPassage
              ? `${featuredPassage.sourceTitle} (${featuredPassage.year}), ${
                  featuredPassage.volume
                    ? `Vol. ${featuredPassage.volume === 1 ? 'I' : 'II'}, `
                    : ''
                }${featuredPassage.chapter}, pp. ${featuredPassage.pages}: ${
                  featuredPassage.contextSummary
                }`
              : connectingEdge?.explanation ??
                currentResolved.entity?.summary ??
                currentResolved.fallbackSummary}
          </p>
        </div>

        <div className="yj-slice-detail-actions">
          <button
            type="button"
            className="yj-slice-primary-action"
            onClick={handleJumpPerspective}
          >
            {activeStop.isSourcePassageStop
              ? 'Inspect source passage'
              : activeStop.perspectiveActionLabel}{' '}
            &rarr;
          </button>

          {activeStop.isSourcePassageStop ? (
            <button
              type="button"
              className="yj-slice-secondary-action"
              onClick={() =>
                onNavigate('notebook', {
                  entityId: currentResolved.entity?.id ?? null,
                })
              }
            >
              Open Field Notebook
            </button>
          ) : (
            currentResolved.entity && (
              <button
                type="button"
                className="yj-slice-secondary-action"
                onClick={() =>
                  onSelectEntity(currentResolved.entity!.id, {
                    openDrawer: true,
                  })
                }
              >
                Open entity folio
              </button>
            )
          )}

          {matchingStage && matchingStage.step !== activeStageStep && (
            <button
              type="button"
              className="yj-slice-secondary-action"
              onClick={() =>
                onNavigate('journey', {
                  journeySlug: matchingStage.slug,
                  entityId: matchingStage.primaryEntityId,
                })
              }
            >
              Go to Stage {matchingStage.step}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

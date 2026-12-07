import type { AtlasEntity, PerspectiveId } from '../../types/atlas';
import { PERSPECTIVE_BY_ID } from '../../lib/labels';
import type { BreadcrumbStep } from '../../state/useDiscoveryState';

export interface BreadcrumbTrailProps {
  activePerspective: PerspectiveId;
  breadcrumbs: BreadcrumbStep[];
  selectedEntityId: string | null;
  entityMap: Map<string, AtlasEntity>;
  onSelectStep: (entityId: string, perspective: PerspectiveId) => void;
  onClear: () => void;
}

export function BreadcrumbTrail({
  activePerspective,
  breadcrumbs,
  selectedEntityId,
  entityMap,
  onSelectStep,
  onClear,
}: BreadcrumbTrailProps): JSX.Element {
  const meta = PERSPECTIVE_BY_ID[activePerspective];

  if (breadcrumbs.length === 0) {
    return (
      <div className="breadcrumb-bar" role="region" aria-label="Perspective guiding question">
        <div className="breadcrumb-bar__question">
          <strong>{meta.title}:</strong>
          <span>{meta.question}</span>
        </div>
      </div>
    );
  }

  return (
    <nav className="breadcrumb-bar" aria-label="Discovery connection trail">
      <div className="breadcrumb-bar__trail">
        <span className="breadcrumb-bar__label">Trail:</span>
        {breadcrumbs.map((step, index) => {
          const entity = entityMap.get(step.entityId);
          if (!entity) return null;
          const isSelected = entity.id === selectedEntityId;
          return (
            <span
              key={`${step.entityId}-${index}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              {index > 0 && (
                <span className="breadcrumb-bar__arrow" aria-hidden="true">
                  {step.viaRelationLabel ? `— ${step.viaRelationLabel} →` : '→'}
                </span>
              )}
              <button
                type="button"
                className={`breadcrumb-bar__crumb${
                  isSelected ? ' breadcrumb-bar__crumb--active' : ''
                }`}
                onClick={() => onSelectStep(entity.id, step.perspective)}
                aria-current={isSelected ? 'step' : undefined}
              >
                {entity.kilivila ? (
                  <>
                    <span className="kilivila-term">{entity.kilivila}</span>
                    <span>· {entity.name}</span>
                  </>
                ) : (
                  <span>{entity.name}</span>
                )}
              </button>
            </span>
          );
        })}
      </div>
      <button
        type="button"
        className="breadcrumb-bar__clear"
        onClick={onClear}
        aria-label="Clear breadcrumb trail"
      >
        Clear trail
      </button>
    </nav>
  );
}

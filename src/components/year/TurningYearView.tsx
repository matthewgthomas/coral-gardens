import { useMemo, useState, type CSSProperties, type JSX } from 'react';
import type {
  AtlasEntity,
  AtlasViewProps,
  RhythmId,
  SourcePassage,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { GardenBaseLandscape } from '../garden/GardenBaseLandscape';
import { SEASONAL_PALETTES } from '../garden/gardenConfig';
import { AgriculturalWheelSvg } from './AgriculturalWheelSvg';
import {
  EVIDENCE_LABELS,
  RHYTHM_META,
  RHYTHM_ORDER,
  toRoman,
  VISUAL_STATE_META,
} from './yearMeta';
import './TurningYearView.css';

type YearViewMode = 'dial' | 'chronology';

const RHYTHM_PRESETS: { id: string; label: string; rhythms: RhythmId[] }[] = [
  {
    id: 'all',
    label: 'All 5 rhythms',
    rhythms: ['ecological', 'labour', 'ritual', 'social', 'exchange'],
  },
  {
    id: 'work-magic',
    label: 'Labour + Ritual',
    rhythms: ['labour', 'ritual'],
  },
  {
    id: 'eco-exchange',
    label: 'Ecology + Exchange',
    rhythms: ['ecological', 'exchange'],
  },
  {
    id: 'social-exchange',
    label: 'Social + Exchange',
    rhythms: ['social', 'exchange'],
  },
];

export function TurningYearView(props: AtlasViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    activeSeasonId,
    onSelectEntity,
    onNavigate,
    onSelectSeason,
    onInspectPassage,
  } = props;

  const [activeRhythms, setActiveRhythms] = useState<RhythmId[]>(RHYTHM_ORDER);
  const [viewMode, setViewMode] = useState<YearViewMode>('dial');

  const sortedPhases = useMemo(
    () => [...dataset.calendar].sort((a, b) => a.order - b.order),
    [dataset.calendar]
  );

  const entityMap = useMemo(() => {
    const map = new Map<string, AtlasEntity>();
    for (const entity of dataset.entities) {
      map.set(entity.id, entity);
    }
    return map;
  }, [dataset.entities]);

  const passageMap = useMemo(() => {
    const map = new Map<string, SourcePassage>();
    for (const passage of dataset.passages) {
      map.set(passage.id, passage);
    }
    return map;
  }, [dataset.passages]);

  const activeIndex = useMemo(() => {
    const found = sortedPhases.findIndex((phase) => phase.id === activeSeasonId);
    return found >= 0 ? found : 0;
  }, [sortedPhases, activeSeasonId]);

  const activePhase = sortedPhases[activeIndex] ?? null;

  const toggleRhythm = (rhythmId: RhythmId) => {
    setActiveRhythms((prev) =>
      prev.includes(rhythmId)
        ? prev.filter((id) => id !== rhythmId)
        : RHYTHM_ORDER.filter((id) => id === rhythmId || prev.includes(id))
    );
  };

  const handleStepPhase = (delta: number) => {
    if (sortedPhases.length === 0) return;
    const nextIdx =
      (activeIndex + delta + sortedPhases.length) % sortedPhases.length;
    onSelectSeason(sortedPhases[nextIdx].id);
  };

  const phaseEntities = useMemo(() => {
    if (!activePhase) return [];
    return activePhase.entityIds
      .map((id) => entityMap.get(id))
      .filter((item): item is AtlasEntity => Boolean(item));
  }, [activePhase, entityMap]);

  const phasePassages = useMemo(() => {
    if (!activePhase) return [];
    return activePhase.passageIds
      .map((id) => passageMap.get(id))
      .filter((item): item is SourcePassage => Boolean(item));
  }, [activePhase, passageMap]);

  const matchingJourneyStage = useMemo(() => {
    if (!activePhase) return null;
    return (
      dataset.journey.find(
        (stage) => stage.calendarPhaseId === activePhase.id
      ) ?? null
    );
  }, [dataset.journey, activePhase]);

  const districtEntities = useMemo(() => {
    const slugs = ['omarakana', 'vakuta-sinaketa', 'kaymata', 'kaymugwa'];
    return slugs
      .map((slug) => entityMap.get(slug))
      .filter((item): item is AtlasEntity => Boolean(item));
  }, [entityMap]);

  if (!activePhase) {
    return (
      <section className="ty-root" aria-labelledby="ty-main-heading">
        <div className="ty-container">
          <h1 id="ty-main-heading" className="ty-title">
            The Turning Year
          </h1>
          <p className="ty-lead">No agricultural calendar phases are loaded.</p>
        </div>
      </section>
    );
  }

  const stateMeta = VISUAL_STATE_META[activePhase.gardenVisualState];
  return (
    <section className="ty-root" aria-labelledby="ty-main-heading">
      <div className="ty-container">
        {/* Top Editorial Header */}
        <header className="ty-header">
          <div className="ty-header-copy">
            <h1 id="ty-main-heading" className="ty-title">
              The Turning Year
            </h1>
            <p className="ty-lead">
              Follow a plot through clearing, planting and harvest in Malinowski’s account of Kiriwina.
            </p>
          </div>

          <div className="ty-header-controls">
            <div
              className="ty-mode-switch"
              role="group"
              aria-label="Calendar presentation mode"
            >
              <button
                type="button"
                className={
                  viewMode === 'dial'
                    ? 'ty-mode-btn ty-mode-btn--active'
                    : 'ty-mode-btn'
                }
                aria-pressed={viewMode === 'dial'}
                onClick={() => setViewMode('dial')}
              >
                Circular Dial &amp; Folio
              </button>
              <button
                type="button"
                className={
                  viewMode === 'chronology'
                    ? 'ty-mode-btn ty-mode-btn--active'
                    : 'ty-mode-btn'
                }
                aria-pressed={viewMode === 'chronology'}
                onClick={() => setViewMode('chronology')}
              >
                Textual Chronology Table
              </button>
            </div>


          </div>
        </header>

        {viewMode === 'dial' ? (
          <div className="ty-workspace">
            {/* Left Column: Interactive SVG Wheel + Stepper + Ring Key */}
            <div className="ty-dial-column">
              <div className="ty-dial-card">
                <div className="ty-dial-toolbar">
                  <button
                    type="button"
                    className="ty-step-btn"
                    onClick={() => handleStepPhase(-1)}
                    aria-label="Select previous agricultural phase"
                  >
                    &larr; Previous phase
                  </button>
                  <span className="ty-step-readout">
                    Cycle Step {activePhase.order} of {sortedPhases.length}
                  </span>
                  <button
                    type="button"
                    className="ty-step-btn"
                    onClick={() => handleStepPhase(1)}
                    aria-label="Select next agricultural phase"
                  >
                    Next phase &rarr;
                  </button>
                </div>

                <AgriculturalWheelSvg
                  phases={sortedPhases}
                  activePhaseId={activePhase.id}
                  activeRhythms={activeRhythms}
                  onSelectPhase={onSelectSeason}
                />

                {/* Sequence Stepping Ribbon (Quick keyboard & touch access in both modes) */}
                <nav
                  className="ty-phase-ribbon"
                  aria-label="Kiriwinian agricultural sequence"
                >
                  {sortedPhases.map((phase) => {
                    const isCurrent = phase.id === activePhase.id;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        className={
                          isCurrent
                            ? 'ty-ribbon-step ty-ribbon-step--active'
                            : 'ty-ribbon-step'
                        }
                        aria-current={isCurrent ? 'step' : undefined}
                        onClick={() => onSelectSeason(phase.id)}
                      >
                        <span className="ty-ribbon-num">{toRoman(phase.order)}</span>
                        <span className="ty-ribbon-kilivila">{phase.kilivila}</span>
                      </button>
                    );
                  })}
                </nav>
                <div className="ty-dial-legend">
                  <div className="ty-dial-legend-rings">
                    <span className="ty-legend-caption">
                      Concentric tracks (outer &rarr; inner):
                    </span>
                    {RHYTHM_ORDER.map((rhythmId) => {
                      const meta = RHYTHM_META[rhythmId];
                      const isOn = activeRhythms.includes(rhythmId);
                      return (
                        <span
                          key={rhythmId}
                          className={
                            isOn
                              ? 'ty-legend-item ty-legend-item--on'
                              : 'ty-legend-item ty-legend-item--off'
                          }
                        >
                          <span
                            className="ty-legend-swatch"
                            style={{ backgroundColor: meta.stroke }}
                            aria-hidden="true"
                          />
                          {meta.shortLabel}
                        </span>
                      );
                    })}
                  </div>
                  <p className="ty-dial-hint">
                    Select any slice (or press Left/Right arrow keys on a focused
                    wedge) to shift the Living Garden and inspect synchronized
                    social rhythms.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Warm Limestone Ethnographic Folio for Active Phase */}
            <article
              className="ty-folio-card"
              aria-live="polite"
              aria-labelledby="ty-active-phase-heading"
            >
              <div className="ty-folio-header">
                <div className="ty-folio-title-group">
                  <div className="ty-folio-badges">
                    <span className="ty-folio-order-pill">
                      Phase {toRoman(activePhase.order)} · {activePhase.seasonLabel}
                    </span>
                    <span className="ty-folio-state-pill">{stateMeta.label}</span>
                  </div>

                  <h2 id="ty-active-phase-heading" className="ty-folio-kilivila">
                    {activePhase.kilivila}
                  </h2>
                  <p className="ty-folio-english-name">{activePhase.name}</p>
                </div>

              </div>
              <figure className="season-plate">
                <svg viewBox="346 130 355 220" role="img" aria-label={stateMeta.botanicalNote}>
                  <GardenBaseLandscape palette={SEASONAL_PALETTES[activePhase.gardenVisualState]} />
                </svg>
                <figcaption>{stateMeta.label} in the garden plot.</figcaption>
              </figure>
              {/* Prominent Synchronization Actions */}
              <div className="ty-sync-actions">
                <button
                  type="button"
                  className="ty-garden-cta"
                  onClick={() =>
                    onNavigate('garden', { seasonId: activePhase.id })
                  }
                >
                  <span>
                    See the Living Garden during <em>{activePhase.kilivila}</em>
                  </span>
                  <span aria-hidden="true">&rarr;</span>
                </button>

                {matchingJourneyStage && (
                  <button
                    type="button"
                    className="ty-secondary-cta"
                    onClick={() =>
                      onNavigate('journey', {
                        journeySlug: matchingJourneyStage.slug,
                        entityId: matchingJourneyStage.primaryEntityId,
                      })
                    }
                  >
                    Follow Stage {matchingJourneyStage.step} in Journey of a Yam
                  </button>
                )}
              </div>

              <p className="ty-folio-summary">{activePhase.summary}</p>
              <p className="ty-folio-botanical-note">
                <strong>Landscape transformation:</strong> {stateMeta.botanicalNote}.
              </p>

              {/* Active Overlapping Temporal Rhythms */}
              <details className="rhythm-fold"><summary>Choose rhythms on the wheel</summary>
                {/* Five Overlapping Temporal Rhythms Toggle Bar */}
                        <section
                          className="ty-rhythm-bar"
                          aria-labelledby="ty-rhythm-bar-heading"
                        >
                          <div className="ty-rhythm-bar-top">
                            <div>
                              <h2 id="ty-rhythm-bar-heading" className="ty-rhythm-bar-title">
                                Five Overlapping Temporal Rhythms
                              </h2>
                              <p className="ty-rhythm-bar-sub">
                                Toggle any combination of concentric rings to see how ecology,
                                collective labour, <em>towosi</em> rites, social life, and{' '}
                                <em>urigubu</em> exchange coordinate across the cycle.
                              </p>
                            </div>
                            <div
                              className="ty-rhythm-presets"
                              role="group"
                              aria-label="Rhythm combination presets"
                            >
                              {RHYTHM_PRESETS.map((preset) => {
                                const isExact =
                                  preset.rhythms.length === activeRhythms.length &&
                                  preset.rhythms.every((r) => activeRhythms.includes(r));
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    className={
                                      isExact
                                        ? 'ty-preset-chip ty-preset-chip--active'
                                        : 'ty-preset-chip'
                                    }
                                    aria-pressed={isExact}
                                    onClick={() => setActiveRhythms(preset.rhythms)}
                                  >
                                    {preset.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div
                            className="ty-rhythm-toggles"
                            role="group"
                            aria-label="Toggle individual temporal rhythms"
                          >
                            {RHYTHM_ORDER.map((rhythmId) => {
                              const meta = RHYTHM_META[rhythmId];
                              const isOn = activeRhythms.includes(rhythmId);
                              return (
                                <button
                                  key={rhythmId}
                                  type="button"
                                  className={
                                    isOn
                                      ? 'ty-rhythm-toggle ty-rhythm-toggle--on'
                                      : 'ty-rhythm-toggle'
                                  }
                                  aria-pressed={isOn}
                                  onClick={() => toggleRhythm(rhythmId)}
                                  style={
                                    {
                                      '--rhythm-color': meta.stroke,
                                      '--rhythm-badge': meta.badgeOnDark,
                                    } as CSSProperties
                                  }
                                >
                                  <span className="ty-rhythm-dot" aria-hidden="true" />
                                  <span className="ty-rhythm-toggle-copy">
                                    <span className="ty-rhythm-toggle-name">{meta.label}</span>
                                    <span className="ty-rhythm-toggle-desc">{meta.question}</span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </section>
              </details>
              <section
                className="ty-folio-section"
                aria-labelledby="ty-folio-rhythms-heading"
              >
                <div className="ty-folio-section-head">
                  <h3
                    id="ty-folio-rhythms-heading"
                    className="ty-folio-section-title"
                  >
                    Coordinated Rhythms During {activePhase.kilivila}
                  </h3>
                  <span className="ty-folio-section-meta">
                    {activeRhythms.length} of 5 active
                  </span>
                </div>

                {activeRhythms.length === 0 ? (
                  <div className="ty-empty-rhythms">
                    <p>
                      All five rhythm rings are currently hidden. Toggle one or more
                      rhythms above to compare activities during this phase.
                    </p>
                    <button
                      type="button"
                      className="ty-restore-btn"
                      onClick={() => setActiveRhythms(RHYTHM_ORDER)}
                    >
                      Show all 5 temporal rhythms
                    </button>
                  </div>
                ) : (
                  <div className="ty-rhythm-cards">
                    {activeRhythms.map((rhythmId) => {
                      const meta = RHYTHM_META[rhythmId];
                      return (
                        <div
                          key={rhythmId}
                          className="ty-rhythm-card"
                          style={
                            {
                              '--rhythm-accent': meta.stroke,
                              '--rhythm-ink': meta.inkOnLight,
                            } as CSSProperties
                          }
                        >
                          <div className="ty-rhythm-card-label">{meta.label}</div>
                          <p className="ty-rhythm-card-body">
                            {activePhase.rhythms[rhythmId]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Regional & Ecological Variation Callout (Omarakana vs Vakuta/Sinaketa) */}
              <section
                className="ty-variation-box"
                aria-labelledby="ty-variation-heading"
              >
                <h3 id="ty-variation-heading" className="ty-variation-title">
                  Regional &amp; Ecological Variation (Inland Omarakana vs. Southern
                  &amp; Coastal Districts)
                </h3>
                <p className="ty-variation-text">{activePhase.regionalVariation}</p>

                {districtEntities.length > 0 && (
                  <div
                    className="ty-district-chips"
                    aria-label="Related district and garden-cycle concepts"
                  >
                    {districtEntities.map((district) => (
                      <button
                        key={district.id}
                        type="button"
                        className="ty-district-chip"
                        onClick={() =>
                          onSelectEntity(district.id, { openDrawer: true })
                        }
                      >
                        {district.kilivila ? (
                          <>
                            <em>{district.kilivila}</em> · {district.name}
                          </>
                        ) : (
                          district.name
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Connected Entities */}
              <section
                className="ty-folio-section"
                aria-labelledby="ty-entities-heading"
              >
                <h3 id="ty-entities-heading" className="ty-folio-section-title">
                  Connected Entities &amp; Practices
                </h3>
                <div className="ty-entity-pills">
                  {phaseEntities.map((entity) => {
                    const isSelectedEntity = selectedEntityId === entity.id;
                    return (
                      <button
                        key={entity.id}
                        type="button"
                        className={
                          isSelectedEntity
                            ? 'ty-entity-pill ty-entity-pill--selected'
                            : 'ty-entity-pill'
                        }
                        onClick={() =>
                          onSelectEntity(entity.id, { openDrawer: true })
                        }
                      >
                        <span className="ty-entity-pill-art" aria-hidden="true">
                          <BotanicalArt name={entity.illustration} size={32} />
                        </span>
                        <span className="ty-entity-pill-text">
                          {entity.kilivila && (
                            <span className="ty-entity-pill-kilivila">
                              {entity.kilivila}
                            </span>
                          )}
                          <span className="ty-entity-pill-name">{entity.name}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Source Passages */}
              <section
                className="ty-folio-section"
                aria-labelledby="ty-passages-heading"
              >
                <h3 id="ty-passages-heading" className="ty-folio-section-title">
                  Ethnographic Evidence &amp; Source Passages
                </h3>
                <div className="ty-passage-list">
                  {phasePassages.map((passage) => (
                    <div key={passage.id} className="ty-passage-card">
                      <div className="ty-passage-meta">
                        <span className="ty-passage-ref">
                          {passage.volume
                            ? `Vol. ${passage.volume === 1 ? 'I' : 'II'} · `
                            : ''}
                          {passage.chapter} · pp. {passage.pages}
                        </span>
                        <span className="ty-evidence-tag">
                          {EVIDENCE_LABELS[passage.evidenceCategory]}
                        </span>
                      </div>
                      <p className="ty-passage-excerpt">{passage.contextSummary}</p>
                      <button
                        type="button"
                        className="ty-passage-btn"
                        onClick={() => onInspectPassage(passage.id)}
                      >
                        Inspect source citation &amp; notes &rarr;
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </article>
          </div>
        ) : (
          /* Accessible Sequential Textual Chronology Mode (WCAG 2.2 AA) */
          <section
            className="ty-chronology-panel"
            aria-labelledby="ty-chronology-heading"
          >
            <div className="ty-chronology-intro">
              <div>
                <h2 id="ty-chronology-heading" className="ty-chronology-title">
                  Sequential Kiriwinian Agricultural Chronology
                </h2>
                <p className="ty-chronology-sub">
                  Full accessible tabular comparison of all {sortedPhases.length}{' '}
                  documented phases, active temporal rhythms, regional variations,
                  and Living Garden links.
                </p>
              </div>
              <button
                type="button"
                className="ty-restore-btn"
                onClick={() => setViewMode('dial')}
              >
                Return to Circular Wheel
              </button>
            </div>

            <div className="ty-table-scroll" tabIndex={0} role="region" aria-label="Agricultural calendar comparison table">
              <table className="ty-chronology-table">
                <caption className="ty-sr-only">
                  Documented Kiriwinian agricultural calendar sequence across ecological,
                  labour, ritual, social, and exchange rhythms
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Sequence &amp; Kilivila Term</th>
                    <th scope="col">Seasonal Framing &amp; Summary</th>
                    {(activeRhythms.length > 0 ? activeRhythms : RHYTHM_ORDER).map(
                      (rhythmId) => (
                        <th key={rhythmId} scope="col">
                          {RHYTHM_META[rhythmId].label}
                        </th>
                      )
                    )}
                    <th scope="col">Regional Variation</th>
                    <th scope="col">Explore</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPhases.map((phase) => {
                    const isCurrent = phase.id === activePhase.id;
                    const displayedRhythms =
                      activeRhythms.length > 0 ? activeRhythms : RHYTHM_ORDER;

                    return (
                      <tr
                        key={phase.id}
                        className={
                          isCurrent
                            ? 'ty-table-row ty-table-row--active'
                            : 'ty-table-row'
                        }
                      >
                        <th scope="row" className="ty-table-phase-head">
                          <span className="ty-table-order">
                            Phase {toRoman(phase.order)}
                          </span>
                          <strong className="ty-table-kilivila">
                            {phase.kilivila}
                          </strong>
                          <span className="ty-table-name">{phase.name}</span>
                        </th>
                        <td>
                          <div className="ty-table-season">{phase.seasonLabel}</div>
                          <p className="ty-table-summary">{phase.summary}</p>
                        </td>
                        {displayedRhythms.map((rhythmId) => (
                          <td key={rhythmId} className="ty-table-rhythm-cell">
                            {phase.rhythms[rhythmId]}
                          </td>
                        ))}
                        <td className="ty-table-variation">
                          {phase.regionalVariation}
                        </td>
                        <td className="ty-table-actions">
                          <button
                            type="button"
                            className="ty-table-btn"
                            aria-pressed={isCurrent}
                            onClick={() => onSelectSeason(phase.id)}
                          >
                            {isCurrent ? 'Selected' : 'Select phase'}
                          </button>
                          <button
                            type="button"
                            className="ty-table-btn ty-table-btn--garden"
                            onClick={() =>
                              onNavigate('garden', { seasonId: phase.id })
                            }
                          >
                            View in Garden &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </section>
  );
}

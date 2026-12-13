import { useMemo, useState, type CSSProperties, type JSX } from 'react';
import type { AtlasViewProps, CalendarPhase, RhythmId } from '../../types/atlas';
import { GardenIllustratedLandscape } from '../garden/GardenIllustratedLandscape';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { AgriculturalWheelSvg } from './AgriculturalWheelSvg';
import { EVIDENCE_LABELS, RHYTHM_META, RHYTHM_ORDER, VISUAL_STATE_META } from './yearMeta';
import './TurningYearView.css';


const RHYTHM_PRESETS: { label: string; rhythms: RhythmId[] }[] = [
  { label: 'Labour and ritual', rhythms: ['labour', 'ritual'] },
  { label: 'Ecology and exchange', rhythms: ['ecological', 'exchange'] },
  { label: 'Social life and exchange', rhythms: ['social', 'exchange'] },
];

const DISTRICT_IDS = ['omarakana', 'vakuta-sinaketa', 'kaymata', 'kaymugwa'];

function PhaseRhythms({ phase, rhythms }: {
  phase: CalendarPhase;
  rhythms: RhythmId[];
}): JSX.Element {
  return (
    <dl className="ty-rhythm-notes">
      {rhythms.map((id) => (
        <div key={id}>
          <dt>
            <span className="ty-rhythm-swatch" style={{ '--rhythm-ink': RHYTHM_META[id].ink } as CSSProperties} aria-hidden="true" />
            {RHYTHM_META[id].label}
          </dt>
          <dd>{phase.rhythms[id]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TurningYearView({
  dataset,
  selectedEntityId,
  activeSeasonId,
  activeViewMode,
  onViewMode,
  onSelectEntity,
  onNavigate,
  onSelectSeason,
  onInspectPassage,
}: AtlasViewProps): JSX.Element {
  const [activeRhythms, setActiveRhythms] = useState<RhythmId[]>(RHYTHM_ORDER);
  const viewMode = activeViewMode === 'chronology' || activeViewMode === 'compare' ? activeViewMode : 'dial';
  const phases = useMemo(
    () => [...dataset.calendar].sort((first, second) => first.order - second.order),
    [dataset.calendar],
  );
  const entityMap = useMemo(
    () => new Map(dataset.entities.map((entity) => [entity.id, entity])),
    [dataset.entities],
  );
  const passageMap = useMemo(
    () => new Map(dataset.passages.map((passage) => [passage.id, passage])),
    [dataset.passages],
  );
  const activeIndex = Math.max(0, phases.findIndex((phase) => phase.id === activeSeasonId));
  const activePhase = phases[activeIndex];

  if (!activePhase) {
    return (
      <section className="ty-root" aria-labelledby="ty-main-heading">
        <h1 id="ty-main-heading" className="ty-title">The Turning Year</h1>
        <p className="ty-lead">No agricultural calendar phases are available.</p>
      </section>
    );
  }

  const milestones = [
    { label: 'Start at clearing', phase: phases.find(phase => phase.id === 'phase-takaywa-gabugabu') },
    { label: 'Planting', phase: phases.find(phase => phase.id === 'phase-sopu-kali') },
    { label: 'Growth', phase: phases.find(phase => phase.gardenVisualState === 'growing') },
    { label: 'Harvest', phase: phases.find(phase => phase.id === 'phase-kousisuwa') },
  ];
  const plotPhases = [milestones[1].phase, milestones[3].phase].filter((phase): phase is CalendarPhase => Boolean(phase));
  const state = VISUAL_STATE_META[activePhase.gardenVisualState];
  const matchingJourneyStage = dataset.journey.find((stage) => stage.calendarPhaseId === activePhase.id);
  const allRhythmsVisible = activeRhythms.length === RHYTHM_ORDER.length;

  function stepPhase(delta: number) {
    const nextIndex = (activeIndex + delta + phases.length) % phases.length;
    onSelectSeason(phases[nextIndex].id);
  }

  function toggleRhythm(id: RhythmId) {
    setActiveRhythms((current) =>
      current.includes(id)
        ? current.filter((rhythm) => rhythm !== id)
        : RHYTHM_ORDER.filter((rhythm) => rhythm === id || current.includes(rhythm)),
    );
  }

  function openGarden(id: string) {
    onNavigate('garden', { seasonId: id, entityId:selectedEntityId });
  }

  function phaseActions(phase: CalendarPhase) {
    const current = phase.id === activePhase.id;
    return (
      <div className="ty-actions">
        <button
          type="button"
          className="ty-text-action"
          aria-pressed={current}
          aria-label={`Select phase: ${phase.kilivila}`}
          onClick={() => onSelectSeason(phase.id)}
        >
          {current ? 'Selected' : 'Select phase'}
        </button>
        <button
          type="button"
          className="ty-text-action"
          aria-label={`See ${phase.kilivila} in the Living Garden`}
          onClick={() => openGarden(phase.id)}
        >
          View in the Garden
        </button>
      </div>
    );
  }

  const rhythmControls = (
    <div className="ty-rhythm-controls">
      <div className="ty-rhythm-controls-head">
        <p id="ty-rhythm-label">{viewMode === 'dial' ? 'Rhythms on the wheel' : 'Rhythms in the chronology'}</p>
        <button
          type="button"
          className="ty-text-action"
          aria-label={allRhythmsVisible ? 'Hide all rhythms' : 'Show all rhythms'}
          onClick={() => setActiveRhythms(allRhythmsVisible ? [] : RHYTHM_ORDER)}
        >
          {allRhythmsVisible ? 'Hide all' : 'Show all'}
        </button>
      </div>
      <div className="ty-rhythm-key" role="group" aria-labelledby="ty-rhythm-label">
        {RHYTHM_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className="ty-rhythm-toggle"
            aria-pressed={activeRhythms.includes(id)}
            style={{ '--rhythm-ink': RHYTHM_META[id].ink } as CSSProperties}
            onClick={() => toggleRhythm(id)}
          >
            <span className="ty-rhythm-swatch" aria-hidden="true" />
            {RHYTHM_META[id].shortLabel}
          </button>
        ))}
      </div>
      <details className="ty-rhythm-presets">
        <summary>Rhythm combinations</summary>
        <div className="ty-actions">
          {RHYTHM_PRESETS.map(({ label, rhythms }) => (
            <button
              key={label}
              type="button"
              className="ty-text-action"
              aria-pressed={rhythms.length === activeRhythms.length && rhythms.every((id) => activeRhythms.includes(id))}
              onClick={() => setActiveRhythms(rhythms)}
            >
              {label}
            </button>
          ))}
        </div>
      </details>
    </div>
  );

  return (
    <section className="ty-root" aria-labelledby="ty-main-heading">
      <div className="ty-container">
        <header className="ty-header">
          <div>
            <h1 id="ty-main-heading" className="ty-title">The Turning Year</h1>

          </div>
          <div className="ty-mode-switch" role="group" aria-label="Calendar view">
            <button type="button" className="ty-text-action" aria-pressed={viewMode === 'dial'} onClick={() => onViewMode('dial')}>
              Wheel
            </button>
            <button type="button" className="ty-text-action" aria-pressed={viewMode === 'chronology'} onClick={() => onViewMode('chronology')}>
              Chronology
            </button>
            <button type="button" className="ty-text-action" aria-pressed={viewMode === 'compare'} onClick={() => onViewMode('compare')}>
              Compare a plot
            </button>
          </div>
        </header>

        <div className="ty-milestones" aria-label="Key moments in the garden year">
          {milestones.map(({ label, phase }) => phase && (
            <button key={phase.id} type="button" className="ty-text-action"
              aria-current={activePhase.id === phase.id ? 'step' : undefined}
              onClick={() => {
                if (viewMode === 'compare') onNavigate('year', { entityId:selectedEntityId, seasonId: phase.id, mode: 'dial' });
                else onSelectSeason(phase.id);
              }}>{label}</button>
          ))}
        </div>

        {viewMode === 'compare' ? (
          <section className="ty-plot-comparison" aria-labelledby="ty-plot-title">
            <h2 id="ty-plot-title">The same <i>baleko</i> at planting and harvest</h2>
            <p>Both illustrations frame the same plot. The planting and harvest accounts describe tasks and obligations across Kiriwinian gardens.</p>
            <div className="ty-plot-grid">
              {plotPhases.map(phase => (
                <article key={phase.id}>
                  <svg viewBox="361 219 234 187" role="img"
                    aria-label={phase.gardenVisualState === 'planting' ? 'Illustrative plot with bare planting rows' : 'The same illustrative plot at harvest'}>
                    <GardenIllustratedLandscape season={phase.gardenVisualState} />
                  </svg>
                  <h3>{phase.kilivila}</h3>
                  <p>{phase.name}</p>
                  <dl>
                    <dt>What changes in the plot</dt><dd>{phase.rhythms.ecological}</dd>
                    <dt>Work</dt><dd>{phase.rhythms.labour}</dd>
                    <dt>Obligations and exchange</dt><dd>{phase.rhythms.exchange}</dd>
                  </dl>
                  <div className="ty-actions">
                    <button type="button" className="ty-text-action" onClick={() => onNavigate('year', { entityId:selectedEntityId, seasonId: phase.id, mode: 'dial' })}>
                      View on the wheel
                    </button>
                    {phase.passageIds.map(id => {
                      const source = passageMap.get(id);
                      return source && <button key={id} type="button" className="ty-text-action" onClick={() => onInspectPassage(id)}>
                        Read source ({source.pages})
                      </button>;
                    })}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : viewMode === 'dial' ? (
          <>
            <div className="ty-workspace">
              <section className="ty-phase-overview" aria-labelledby="ty-active-phase-heading">
                <div className="ty-phase-controls" role="group" aria-label="Browse agricultural phases">
                  <button type="button" className="ty-step-btn" aria-label="Previous phase" onClick={() => stepPhase(-1)}>
                    <span aria-hidden="true">‹</span>
                  </button>
                  <label htmlFor="ty-phase-picker" className="sr-only">Agricultural phase</label>
                  <select id="ty-phase-picker" value={activePhase.id} onChange={(event) => onSelectSeason(event.target.value)}>
                    {phases.map((phase, index) => (
                      <option key={phase.id} value={phase.id}>{index + 1}. {phase.kilivila}</option>
                    ))}
                  </select>
                  <button type="button" className="ty-step-btn" aria-label="Next phase" onClick={() => stepPhase(1)}>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
                <p className="sr-only" role="status">{`Phase ${activeIndex + 1} of ${phases.length}: ${activePhase.kilivila}, ${activePhase.name}`}</p>
                <div className="ty-phase-heading">
                  <h2 id="ty-active-phase-heading">{activePhase.kilivila}</h2>
                  <p className="ty-phase-name">{activePhase.name}</p>
                </div>
                <p className="ty-phase-season">{activePhase.seasonLabel}</p>
                <p className="ty-phase-summary">{activePhase.summary}</p>
                <div className="ty-actions">
                  <button type="button" className="ty-text-action ty-garden-cta" onClick={() => openGarden(activePhase.id)}>
                    See this phase in the Living Garden
                  </button>
                  {matchingJourneyStage && (
                    <button
                      type="button"
                      className="ty-text-action"
                      onClick={() => onNavigate('journey', {
                        journeySlug: matchingJourneyStage.slug,
                        entityId: matchingJourneyStage.primaryEntityId,
                      })}
                    >
                      Follow this stage in the Yam Journey
                    </button>
                  )}
                </div>
              </section>

              <section className="ty-wheel-study" aria-label="Agricultural calendar wheel">
                <AgriculturalWheelSvg
                  phases={phases}
                  activePhaseId={activePhase.id}
                  activeRhythms={activeRhythms}
                  onSelectPhase={onSelectSeason}
                />
                {rhythmControls}
              </section>

              <figure className="ty-season-plate">
                <svg
                  viewBox={activePhase.gardenVisualState === 'storage_festive' ? '680 177 320 240' : '320 150 380 285'}
                  aria-hidden="true"
                >
                  <GardenIllustratedLandscape season={activePhase.gardenVisualState} />
                </svg>
                <figcaption>
                  <strong>{state.label}</strong>
                  <span>{state.botanicalNote}.</span>
                  <small>Illustrative reconstruction</small>
                </figcaption>
              </figure>
            </div>

            <div className="ty-phase-reading">
              <section className="ty-reading-section" aria-labelledby="ty-phase-rhythms">
                <h3 id="ty-phase-rhythms">Rhythms in this phase</h3>
                {activeRhythms.length > 0
                  ? <PhaseRhythms phase={activePhase} rhythms={activeRhythms} />
                  : <p>All rhythms are hidden. Use the controls on the wheel to show them.</p>}
              </section>

              <section className="ty-reading-section" aria-labelledby="ty-regional-heading">
                <h3 id="ty-regional-heading">Regional variation</h3>
                <p>{activePhase.regionalVariation}</p>
                <button className="ty-text-action" onClick={() => onNavigate('notebook',{passageId:'p-v1-22',entityId:'vakuta-sinaketa'})}>Compare Kiriwina, Sinaketa and Vakuta</button>
                <div className="ty-actions">
                  {DISTRICT_IDS.map((id) => {
                    const district = entityMap.get(id);
                    return district && (
                      <button key={id} type="button" className="ty-text-action" onClick={() => onSelectEntity(id, { openDrawer: true })}>
                        {district.kilivila || district.name}
                      </button>
                    );
                  })}
                </div>
              </section>

              {activePhase.entityIds.length > 0 && (
                <section className="ty-reading-section" aria-labelledby="ty-related-heading">
                  <h3 id="ty-related-heading">Related places and practices</h3>
                  <ul className="ty-related-list">
                    {activePhase.entityIds.map((id) => {
                      const entity = entityMap.get(id);
                      return entity && (
                        <li key={id}>
                          <button
                            type="button"
                            className="ty-related-button"
                            aria-current={selectedEntityId === id ? 'true' : undefined}
                            onClick={() => onSelectEntity(id, { openDrawer: true })}
                          >
                            <span className="ty-related-art" aria-hidden="true"><BotanicalArt name={entity.illustration} size={34} /></span>
                            <span>
                              {entity.kilivila && <em>{entity.kilivila}</em>}
                              <span className="ty-related-name">{entity.name}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {activePhase.passageIds.length > 0 && (
                <section className="ty-reading-section" aria-labelledby="ty-sources-heading">
                  <h3 id="ty-sources-heading">Source passages</h3>
                  <ul className="ty-source-list">
                    {activePhase.passageIds.map((id) => {
                      const passage = passageMap.get(id);
                      return passage && (
                        <li key={id}>
                          <p className="ty-source-ref">
                            {passage.volume && `Vol. ${passage.volume === 1 ? 'I' : 'II'}, `}
                            {passage.chapter}, {passage.pages}
                            <span>{EVIDENCE_LABELS[passage.evidenceCategory]}</span>
                          </p>
                          <p>{passage.contextSummary}</p>
                          <button type="button" className="ty-text-action" onClick={() => onInspectPassage(id)}>
                            Read source notes<span className="sr-only"> for {passage.chapter}, {passage.pages}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
          </>
        ) : (
          <section className="ty-chronology-panel" aria-labelledby="ty-chronology-heading">
            <div className="ty-chronology-intro">
              <h2 id="ty-chronology-heading">Agricultural chronology</h2>
              <p>Compare seasonal conditions and practices across the {phases.length} documented phases.</p>
            </div>
            {rhythmControls}

            <div className="ty-table-scroll" tabIndex={0} role="region" aria-label="Agricultural calendar comparison table">
              <table className="ty-chronology-table">
                <caption className="sr-only">Kiriwinian agricultural phases in documented sequence</caption>
                <thead>
                  <tr>
                    <th scope="col">Phase</th>
                    <th scope="col">Season and summary</th>
                    {activeRhythms.map((id) => <th key={id} scope="col">{RHYTHM_META[id].label}</th>)}
                    <th scope="col">Regional variation</th>
                    <th scope="col">Explore</th>
                  </tr>
                </thead>
                <tbody>
                  {phases.map((phase) => (
                    <tr key={phase.id} aria-current={phase.id === activePhase.id ? 'step' : undefined}>
                      <th scope="row">
                        <span className="ty-chronology-order">Phase {phase.order}</span>
                        <em>{phase.kilivila}</em>
                        <span className="ty-chronology-name">{phase.name}</span>
                      </th>
                      <td><strong>{phase.seasonLabel}</strong>{phase.summary}</td>
                      {activeRhythms.map((id) => <td key={id}>{phase.rhythms[id]}</td>)}
                      <td>{phase.regionalVariation}</td>
                      <td>{phaseActions(phase)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ol className="ty-chronology-list" aria-label="Agricultural phases">
              {phases.map((phase) => (
                <li key={phase.id} aria-current={phase.id === activePhase.id ? 'step' : undefined}>
                  <p className="ty-chronology-order">
                    Phase {phase.order}{phase.id === activePhase.id && <span> · Selected</span>}
                  </p>
                  <h3>{phase.kilivila}</h3>
                  <p className="ty-chronology-name">{phase.name}</p>
                  <p className="ty-phase-season">{phase.seasonLabel}</p>
                  <p>{phase.summary}</p>
                  <details>
                    <summary>Phase details<span className="sr-only"> for {phase.kilivila}</span></summary>
                    {activeRhythms.length > 0 && <PhaseRhythms phase={phase} rhythms={activeRhythms} />}
                    <h4>Regional variation</h4>
                    <p>{phase.regionalVariation}</p>
                    {phaseActions(phase)}
                  </details>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </section>
  );
}

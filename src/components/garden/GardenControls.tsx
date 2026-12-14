import type { CSSProperties } from 'react';
import type { AtlasViewProps, CalendarPhase, GardenVisualState } from '../../types/atlas';
import { renderBotanicalGrowthVignette } from '../year/AgriculturalWheelSvg';
import { computeLayerSynthesis, LAYER_DEFINITIONS } from './gardenConfig';

const stages: Record<GardenVisualState, string> = {
  clearing: 'Clearing', planting: 'Planting', growing: 'Growing', harvest: 'Harvest', storage_festive: 'Storage',
};

interface SeasonProps {
  phases: CalendarPhase[];
  phase: CalendarPhase;
  onSelect: (id: string) => void;
}

export function GardenSeason({ phases, phase, onSelect }: SeasonProps) {
  const index = phases.indexOf(phase);
  const adjacent = (step: number) => phases[(index + step + phases.length) % phases.length];
  const milestones = phases.filter((item, i) => item.gardenVisualState !== phases[i - 1]?.gardenVisualState);

  return (
    <div className="garden-season" role="group" aria-label="Garden season">
      <div className="garden-season__picker">
        <button type="button" aria-label="Previous season" title={adjacent(-1).kilivila}
          onClick={() => onSelect(adjacent(-1).id)}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        <div className="garden-season__current">
          <div aria-live="polite" aria-atomic="true">
            <span className="garden-season__step">Season · Phase {index + 1} of {phases.length}</span>
            <strong>{phase.kilivila}</strong>
            <span>{phase.name}</span>
          </div>
          <select id="cg-garden-season-select" aria-label="Season" value={phase.id}
            onChange={event => onSelect(event.target.value)}>
            {phases.map((item, i) => (
              <option key={item.id} value={item.id}>{i + 1}. {item.kilivila} — {item.name}</option>
            ))}
          </select>
        </div>
        <button type="button" aria-label="Next season" title={adjacent(1).kilivila}
          onClick={() => onSelect(adjacent(1).id)}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      </div>
      <div className="garden-season__stages" role="group" aria-label="Jump to a stage of the garden year">
        {milestones.map(item => {
          const current = phase.gardenVisualState === item.gardenVisualState;
          return (
            <button type="button" key={item.id} aria-pressed={current} title={item.kilivila}
              onClick={() => onSelect(item.id)}>
              <svg aria-hidden="true" viewBox="-23 -25 46 46">
                {renderBotanicalGrowthVignette(item.gardenVisualState, current)}
              </svg>
              {stages[item.gardenVisualState]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type LayersProps = Pick<AtlasViewProps, 'activeLayers' | 'dataset' | 'onToggleLayer' | 'onClearLayers'>;

export function GardenLayers({ activeLayers, dataset, onToggleLayer, onClearLayers }: LayersProps) {
  const count = dataset.hotspots.filter(spot => spot.layers.some(id => activeLayers.includes(id))).length;
  return (
    <section className="cg-layers-panel" aria-label="Layers of meaning">
      <div className="cg-layers-bar" role="group" aria-label="Toggle layers of meaning">
        <strong>Layers of meaning</strong>
        {LAYER_DEFINITIONS.map(layer => (
          <button key={layer.id} type="button" className="cg-layer-toggle-btn"
            aria-pressed={activeLayers.includes(layer.id)}
            title={layer.shortReveal} onClick={() => onToggleLayer(layer.id)}
            style={{ '--layer-color': layer.color } as CSSProperties}>
            <span aria-hidden="true" />
            {layer.label}
          </button>
        ))}
        {activeLayers.length > 0 && (
          <button type="button" className="cg-layer-reset-btn" onClick={onClearLayers}>Clear layers</button>
        )}
      </div>
      <div className="cg-layer-synthesis" aria-live="polite">
        <span>{computeLayerSynthesis(activeLayers)}</span>
        {activeLayers.length > 0 && <span>{count} of {dataset.hotspots.length} landmarks</span>}
      </div>
    </section>
  );
}

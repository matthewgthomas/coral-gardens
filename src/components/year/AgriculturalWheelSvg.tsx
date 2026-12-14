import React, { useId, useRef, type JSX, type KeyboardEvent } from 'react';
import type { CalendarPhase, RhythmId } from '../../types/atlas';
import { RHYTHM_META, VISUAL_STATE_META } from './yearMeta';

interface AgriculturalWheelSvgProps {
  phases: CalendarPhase[];
  activePhaseId: string;
  activeRhythms: RhythmId[];
  onSelectPhase: (phaseId: string) => void;
}

const CX = 390;
const CY = 390;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Produces an arc path for <textPath> that automatically flips direction on the
 * lower half of the dial so every Kilivila phase label reads upright.
 */
function describeReadableLabelArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const middle = (startAngle + endAngle) / 2;
  const flipped = middle > 90 && middle < 270;
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const start = polarToCartesian(cx, cy, radius, flipped ? endAngle : startAngle);
  const end = polarToCartesian(cx, cy, radius, flipped ? startAngle : endAngle);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} ${flipped ? 0 : 1} ${end.x} ${end.y}`;
}

export function renderBotanicalGrowthVignette(
  state: CalendarPhase['gardenVisualState'],
  isSelected: boolean,
): JSX.Element {
  const stroke = VISUAL_STATE_META[state].accent;
  const secondary = isSelected ? 'var(--soil-ink)' : 'var(--yam-skin)';

  switch (state) {
    case 'clearing':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Cut scrub & coral stones + gentle ash wisps */}
          <path d="M -16 7 L 16 7" strokeWidth="1.5" />
          <path d="M -10 7 L -7 -3 M -2 7 L 1 -5 M 7 7 L 10 -2" strokeWidth="1.6" />
          <path
            d="M -4 -7 C -7 -12, -1 -15, -3 -20 M 4 -5 C 2 -10, 7 -13, 5 -18"
            stroke={secondary}
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <ellipse cx="-11" cy="8" rx="3.2" ry="2" fill={stroke} fillOpacity="0.3" />
          <ellipse cx="11" cy="8" rx="3.6" ry="2.2" fill={stroke} fillOpacity="0.3" />
        </g>
      );
    case 'planting':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Soil pocket, yagogu seed yam, and emerging shoot + dayma slant */}
          <path d="M -16 2 Q 0 5 16 2" strokeWidth="1.3" stroke={secondary} />
          <ellipse
            cx="-2"
            cy="8"
            rx="6.5"
            ry="4.5"
            fill={stroke}
            fillOpacity="0.28"
            strokeWidth="1.5"
          />
          <path d="M -2 3 C -2 -4, -6 -9, -9 -11" strokeWidth="1.6" />
          <path d="M -2 3 C 1 -4, 5 -9, 9 -10" strokeWidth="1.6" />
          <path d="M 9 -14 L 4 9" stroke={secondary} strokeWidth="1.6" />
        </g>
      );
    case 'growing':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Tall kavatam yam stake with counter-clockwise twining taytu vine & cordate leaves */}
          <line x1="0" y1="14" x2="0" y2="-18" stroke={secondary} strokeWidth="1.8" />
          <path
            d="M -4 12 C 6 7, -7 1, 5 -5 C -5 -10, 4 -14, 0 -17"
            strokeWidth="1.7"
          />
          <path
            d="M 5 -5 C 10 -7, 12 -3, 8 0 C 6 -1, 5 -3, 5 -5 Z"
            fill={stroke}
            fillOpacity="0.38"
          />
          <path
            d="M -5 2 C -10 0, -12 4, -8 7 C -6 6, -5 4, -5 2 Z"
            fill={stroke}
            fillOpacity="0.38"
          />
        </g>
      );
    case 'harvest':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Conical kalimomyo yam heap framed by lattice poles */}
          <line x1="-13" y1="11" x2="-4" y2="-15" stroke={secondary} strokeWidth="1.3" />
          <line x1="13" y1="11" x2="4" y2="-15" stroke={secondary} strokeWidth="1.3" />
          <ellipse cx="0" cy="8" rx="9" ry="3.8" fill={stroke} fillOpacity="0.34" />
          <ellipse cx="-4" cy="3" rx="5.5" ry="3" fill={stroke} fillOpacity="0.34" />
          <ellipse cx="4" cy="3" rx="5.5" ry="3" fill={stroke} fillOpacity="0.34" />
          <ellipse cx="0" cy="-3" rx="5" ry="3" fill={stroke} fillOpacity="0.42" />
          <ellipse cx="0" cy="-9" rx="3.4" ry="2.5" fill={stroke} fillOpacity="0.5" />
        </g>
      );
    case 'storage_festive':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Raised bwayma log storehouse silhouette on coral foundation stones */}
          <path d="M -12 -4 L 0 -16 L 12 -4 Z" fill={stroke} fillOpacity="0.25" strokeWidth="1.5" />
          <line x1="-9" y1="-1" x2="9" y2="-1" strokeWidth="1.6" />
          <line x1="-9" y1="3" x2="9" y2="3" strokeWidth="1.6" />
          <line x1="-9" y1="7" x2="9" y2="7" strokeWidth="1.6" />
          <circle cx="-6" cy="11" r="2.2" stroke={secondary} strokeWidth="1.3" />
          <circle cx="6" cy="11" r="2.2" stroke={secondary} strokeWidth="1.3" />
        </g>
      );
  }
}

export function AgriculturalWheelSvg({
  phases,
  activePhaseId,
  activeRhythms,
  onSelectPhase,
}: AgriculturalWheelSvgProps): JSX.Element {
  const uid = useId();
  const sliceRefs = useRef<Array<SVGGElement | null>>([]);
  const count = phases.length;
  const step = 360 / count;
  const activeIndex = Math.max(0, phases.findIndex((phase) => phase.id === activePhaseId));
  const activePhase = phases[activeIndex];

  function handleSliceKeyDown(event: KeyboardEvent<SVGGElement>, index: number) {
    let targetIndex: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        targetIndex = (index + 1) % count;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        targetIndex = (index - 1 + count) % count;
        break;
      case 'Home':
        targetIndex = 0;
        break;
      case 'End':
        targetIndex = count - 1;
        break;
      case 'Enter':
      case ' ':
        targetIndex = index;
        break;
      default:
        return;
    }

    event.preventDefault();
    onSelectPhase(phases[targetIndex].id);
    sliceRefs.current[targetIndex]?.focus();
  }

  return (
    <svg className="ty-wheel-svg" viewBox="0 0 780 780" role="group" aria-label="Kiriwinian agricultural calendar wheel">
      <circle className="ty-wheel-paper" cx={CX} cy={CY} r="376" aria-hidden="true" />
      <circle className="ty-wheel-guide" cx={CX} cy={CY} r="339" aria-hidden="true" />

      <g aria-hidden="true">
        {activeRhythms.map((id) => {
          const { radius, ink } = RHYTHM_META[id];
          return (
            <g key={id} data-rhythm={id} fill={ink}>
              {phases.map((phase, index) => (
                <path
                  key={phase.id}
                  d={describeAnnularSector(CX, CY, radius - 6, radius + 6, index * step + 1.6, (index + 1) * step - 1.6)}
                  opacity={index === activeIndex ? 1 : 0.58}
                />
              ))}
            </g>
          );
        })}
      </g>

      {phases.map((phase, index) => {
        const selected = index === activeIndex;
        const start = index * step + 1.5;
        const end = (index + 1) * step - 1.5;
        const middle = (start + end) / 2;
        const number = polarToCartesian(CX, CY, 265, middle);
        const vignette = polarToCartesian(CX, CY, 345, middle);
        const labelId = `${uid}-phase-${index}`;
        return (
          <g
            key={phase.id}
            className="ty-phase-slice"
            role="button"
            tabIndex={selected ? 0 : -1}
            aria-pressed={selected}
            aria-label={`Phase ${index + 1}: ${phase.kilivila}, ${phase.name}`}
            ref={(element) => { sliceRefs.current[index] = element; }}
            onClick={() => onSelectPhase(phase.id)}
            onKeyDown={(event) => handleSliceKeyDown(event, index)}
          >
            <title>{`${phase.kilivila} – ${phase.name}`}</title>
            <path className="ty-phase-sector" d={describeAnnularSector(CX, CY, 235, 322, start, end)} />
            <g aria-hidden="true" pointerEvents="none">
              <path id={labelId} d={describeReadableLabelArc(CX, CY, 305, start, end)} fill="none" />
              <text className="ty-slice-label" dy={4}>
                <textPath href={`#${labelId}`} startOffset="50%" textAnchor="middle">
                  {phase.kilivila}
                </textPath>
              </text>
              <text className="ty-slice-number" x={number.x} y={number.y} textAnchor="middle" dominantBaseline="central">
                {index + 1}
              </text>
              <g transform={`translate(${vignette.x} ${vignette.y})`}>
                {renderBotanicalGrowthVignette(phase.gardenVisualState, selected)}
              </g>
            </g>
          </g>
        );
      })}

      {activePhase && (
        <g aria-hidden="true" pointerEvents="none">
          <circle className="ty-wheel-center" cx={CX} cy={CY} r="105" />
          <circle className="ty-wheel-guide" cx={CX} cy={CY} r="96" />
          <g transform={`translate(${CX} ${CY - 15}) scale(3.1)`}>
            {renderBotanicalGrowthVignette(activePhase.gardenVisualState, true)}
          </g>
          <text className="ty-wheel-center-label" x={CX} y={CY + 48} textAnchor="middle">
            Phase {activeIndex + 1} of {count}
          </text>
        </g>
      )}
    </svg>
  );
}

import React, { useId, useRef, type JSX, type KeyboardEvent } from 'react';
import type { CalendarPhase, RhythmId } from '../../types/atlas';
import { FieldSketch } from '../illustrations/FieldSketch';
import almanac from '../../assets/garden-year.webp';
import { plates } from '../illustrations/plates';
import vine from '../../assets/yam-vine.webp';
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

function PhaseStudy({ phase }: { phase: CalendarPhase }) {
  const uid = useId();
  // The first panel contains both the standing grove and the cut brush.
  if (phase.id === 'phase-kayaku' || phase.id === 'phase-takaywa-gabugabu') {
    const grove = phase.id === 'phase-kayaku';
    return (
      <g transform={`translate(${CX} ${CY - 19})`}>
        <clipPath id={uid}><circle r="68" /></clipPath>
        <image clipPath={`url(#${uid})`} href={almanac} x={grove ? -823 : -304} y={grove ? -95 : -193} width="1122" height="1402" />
        <circle r="71" fill="none" stroke="#a88441" />
      </g>
    );
  }
  if (phase.id === 'phase-kamkokola-growth') {
    return (
      <svg x={CX - 88} y={CY - 84} width="176" height="136">
        <FieldSketch name="leaves" />
      </svg>
    );
  }
  const study = phase.id === 'phase-vilamalia-milamala' ? 'consumption-feast'
    : phase.id === 'phase-isunapulo' ? 'gift-transfer'
    : VISUAL_STATE_META[phase.gardenVisualState].plate;
  return <image href={plates[study].src} x={CX - 91} y={CY - 91} width="182" height="146" />;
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
      <defs>
        <radialGradient id={`${uid}-parchment`}>
          <stop stopColor="#fffaf0" offset="0" />
          <stop stopColor="#fff8df" offset=".86" />
          <stop stopColor="#eee1b9" offset="1" />
        </radialGradient>
        <clipPath id={`${uid}-lens`}><circle cx={CX} cy={CY} r="102" /></clipPath>
        <g id={`${uid}-sprig`} stroke="#526b36" strokeWidth="1.6" fill="none">
          <path d="M-80 10 Q-47 -14 -3 0 T80 10 M-45 -2 Q-38 13 -18 14 C-4 14 -9 2 -15 7 Q-17 9 -14 10 M30 7 C49 11 60 -13 48 -13 Q41 -11 46 -7" />
          <path fill="#617639" d="M-54 1 Q-76 -2 -78 -9 Q-59 -13 -54 1 M23 6 Q14 18 0 16 Q9 5 23 6" />
          <path fill="#7a8f3a" d="M-23 -4 C-43 -17 -22 -28 4 -16 C-7 -14 -9 2 -23 -4Z M29 6 C20 6 20 -10 37 -17 Q44 -2 29 6" />
          <path stroke="#e2c361" d="M-26 -3 Q-22 -13 -3 -16 M27 7 L36 -14" />
        </g>
      </defs>
      {/* Give the vines the same paper to blend against beyond the rim. */}
      <rect width="100%" height="100%" fill="var(--chalk)" pointerEvents="none" aria-hidden="true" />
      <circle className="ty-wheel-paper" fill={`url(#${uid}-parchment)`} cx={CX} cy={CY} r="376" aria-hidden="true" />
      <g aria-hidden="true" transform={`translate(${CX} ${CY})`}>
        {[113, 122, 230, 330, 370, 382].map(r => <circle key={r} r={r} className="ty-wheel-guide" />)}
        {Array.from({ length: 120 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 3})`} stroke="#9c793d" d={i % 3 ? 'M0 -115v4' : 'M0 -121v10'} />
        ))}
        {phases.map((phase, i) => (
          <use key={phase.id} href={`#${uid}-sprig`} transform={`rotate(${step * i}) translate(0 -352)`}/>
        ))}
      </g>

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
        const vignette = polarToCartesian(CX, CY, 350, middle);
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
                <circle r="21" fill={selected ? '#ffd680' : '#fff8df'} stroke="#a58241" strokeWidth="1.5" />
                <g transform="scale(.86)">{renderBotanicalGrowthVignette(phase.gardenVisualState, selected)}</g>
              </g>
            </g>
          </g>
        );
      })}

      {activePhase && (
        <g aria-hidden="true" pointerEvents="none">
          <circle className="ty-wheel-center" cx={CX} cy={CY} r="105" />
          <g clipPath={`url(#${uid}-lens)`} className="ty-study" key={activePhase.id}>
            <PhaseStudy phase={activePhase} />
          </g>
          <text className="ty-wheel-center-label" x={CX} y={CY + 69} textAnchor="middle">
            Phase {activeIndex + 1} of {count}
          </text>
        </g>
      )}
      <g className="ty-vines" pointerEvents="none" aria-hidden="true">
        <image href={vine} width="245" height="82" transform="translate(-19 158) rotate(-32)" />
        <image href={vine} width="245" height="82" transform="translate(799 622) rotate(148)" />
      </g>
    </svg>
  );
}

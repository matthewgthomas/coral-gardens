import React, { useId, useRef, type JSX } from 'react';
import type { CalendarPhase, RhythmId } from '../../types/atlas';
import {
  estimateRhythmCadence,
  RHYTHM_META,
  RHYTHM_ORDER,
  toRoman,
  VISUAL_STATE_META,
} from './yearMeta';

export interface AgriculturalWheelSvgProps {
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
  endAngle: number
): { d: string; flipped: boolean } {
  const mid = (((startAngle + endAngle) / 2) % 360 + 360) % 360;
  const isLowerHemisphere = mid > 98 && mid < 262;
  const largeArc = Math.abs(endAngle - startAngle) <= 180 ? '0' : '1';

  if (isLowerHemisphere) {
    const pStart = polarToCartesian(cx, cy, radius, endAngle);
    const pEnd = polarToCartesian(cx, cy, radius, startAngle);
    return {
      d: `M ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 0 ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}`,
      flipped: true,
    };
  }

  const pStart = polarToCartesian(cx, cy, radius, startAngle);
  const pEnd = polarToCartesian(cx, cy, radius, endAngle);
  return {
    d: `M ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}`,
    flipped: false,
  };
}

/**
 * Generates an organic continuous inner spiral path showing how the end of one
 * agricultural cycle spirals into the next year's Kayaku garden council.
 */
function describeRenewalSpiral(cx: number, cy: number): string {
  const points: string[] = [];
  const totalSteps = 84;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * 388; // slightly more than 360 deg to show spiral overlap
    const r = 98 + t * 22;
    const pt = polarToCartesian(cx, cy, r, angle);
    points.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`);
  }
  return points.join(' ');
}

function renderBotanicalGrowthVignette(
  state: CalendarPhase['gardenVisualState'],
  isSelected: boolean
): JSX.Element {
  const stroke = isSelected ? '#E8C879' : VISUAL_STATE_META[state].accent;
  const secondary = isSelected ? '#F1E9D6' : '#8FB7AE';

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
  const uid = useId().replace(/:/g, '');
  const sliceRefs = useRef<Array<SVGGElement | null>>([]);

  const count = Math.max(phases.length, 1);
  const stepDeg = 360 / count;
  const gapDeg = 1.5;

  const activeIndex = Math.max(
    0,
    phases.findIndex((p) => p.id === activePhaseId)
  );
  const activePhase = phases[activeIndex] ?? phases[0];

  const handleSliceKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    index: number
  ) => {
    let targetIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = count - 1;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectPhase(phases[index].id);
      return;
    }

    if (targetIndex !== null && phases[targetIndex]) {
      event.preventDefault();
      onSelectPhase(phases[targetIndex].id);
      sliceRefs.current[targetIndex]?.focus();
    }
  };

  const spiralPath = describeRenewalSpiral(CX, CY);
  const spiralEnd = polarToCartesian(CX, CY, 120, 28);

  return (
    <div className="ty-wheel-stage">
      <svg
        className="ty-wheel-svg"
        viewBox="0 0 780 780"
        role="group"
        aria-label="Interactive Kiriwinian agricultural calendar wheel with five concentric temporal rhythm rings"
      >
        <defs>
          <radialGradient id={`${uid}-lagoon-bg`} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#173D42" />
            <stop offset="68%" stopColor="#102E32" />
            <stop offset="100%" stopColor="#0A1F22" />
          </radialGradient>

          <radialGradient id={`${uid}-center-medallion`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#FAF5E8" />
            <stop offset="100%" stopColor="#EAE0C8" />
          </radialGradient>

          <filter id={`${uid}-active-glow`} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="5" floodColor="#E8C879" floodOpacity="0.38" />
          </filter>

          {/* Curved text paths for each phase wedge */}
          {phases.map((phase, index) => {
            const startAngle = index * stepDeg + gapDeg + 2.2;
            const endAngle = (index + 1) * stepDeg - gapDeg - 2.2;
            const titleArc = describeReadableLabelArc(
              CX,
              CY,
              286,
              startAngle,
              endAngle
            );
            const subArc = describeReadableLabelArc(
              CX,
              CY,
              257,
              startAngle,
              endAngle
            );
            return (
              <React.Fragment key={phase.id}>
                <path id={`${uid}-title-arc-${index}`} d={titleArc.d} />
                <path id={`${uid}-sub-arc-${index}`} d={subArc.d} />
              </React.Fragment>
            );
          })}

          {/* Ecological season arc labels along outer perimeter */}
          <path
            id={`${uid}-eco-top`}
            d={describeReadableLabelArc(CX, CY, 374, -45, 45).d}
          />
          <path
            id={`${uid}-eco-right`}
            d={describeReadableLabelArc(CX, CY, 374, 52, 135).d}
          />
          <path
            id={`${uid}-eco-bottom`}
            d={describeReadableLabelArc(CX, CY, 374, 142, 228).d}
          />
          <path
            id={`${uid}-eco-left`}
            d={describeReadableLabelArc(CX, CY, 374, 236, 308).d}
          />
        </defs>

        {/* Outer botanical dial plate */}
        <circle
          cx={CX}
          cy={CY}
          r="384"
          fill={`url(#${uid}-lagoon-bg)`}
          stroke="#2E565B"
          strokeWidth="1.5"
        />
        <circle
          cx={CX}
          cy={CY}
          r="364"
          fill="none"
          stroke="#54B9B2"
          strokeOpacity="0.22"
          strokeDasharray="3 5"
        />
        <circle
          cx={CX}
          cy={CY}
          r="322"
          fill="none"
          stroke="#F1E9D6"
          strokeOpacity="0.2"
          strokeWidth="1"
        />

        {/* Ecological perimeter orientation cues (non-Western seasonal markers) */}
        <g className="ty-wheel-perimeter-notes" aria-hidden="true">
          <text dy="3">
            <textPath href={`#${uid}-eco-top`} startOffset="50%" textAnchor="middle">
              GARDEN COUNCIL · DRYING SCRUB
            </textPath>
          </text>
          <text dy="3">
            <textPath href={`#${uid}-eco-right`} startOffset="50%" textAnchor="middle">
              MONSOON RAINS · VINE ASCENT
            </textPath>
          </text>
          <text dy="3">
            <textPath href={`#${uid}-eco-bottom`} startOffset="50%" textAnchor="middle">
              TRADE WINDS · MATURE TUBERS
            </textPath>
          </text>
          <text dy="3">
            <textPath href={`#${uid}-eco-left`} startOffset="50%" textAnchor="middle">
              BWAYMA FULLNESS · MILAMALA MOON
            </textPath>
          </text>
        </g>

        {/* Outer Botanical Growth Halo (vignettes positioned at midpoint of each slice) */}
        <g className="ty-botanical-halo" aria-hidden="true">
          {phases.map((phase, index) => {
            const midAngle = index * stepDeg + stepDeg / 2;
            const pos = polarToCartesian(CX, CY, 344, midAngle);
            const isSelected = phase.id === activePhase?.id;
            return (
              <g
                key={`halo-${phase.id}`}
                transform={`translate(${pos.x.toFixed(2)}, ${pos.y.toFixed(2)})`}
                className={
                  isSelected
                    ? 'ty-halo-vignette ty-halo-vignette--active'
                    : 'ty-halo-vignette'
                }
              >
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? 21 : 18}
                  fill={isSelected ? 'rgba(232, 200, 121, 0.16)' : 'rgba(16, 46, 50, 0.72)'}
                  stroke={isSelected ? '#E8C879' : 'rgba(182, 203, 135, 0.35)'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                {renderBotanicalGrowthVignette(phase.gardenVisualState, isSelected)}
              </g>
            );
          })}
        </g>

        {/* Five Concentric Temporal Rhythm Rings */}
        <g className="ty-rhythm-rings" aria-hidden="true">
          {RHYTHM_ORDER.map((rhythmId) => {
            const meta = RHYTHM_META[rhythmId];
            const isToggled = activeRhythms.includes(rhythmId);
            return (
              <g
                key={rhythmId}
                className={
                  isToggled ? 'ty-rhythm-ring ty-rhythm-ring--on' : 'ty-rhythm-ring ty-rhythm-ring--off'
                }
              >
                {/* Faint guide track */}
                <circle
                  cx={CX}
                  cy={CY}
                  r={(meta.ringOuter + meta.ringInner) / 2}
                  fill="none"
                  stroke={meta.stroke}
                  strokeOpacity={isToggled ? 0.16 : 0.05}
                  strokeWidth={meta.ringOuter - meta.ringInner}
                />

                {isToggled &&
                  phases.map((phase, index) => {
                    const isSelected = phase.id === activePhase?.id;
                    const cadence = estimateRhythmCadence(phase.rhythms[rhythmId]);
                    const thickness =
                      (meta.ringOuter - meta.ringInner) * (0.48 + 0.52 * cadence);
                    const rMid = (meta.ringOuter + meta.ringInner) / 2;
                    const rIn = rMid - thickness / 2;
                    const rOut = rMid + thickness / 2;
                    const startA = index * stepDeg + gapDeg + 0.6;
                    const endA = (index + 1) * stepDeg - gapDeg - 0.6;

                    return (
                      <path
                        key={`${rhythmId}-${phase.id}`}
                        d={describeAnnularSector(CX, CY, rIn, rOut, startA, endA)}
                        fill={meta.stroke}
                        fillOpacity={isSelected ? 0.95 : 0.24 + 0.44 * cadence}
                        stroke={isSelected ? '#FAF5E8' : 'none'}
                        strokeWidth={isSelected ? 1 : 0}
                      />
                    );
                  })}
              </g>
            );
          })}
        </g>

        {/* Interactive Phase Wedges */}
        <g className="ty-phase-wedges">
          {phases.map((phase, index) => {
            const isSelected = phase.id === activePhase?.id;
            const startAngle = index * stepDeg + gapDeg;
            const endAngle = (index + 1) * stepDeg - gapDeg;
            const outerR = isSelected ? 324 : 316;
            const innerR = 226;
            const stateMeta = VISUAL_STATE_META[phase.gardenVisualState];
            const midAngle = (startAngle + endAngle) / 2;
            const romanPos = polarToCartesian(CX, CY, 240, midAngle);
            const activeSpokeInner = polarToCartesian(CX, CY, 102, midAngle);
            const activeSpokeOuter = polarToCartesian(CX, CY, 226, midAngle);

            const shortKilivila =
              phase.kilivila.length > 18
                ? `${phase.kilivila.slice(0, 17)}…`
                : phase.kilivila;
            const shortEnglish =
              phase.name.length > 21 ? `${phase.name.slice(0, 20)}…` : phase.name;

            return (
              <g
                key={phase.id}
                ref={(el) => {
                  sliceRefs.current[index] = el;
                }}
                className={
                  isSelected ? 'ty-phase-slice ty-phase-slice--active' : 'ty-phase-slice'
                }
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Phase ${phase.order}: ${phase.kilivila} — ${phase.name} (${phase.seasonLabel})`}
                onClick={() => onSelectPhase(phase.id)}
                onKeyDown={(e) => handleSliceKeyDown(e, index)}
                filter={isSelected ? `url(#${uid}-active-glow)` : undefined}
              >
                {isSelected && (
                  <line
                    x1={activeSpokeInner.x}
                    y1={activeSpokeInner.y}
                    x2={activeSpokeOuter.x}
                    y2={activeSpokeOuter.y}
                    stroke="#E8C879"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                    aria-hidden="true"
                  />
                )}

                <path
                  d={describeAnnularSector(CX, CY, innerR, outerR, startAngle, endAngle)}
                  fill={isSelected ? stateMeta.wedgeActiveFill : stateMeta.wedgeFill}
                  stroke={isSelected ? '#E8C879' : stateMeta.accent}
                  strokeOpacity={isSelected ? 1 : 0.55}
                  strokeWidth={isSelected ? 2.4 : 1.2}
                />

                {/* Accent outer rim along each wedge */}
                <path
                  d={describeAnnularSector(
                    CX,
                    CY,
                    outerR - 5,
                    outerR,
                    startAngle,
                    endAngle
                  )}
                  fill={isSelected ? '#E8C879' : stateMeta.accent}
                  fillOpacity={isSelected ? 0.95 : 0.65}
                  aria-hidden="true"
                />

                {/* Roman numeral badge near inner rim */}
                <text
                  x={romanPos.x}
                  y={romanPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="ty-slice-roman"
                  fill={isSelected ? '#E8C879' : '#B6CB87'}
                  aria-hidden="true"
                >
                  {toRoman(phase.order)}
                </text>

                {/* Upright curved Kilivila title */}
                <text className="ty-slice-kilivila" aria-hidden="true">
                  <textPath
                    href={`#${uid}-title-arc-${index}`}
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    {shortKilivila}
                  </textPath>
                </text>

                {/* Upright curved English subtitle */}
                <text className="ty-slice-name" aria-hidden="true">
                  <textPath
                    href={`#${uid}-sub-arc-${index}`}
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    {shortEnglish}
                  </textPath>
                </text>
              </g>
            );
          })}
        </g>

        {/* Inner continuous renewal spiral */}
        <g className="ty-renewal-spiral" aria-hidden="true">
          <path
            d={spiralPath}
            fill="none"
            stroke="#E8C879"
            strokeOpacity="0.58"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <circle cx={spiralEnd.x} cy={spiralEnd.y} r="3.4" fill="#DD826D" />
        </g>

        {/* Central Limestone Medallion */}
        {activePhase && (
          <g className="ty-center-medallion" aria-hidden="true">
            <circle
              cx={CX}
              cy={CY}
              r="95"
              fill={`url(#${uid}-center-medallion)`}
              stroke="#E8C879"
              strokeWidth="2.2"
            />
            <circle
              cx={CX}
              cy={CY}
              r="88"
              fill="none"
              stroke="#795648"
              strokeOpacity="0.35"
              strokeWidth="1"
            />

            <text
              x={CX}
              y={CY - 46}
              textAnchor="middle"
              className="ty-medallion-step"
              fill="#4A352C"
            >
              PHASE {toRoman(activePhase.order)} OF {toRoman(count)}
            </text>

            <text
              x={CX}
              y={CY - 14}
              textAnchor="middle"
              className="ty-medallion-kilivila"
              fill="#102E32"
            >
              {activePhase.kilivila.length > 16
                ? `${activePhase.kilivila.slice(0, 15)}…`
                : activePhase.kilivila}
            </text>

            <text
              x={CX}
              y={CY + 12}
              textAnchor="middle"
              className="ty-medallion-name"
              fill="#2B4649"
            >
              {activePhase.name.length > 24
                ? `${activePhase.name.slice(0, 23)}…`
                : activePhase.name}
            </text>

            <line
              x1={CX - 42}
              y1={CY + 26}
              x2={CX + 42}
              y2={CY + 26}
              stroke="#795648"
              strokeOpacity="0.3"
              strokeWidth="1"
            />

            <text
              x={CX}
              y={CY + 44}
              textAnchor="middle"
              className="ty-medallion-season"
              fill="#5C430E"
            >
              {activePhase.seasonLabel.length > 26
                ? `${activePhase.seasonLabel.slice(0, 25)}…`
                : activePhase.seasonLabel}
            </text>

            <text
              x={CX}
              y={CY + 63}
              textAnchor="middle"
              className="ty-medallion-rhythm-count"
              fill="#175450"
            >
              {activeRhythms.length} of 5 rhythms shown
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

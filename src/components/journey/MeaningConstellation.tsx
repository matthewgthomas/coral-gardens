import { useId, type JSX } from 'react';
import type { JourneyStage } from '../../types/atlas';

export interface MeaningConstellationProps {
  stages: JourneyStage[];
  activeStep: number;
  onSelectStage: (stage: JourneyStage) => void;
}

interface MeaningFacet {
  step: number;
  dimension: string;
  shortNote: string;
  angleDeg: number;
  radius: number;
  color: string;
}

const MEANING_FACETS: MeaningFacet[] = [
  {
    step: 1,
    dimension: 'Botanical & Material',
    shortNote: 'Living yagogu seed tuber & variety',
    angleDeg: -90,
    radius: 88,
    color: '#527B50',
  },
  {
    step: 2,
    dimension: 'Legal & Territorial',
    shortNote: 'Dala matrilineal title & baleko plot',
    angleDeg: -38,
    radius: 90,
    color: '#54B9B2',
  },
  {
    step: 3,
    dimension: 'Labour & Ritual',
    shortNote: 'Skilled tending & towosi speech',
    angleDeg: 14,
    radius: 90,
    color: '#C89B3C',
  },
  {
    step: 4,
    dimension: 'Civic & Aesthetic',
    shortNote: 'Kalimomyo display & public scrutiny',
    angleDeg: 66,
    radius: 88,
    color: '#DD826D',
  },
  {
    step: 5,
    dimension: 'Kinship & Affinal',
    shortNote: "Urigubu gift to sister's household",
    angleDeg: 118,
    radius: 88,
    color: '#B85C47',
  },
  {
    step: 6,
    dimension: 'Political Prestige',
    shortNote: 'Bwayma visibility & chiefly authority',
    angleDeg: 170,
    radius: 90,
    color: '#242C4B',
  },
  {
    step: 7,
    dimension: 'Regeneration & Critique',
    shortNote: 'Sagali, doba wealth & seed return',
    angleDeg: 222,
    radius: 90,
    color: '#795648',
  },
];

const CX = 245;
const CY = 160;

function facetCoords(facet: MeaningFacet) {
  const rad = (facet.angleDeg * Math.PI) / 180;
  return {
    x: CX + facet.radius * Math.cos(rad),
    y: CY + facet.radius * Math.sin(rad),
  };
}

export function MeaningConstellation({
  stages,
  activeStep,
  onSelectStage,
}: MeaningConstellationProps): JSX.Element {
  const uid = useId().replace(/:/g, '');
  const activeFacet =
    MEANING_FACETS.find((f) => f.step === activeStep) ?? MEANING_FACETS[0];

  return (
    <aside
      className="yj-constellation-card"
      aria-labelledby="yj-constellation-heading"
    >
      <div className="yj-constellation-header">
        <div>
          <span className="yj-constellation-eyebrow">
            Accumulating Social Reality
          </span>
          <h2 id="yj-constellation-heading" className="yj-constellation-title">
            Meaning Constellation ({activeStep} of 7 Layers Active)
          </h2>
        </div>
      </div>

      <svg
        className="yj-constellation-svg"
        viewBox="0 0 490 320"
        role="group"
        aria-label={`Constellation showing ${activeStep} of 7 social meanings accumulated around a single yam`}
      >
        <defs>
          <radialGradient id={`${uid}-core-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8C879" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E8C879" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle concentric growth rings */}
        <circle
          cx={CX}
          cy={CY}
          r={48 + activeStep * 8}
          fill={`url(#${uid}-core-glow)`}
          aria-hidden="true"
        />
        <circle
          cx={CX}
          cy={CY}
          r="58"
          fill="none"
          stroke="#795648"
          strokeOpacity="0.16"
          strokeDasharray="3 4"
        />
        <circle
          cx={CX}
          cy={CY}
          r="89"
          fill="none"
          stroke="#102E32"
          strokeOpacity="0.14"
        />

        {/* Inter-facet coral ring chords connecting already-revealed meanings */}
        <g aria-hidden="true">
          {MEANING_FACETS.map((facet, idx) => {
            if (facet.step > activeStep || idx === 0) return null;
            const prev = MEANING_FACETS[idx - 1];
            const p1 = facetCoords(prev);
            const p2 = facetCoords(facet);
            return (
              <path
                key={`chord-${facet.step}`}
                d={`M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${CX} ${CY} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`}
                fill="none"
                stroke={facet.color}
                strokeOpacity="0.28"
                strokeWidth="1.4"
              />
            );
          })}
          {activeStep >= 7 && (
            <path
              d={`M ${facetCoords(MEANING_FACETS[6]).x.toFixed(1)} ${facetCoords(
                MEANING_FACETS[6]
              ).y.toFixed(1)} Q ${CX} ${CY - 28} ${facetCoords(
                MEANING_FACETS[0]
              ).x.toFixed(1)} ${facetCoords(MEANING_FACETS[0]).y.toFixed(1)}`}
              fill="none"
              stroke="#527B50"
              strokeOpacity="0.42"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}
        </g>

        {/* Organic root filaments radiating from the central yam to each facet */}
        {MEANING_FACETS.map((facet) => {
          const pos = facetCoords(facet);
          const isRevealed = facet.step <= activeStep;
          const isCurrent = facet.step === activeStep;
          const ctrlX = (CX + pos.x) / 2 + (pos.y - CY) * 0.16;
          const ctrlY = (CY + pos.y) / 2 - (pos.x - CX) * 0.16;
          const matchingStage = stages.find((s) => s.step === facet.step);

          const labelAnchor =
            Math.abs(pos.x - CX) < 22
              ? 'middle'
              : pos.x > CX
              ? 'start'
              : 'end';
          const labelOffsetX =
            labelAnchor === 'middle' ? 0 : labelAnchor === 'start' ? 14 : -14;
          const labelOffsetY =
            pos.y < CY - 68 ? -14 : pos.y > CY + 68 ? 19 : 4;

          return (
            <g key={facet.step}>
              <path
                d={`M ${CX} ${CY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${pos.x.toFixed(1)} ${pos.y.toFixed(1)}`}
                fill="none"
                stroke={isRevealed ? facet.color : '#795648'}
                strokeOpacity={isCurrent ? 0.95 : isRevealed ? 0.65 : 0.2}
                strokeWidth={isCurrent ? 2.6 : isRevealed ? 1.8 : 1}
                strokeDasharray={isRevealed ? undefined : '3 4'}
                aria-hidden="true"
              />

              <g
                className={
                  isRevealed
                    ? 'yj-facet-node yj-facet-node--active'
                    : 'yj-facet-node yj-facet-node--latent'
                }
                role="button"
                tabIndex={0}
                aria-label={`Stage ${facet.step} meaning: ${facet.dimension} — ${facet.shortNote}`}
                aria-pressed={isCurrent}
                onClick={() => {
                  if (matchingStage) onSelectStage(matchingStage);
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && matchingStage) {
                    e.preventDefault();
                    onSelectStage(matchingStage);
                  }
                }}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="20"
                  fill="transparent"
                  aria-hidden="true"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isCurrent ? 12 : isRevealed ? 9.5 : 7}
                  fill={isRevealed ? facet.color : '#FAF6EB'}
                  stroke={isCurrent ? '#102E32' : facet.color}
                  strokeWidth={isCurrent ? 2.4 : 1.4}
                  strokeDasharray={isRevealed ? undefined : '2 2'}
                />
                <text
                  x={pos.x}
                  y={pos.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="yj-facet-num"
                  fill={isRevealed ? '#FAF6EB' : '#4A352C'}
                  aria-hidden="true"
                >
                  {facet.step}
                </text>
                <text
                  x={pos.x + labelOffsetX}
                  y={pos.y + labelOffsetY}
                  textAnchor={labelAnchor}
                  className={
                    isCurrent
                      ? 'yj-facet-label yj-facet-label--current'
                      : isRevealed
                      ? 'yj-facet-label'
                      : 'yj-facet-label yj-facet-label--latent'
                  }
                  aria-hidden="true"
                >
                  {facet.dimension}
                </text>
              </g>
            </g>
          );
        })}

        {/* Central Taytu Tuber Node */}
        <g aria-hidden="true">
          <circle
            cx={CX}
            cy={CY}
            r="28"
            fill="#102E32"
            stroke="#E8C879"
            strokeWidth="2.2"
          />
          <ellipse
            cx={CX}
            cy={CY - 3}
            rx="11"
            ry="7.5"
            fill="#DD826D"
            stroke="#FAF6EB"
            strokeWidth="1.2"
          />
          <path
            d={`M ${CX} ${CY - 11} C ${CX - 3} ${CY - 17}, ${CX + 4} ${CY - 18}, ${CX + 2} ${CY - 21}`}
            fill="none"
            stroke="#B6CB87"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x={CX}
            y={CY + 14}
            textAnchor="middle"
            className="yj-core-label"
            fill="#FAF6EB"
          >
            taytu
          </text>
        </g>
      </svg>

      <p className="yj-constellation-caption">
        <strong>Stage {activeFacet.step} layer added:</strong>{' '}
        {activeFacet.dimension} — {activeFacet.shortNote}. Select any numbered
        node to jump directly to that stage of meaning.
      </p>
    </aside>
  );
}

import { useId, type JSX } from 'react';
import type { JourneyBranch, JourneyStage } from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';

export interface JourneyStageSceneProps {
  stage: JourneyStage;
  activePromptIndex: number;
  activeBranchIndex: number | 'compare';
  onSelectPrompt: (index: number) => void;
  onSelectBranch?: (index: number) => void;
}

const STAGE_PIN_COORDS: Record<number, Array<[number, number]>> = {
  1: [
    [255, 255],
    [400, 148],
    [150, 330],
  ],
  2: [
    [290, 215],
    [138, 175],
    [445, 275],
  ],
  3: [
    [255, 165],
    [352, 222],
    [255, 315],
  ],
  4: [
    [285, 215],
    [142, 285],
    [438, 290],
  ],
  5: [
    [135, 232],
    [455, 138],
    [455, 330],
  ],
  6: [
    [295, 212],
    [295, 326],
    [155, 265],
  ],
  7: [
    [168, 200],
    [390, 198],
    [282, 328],
  ],
};

function renderStageDiagram(
  step: number,
  branches: JourneyBranch[] | undefined,
  activeBranchIndex: number | 'compare',
  onSelectBranch?: (index: number) => void
): JSX.Element {
  switch (step) {
    case 1:
      return (
        <g aria-hidden="true">
          {/* Sky & ground horizon */}
          <path d="M 36 185 Q 260 176 530 186" stroke="#795648" strokeWidth="2.2" fill="none" />
          {/* Subterranean humus pocket */}
          <path
            d="M 36 186 Q 260 176 530 186 L 530 318 Q 280 332 36 314 Z"
            fill="#795648"
            fillOpacity="0.16"
          />
          {/* Porous rayboag coral-limestone bedrock */}
          <path
            d="M 36 314 Q 280 332 530 318 L 530 388 L 36 388 Z"
            fill="#D8CDB6"
            fillOpacity="0.65"
          />
          <g stroke="#795648" strokeOpacity="0.45" fill="none">
            <ellipse cx="115" cy="350" rx="34" ry="12" />
            <ellipse cx="265" cy="360" rx="44" ry="14" />
            <ellipse cx="425" cy="352" rx="38" ry="12" />
          </g>

          {/* Woven selection basket (peta) above soil */}
          <path
            d="M 358 142 C 365 176, 435 176, 442 142 Z"
            fill="#C99A7E"
            fillOpacity="0.45"
            stroke="#4A352C"
            strokeWidth="1.8"
          />
          <ellipse cx="386" cy="142" rx="13" ry="7.5" fill="#DD826D" stroke="#4A352C" strokeWidth="1.3" />
          <ellipse cx="412" cy="141" rx="14" ry="8" fill="#B86B58" stroke="#4A352C" strokeWidth="1.3" />
          <text x="400" y="122" textAnchor="middle" className="yj-scene-anno">
            Selected yagogu seed basket
          </text>

          {/* Central yagogu seed yam in humus pocket */}
          <ellipse
            cx="255"
            cy="256"
            rx="54"
            ry="34"
            fill="#C98A6B"
            fillOpacity="0.42"
            stroke="#4A352C"
            strokeWidth="2.2"
          />
          {/* Fine root filaments */}
          <g stroke="#4A352C" strokeWidth="1.3" fill="none" strokeLinecap="round">
            <path d="M 205 266 C 180 278, 166 296, 152 315" />
            <path d="M 228 286 C 218 304, 206 320, 198 336" />
            <path d="M 278 286 C 288 304, 304 318, 316 334" />
            <path d="M 304 264 C 328 276, 344 290, 356 308" />
          </g>
          {/* Emerging pale apical sprout */}
          <path
            d="M 255 222 C 252 198, 258 176, 254 154"
            stroke="#527B50"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 254 156 C 242 146, 234 154, 244 164 M 254 156 C 266 146, 274 154, 264 164"
            fill="#B6CB87"
            stroke="#2E4C2B"
            strokeWidth="1.4"
          />
          <text x="92" y="212" className="yj-scene-anno">
            Dark humus pocket (galaluwa)
          </text>
          <text x="92" y="376" className="yj-scene-anno">
            Coral-limestone shelf (rayboag)
          </text>
        </g>
      );

    case 2:
      return (
        <g aria-hidden="true">
          {/* Fallow bush backdrop (odila) */}
          <text x="58" y="106" className="yj-scene-anno">
            Fallow odila bush &amp; footpath
          </text>
          <path
            d="M 46 124 C 78 134, 96 156, 126 176"
            stroke="#795648"
            strokeWidth="2"
            strokeDasharray="4 4"
            fill="none"
          />

          {/* Oblique consecrated buyagu enclosure bounded by kali fence */}
          <polygon
            points="135,132 455,118 505,342 98,356"
            fill="#B6CB87"
            fillOpacity="0.2"
            stroke="#4A352C"
            strokeWidth="2.8"
          />
          {/* Kali fence palings along top & left */}
          {Array.from({ length: 15 }).map((_, i) => {
            const x = 148 + i * 20.5;
            return (
              <line
                key={`fence-${i}`}
                x1={x}
                y1={131 - i * 0.9}
                x2={x}
                y2={116 - i * 0.9}
                stroke="#4A352C"
                strokeWidth="1.7"
              />
            );
          })}

          {/* Tukulumwala stone boundary rows dividing baleko into gubwatala squares */}
          <g stroke="#5C4A3E" strokeWidth="1.6" strokeDasharray="6 3">
            <line x1="242" y1="127" x2="232" y2="351" />
            <line x1="348" y1="122" x2="368" y2="346" />
            <line x1="118" y1="205" x2="474" y2="192" />
            <line x1="108" y1="280" x2="490" y2="268" />
          </g>

          {/* Highlighted allocated baleko plot */}
          <polygon
            points="238,201 356,196 362,272 235,276"
            fill="#54B9B2"
            fillOpacity="0.26"
            stroke="#102E32"
            strokeWidth="2.2"
          />
          <text x="298" y="241" textAnchor="middle" className="yj-scene-label-strong">
            baleko plot
          </text>

          {/* Four Kamkokola corner structures */}
          {[
            [135, 132],
            [455, 118],
            [505, 342],
            [98, 356],
          ].map(([kx, ky], idx) => (
            <g key={`kam-${idx}`} transform={`translate(${kx}, ${ky})`}>
              <line x1="0" y1="8" x2="0" y2="-24" stroke="#242C4B" strokeWidth="2.6" />
              <line x1="-12" y1="8" x2="0" y2="-18" stroke="#795648" strokeWidth="1.6" />
              <line x1="12" y1="8" x2="0" y2="-18" stroke="#795648" strokeWidth="1.6" />
              <circle cx="0" cy="-24" r="3" fill="#E8C879" stroke="#102E32" strokeWidth="1" />
            </g>
          ))}
          <text x="455" y="92" textAnchor="middle" className="yj-scene-anno">
            kamkokola corner post
          </text>
          <text x="295" y="378" textAnchor="middle" className="yj-scene-anno">
            tukulumwala stone boundary rows &amp; gubwatala squares
          </text>
        </g>
      );

    case 3:
      return (
        <g aria-hidden="true">
          {/* Soil horizon & weeded pwakova mound */}
          <path
            d="M 42 268 L 175 268 Q 255 226 335 268 L 535 268"
            fill="#795648"
            fillOpacity="0.2"
            stroke="#4A352C"
            strokeWidth="2.2"
          />
          <rect
            x="42"
            y="268"
            width="493"
            height="118"
            fill="#795648"
            fillOpacity="0.16"
          />

          {/* Tall kavatam vine pole */}
          <line
            x1="255"
            y1="304"
            x2="255"
            y2="72"
            stroke="#4A352C"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Counter-clockwise twining taytu vine ascending kavatam */}
          <path
            d="M 255 248 C 282 232, 228 206, 280 182 C 228 158, 280 132, 245 108 C 264 95, 255 84, 255 76"
            fill="none"
            stroke="#3B6839"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Heart-shaped cordate taytu leaves */}
          {[
            [282, 182, 1],
            [230, 160, -1],
            [276, 134, 1],
            [232, 210, -1],
          ].map(([lx, ly, dir], i) => (
            <path
              key={`leaf-${i}`}
              d={`M ${lx} ${ly} C ${lx + dir * 20} ${ly - 14}, ${lx + dir * 28} ${ly + 8}, ${
                lx + dir * 8
              } ${ly + 16} C ${lx + dir * 2} ${ly + 12}, ${lx} ${ly + 5}, ${lx} ${ly} Z`}
              fill="#527B50"
              fillOpacity="0.82"
              stroke="#102E32"
              strokeWidth="1.2"
            />
          ))}

          {/* Slanted dayma digging stick */}
          <line
            x1="382"
            y1="118"
            x2="328"
            y2="294"
            stroke="#5C3D2E"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <text x="415" y="152" className="yj-scene-anno">
            dayma digging stick
          </text>

          {/* Expanding underground tubers */}
          <ellipse cx="238" cy="318" rx="22" ry="15" fill="#DD826D" fillOpacity="0.6" stroke="#4A352C" strokeWidth="1.6" />
          <ellipse cx="274" cy="324" rx="25" ry="17" fill="#DD826D" fillOpacity="0.72" stroke="#4A352C" strokeWidth="1.6" />
          <ellipse cx="255" cy="342" rx="19" ry="13" fill="#C98A6B" fillOpacity="0.65" stroke="#4A352C" strokeWidth="1.5" />

          {/* Documented towosi ritual sequence arc */}
          <path
            d="M 118 228 C 128 118, 200 84, 246 82"
            fill="none"
            stroke="#C89B3C"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text x="72" y="132" className="yj-scene-anno">
            Documented towosi rites
          </text>
          <text x="72" y="147" className="yj-scene-anno">
            pacing cultivation stages
          </text>
        </g>
      );

    case 4:
      return (
        <g aria-hidden="true">
          {/* Swept display ground */}
          <ellipse
            cx="285"
            cy="332"
            rx="225"
            ry="42"
            fill="#D8CDB6"
            fillOpacity="0.65"
            stroke="#795648"
            strokeWidth="1.5"
          />

          {/* Central conical kalimomyo yam bower */}
          <g stroke="#4A352C" strokeWidth="2">
            <line x1="205" y1="322" x2="262" y2="112" />
            <line x1="365" y1="322" x2="308" y2="112" />
            <line x1="232" y1="326" x2="274" y2="112" />
            <line x1="338" y1="326" x2="296" y2="112" />
          </g>
          {/* Graded taytu heap layers inside kalimomyo */}
          {[
            [285, 308, 66, 16],
            [285, 282, 56, 15],
            [285, 256, 46, 14],
            [285, 231, 37, 13],
            [285, 207, 28, 12],
            [285, 184, 20, 10],
          ].map(([cx, cy, rx, ry], idx) => (
            <ellipse
              key={`heap-${idx}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={idx % 2 === 0 ? '#DD826D' : '#C98A6B'}
              fillOpacity="0.82"
              stroke="#4A352C"
              strokeWidth="1.5"
            />
          ))}
          <text x="285" y="98" textAnchor="middle" className="yj-scene-label-strong">
            kalimomyo conical urigubu heap
          </text>

          {/* Left subsidiary heap: taytumwala household yams */}
          <ellipse cx="132" cy="316" rx="40" ry="13" fill="#B6CB87" fillOpacity="0.65" stroke="#4A352C" strokeWidth="1.5" />
          <ellipse cx="132" cy="301" rx="28" ry="11" fill="#B6CB87" fillOpacity="0.78" stroke="#4A352C" strokeWidth="1.5" />
          <text x="132" y="352" textAnchor="middle" className="yj-scene-anno">
            taytumwala (household share)
          </text>

          {/* Right subsidiary heap: yagogu seed tubers */}
          <ellipse cx="442" cy="316" rx="36" ry="12" fill="#E8C879" fillOpacity="0.68" stroke="#4A352C" strokeWidth="1.5" />
          <ellipse cx="442" cy="302" rx="24" ry="10" fill="#E8C879" fillOpacity="0.85" stroke="#4A352C" strokeWidth="1.5" />
          <text x="442" y="352" textAnchor="middle" className="yj-scene-anno">
            yagogu (saved seed tubers)
          </text>
        </g>
      );

    case 5: {
      const showAll = activeBranchIndex === 'compare';
      const b0Active = showAll || activeBranchIndex === 0;
      const b1Active = showAll || activeBranchIndex === 1;
      const b2Active = showAll || activeBranchIndex === 2;

      const label0 = branches?.[0]?.kilivila ?? "Sister's household (urigubu)";
      const label1 = branches?.[1]?.kilivila ?? 'Chiefly tribute (guyau)';
      const label2 = branches?.[2]?.kilivila ?? 'Household & seed (taytumwala)';

      return (
        <g>
          {/* Origin: Harvested garden heap */}
          <g aria-hidden="true">
            <circle cx="118" cy="232" r="46" fill="#FAF6EB" stroke="#4A352C" strokeWidth="2" />
            <ellipse cx="118" cy="240" rx="28" ry="11" fill="#DD826D" stroke="#4A352C" strokeWidth="1.4" />
            <ellipse cx="118" cy="226" rx="20" ry="9" fill="#C98A6B" stroke="#4A352C" strokeWidth="1.4" />
            <ellipse cx="118" cy="214" rx="12" ry="7" fill="#E8C879" stroke="#4A352C" strokeWidth="1.4" />
            <text x="118" y="294" textAnchor="middle" className="yj-scene-label-strong">
              Harvested plot
            </text>
          </g>

          {/* Pathway 1: Matrilineal Urigubu to Sister's Household */}
          <path
            d="M 164 216 C 245 152, 318 134, 396 134"
            fill="none"
            stroke={b0Active ? '#DD826D' : '#795648'}
            strokeOpacity={b0Active ? 0.98 : 0.28}
            strokeWidth={b0Active ? 4 : 1.8}
            strokeDasharray={b0Active ? undefined : '5 4'}
            className={b0Active ? 'yj-branch-flow-active' : undefined}
            aria-hidden="true"
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select transfer pathway 1: ${branches?.[0]?.title ?? label0}`}
            className="yj-scene-branch-node"
            onClick={() => onSelectBranch?.(0)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectBranch?.(0);
              }
            }}
          >
            <rect
              x="396"
              y="102"
              width="148"
              height="64"
              rx="10"
              fill={b0Active ? '#102E32' : '#FAF6EB'}
              stroke={b0Active ? '#DD826D' : '#795648'}
              strokeWidth={b0Active ? 2.4 : 1.3}
            />
            <text
              x="470"
              y="129"
              textAnchor="middle"
              className="yj-branch-box-title"
              fill={b0Active ? '#FAF6EB' : '#102E32'}
            >
              1. Sister&rsquo;s Household
            </text>
            <text
              x="470"
              y="149"
              textAnchor="middle"
              className="yj-branch-box-sub"
              fill={b0Active ? '#E8C879' : '#4A352C'}
            >
              {label0.length > 22 ? `${label0.slice(0, 21)}…` : label0}
            </text>
          </g>

          {/* Pathway 2: Chiefly Tribute in Omarakana */}
          <path
            d="M 164 232 C 248 232, 318 232, 396 232"
            fill="none"
            stroke={b1Active ? '#242C4B' : '#795648'}
            strokeOpacity={b1Active ? 0.96 : 0.28}
            strokeWidth={b1Active ? 4 : 1.8}
            strokeDasharray={b1Active ? undefined : '5 4'}
            aria-hidden="true"
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select transfer pathway 2: ${branches?.[1]?.title ?? label1}`}
            className="yj-scene-branch-node"
            onClick={() => onSelectBranch?.(1)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectBranch?.(1);
              }
            }}
          >
            <rect
              x="396"
              y="200"
              width="148"
              height="64"
              rx="10"
              fill={b1Active ? '#242C4B' : '#FAF6EB'}
              stroke={b1Active ? '#E8C879' : '#795648'}
              strokeWidth={b1Active ? 2.4 : 1.3}
            />
            <text
              x="470"
              y="227"
              textAnchor="middle"
              className="yj-branch-box-title"
              fill={b1Active ? '#FAF6EB' : '#102E32'}
            >
              2. Chief&rsquo;s Bwayma
            </text>
            <text
              x="470"
              y="247"
              textAnchor="middle"
              className="yj-branch-box-sub"
              fill={b1Active ? '#E8C879' : '#4A352C'}
            >
              {label1.length > 22 ? `${label1.slice(0, 21)}…` : label1}
            </text>
          </g>

          {/* Pathway 3: Household & Seed Retention */}
          <path
            d="M 164 248 C 245 312, 318 330, 396 330"
            fill="none"
            stroke={b2Active ? '#527B50' : '#795648'}
            strokeOpacity={b2Active ? 0.96 : 0.28}
            strokeWidth={b2Active ? 4 : 1.8}
            strokeDasharray={b2Active ? undefined : '5 4'}
            aria-hidden="true"
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select transfer pathway 3: ${branches?.[2]?.title ?? label2}`}
            className="yj-scene-branch-node"
            onClick={() => onSelectBranch?.(2)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectBranch?.(2);
              }
            }}
          >
            <rect
              x="396"
              y="298"
              width="148"
              height="64"
              rx="10"
              fill={b2Active ? '#23472C' : '#FAF6EB'}
              stroke={b2Active ? '#B6CB87' : '#795648'}
              strokeWidth={b2Active ? 2.4 : 1.3}
            />
            <text
              x="470"
              y="325"
              textAnchor="middle"
              className="yj-branch-box-title"
              fill={b2Active ? '#FAF6EB' : '#102E32'}
            >
              3. Own Household
            </text>
            <text
              x="470"
              y="345"
              textAnchor="middle"
              className="yj-branch-box-sub"
              fill={b2Active ? '#B6CB87' : '#4A352C'}
            >
              {label2.length > 22 ? `${label2.slice(0, 21)}…` : label2}
            </text>
          </g>

          {/* Peta basket icon along active path */}
          <g transform="translate(274, 156)" aria-hidden="true">
            <path
              d="M -14 -5 C -10 10, 10 10, 14 -5 Z"
              fill="#E8C879"
              stroke="#4A352C"
              strokeWidth="1.4"
            />
            <text x="0" y="-11" textAnchor="middle" className="yj-scene-anno">
              peta baskets
            </text>
          </g>
        </g>
      );
    }

    case 6:
      return (
        <g aria-hidden="true">
          {/* Baku central village ground */}
          <line x1="48" y1="354" x2="540" y2="354" stroke="#4A352C" strokeWidth="2.2" />
          <text x="108" y="376" className="yj-scene-anno">
            Village baku ground
          </text>

          {/* Architectural cross-section of raised bwayma yam house */}
          {/* Kaytaulo foundation stones */}
          <ellipse cx="225" cy="340" rx="22" ry="13" fill="#D8CDB6" stroke="#4A352C" strokeWidth="2" />
          <ellipse cx="365" cy="340" rx="22" ry="13" fill="#D8CDB6" stroke="#4A352C" strokeWidth="2" />

          {/* Floor beam */}
          <rect x="196" y="316" width="198" height="11" rx="3" fill="#795648" stroke="#4A352C" strokeWidth="1.6" />

          {/* Stacked visible yams inside horizontal liku log crib */}
          {[0, 1, 2, 3, 4].map((row) => {
            const y = 300 - row * 22;
            return (
              <g key={`crib-${row}`}>
                {/* Visible prized yams between logs */}
                <ellipse cx="242" cy={y + 6} rx="16" ry="8" fill="#DD826D" stroke="#4A352C" strokeWidth="1.1" />
                <ellipse cx="278" cy={y + 6} rx="17" ry="8" fill="#C98A6B" stroke="#4A352C" strokeWidth="1.1" />
                <ellipse cx="314" cy={y + 6} rx="17" ry="8" fill="#DD826D" stroke="#4A352C" strokeWidth="1.1" />
                <ellipse cx="348" cy={y + 6} rx="16" ry="8" fill="#E8C879" stroke="#4A352C" strokeWidth="1.1" />
                {/* Horizontal round log beams (liku) */}
                <rect
                  x="202"
                  y={y - 6}
                  width="186"
                  height="8"
                  rx="4"
                  fill="#8D6756"
                  stroke="#4A352C"
                  strokeWidth="1.4"
                />
                <circle cx="206" cy={y - 2} r="5.5" fill="#C99A7E" stroke="#4A352C" strokeWidth="1.4" />
                <circle cx="384" cy={y - 2} r="5.5" fill="#C99A7E" stroke="#4A352C" strokeWidth="1.4" />
              </g>
            );
          })}

          {/* Arched Pandanus-thatched gable roof */}
          <path
            d="M 182 194 Q 295 68 408 194 Z"
            fill="#C89B3C"
            fillOpacity="0.32"
            stroke="#4A352C"
            strokeWidth="2.4"
          />
          <path
            d="M 204 190 Q 295 92 386 190"
            fill="none"
            stroke="#4A352C"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />

          <text x="458" y="246" textAnchor="middle" className="yj-scene-anno">
            Inter-log gaps display
          </text>
          <text x="458" y="262" textAnchor="middle" className="yj-scene-anno">
            prized tubers to plaza
          </text>
          <text x="295" y="376" textAnchor="middle" className="yj-scene-anno">
            Foundation stones &amp; vilamalia anchoring rites
          </text>
        </g>
      );

    case 7:
    default:
      return (
        <g aria-hidden="true">
          {/* Cyclical transformation wheel linking hearth, sagali/doba, and seed renewal */}
          <circle
            cx="280"
            cy="236"
            r="102"
            fill="none"
            stroke="#527B50"
            strokeWidth="2"
            strokeDasharray="6 4"
          />

          {/* Node A: Domestic Hearth (taytumwala) */}
          <g transform="translate(168, 182)">
            <circle cx="0" cy="0" r="38" fill="#FAF6EB" stroke="#795648" strokeWidth="2" />
            <path d="M -16 10 Q 0 22 16 10 Z" fill="#795648" />
            <ellipse cx="-5" cy="4" rx="8" ry="5" fill="#DD826D" />
            <ellipse cx="6" cy="4" rx="8" ry="5" fill="#C98A6B" />
            <text x="0" y="54" textAnchor="middle" className="yj-scene-anno">
              Daily hearth cooking
            </text>
          </g>

          {/* Node B: Sagali Ceremonial Distribution & Women's Doba Wealth */}
          <g transform="translate(392, 182)">
            <circle cx="0" cy="0" r="38" fill="#FAF6EB" stroke="#242C4B" strokeWidth="2" />
            <path
              d="M -16 8 C -8 -10, 8 -10, 16 8"
              fill="#E8C879"
              fillOpacity="0.6"
              stroke="#242C4B"
              strokeWidth="1.5"
            />
            <line x1="-12" y1="8" x2="12" y2="8" stroke="#242C4B" strokeWidth="1.6" />
            <text x="0" y="54" textAnchor="middle" className="yj-scene-anno">
              Sagali &amp; doba wealth
            </text>
          </g>

          {/* Node C: Saved Yagogu Seed Returning to Next Cycle */}
          <g transform="translate(280, 326)">
            <circle cx="0" cy="0" r="38" fill="#102E32" stroke="#E8C879" strokeWidth="2.2" />
            <ellipse cx="0" cy="4" rx="14" ry="9" fill="#DD826D" stroke="#FAF6EB" strokeWidth="1.2" />
            <path d="M 0 -5 C -2 -14, 4 -16, 1 -20" stroke="#B6CB87" strokeWidth="2" fill="none" />
            <text x="0" y="54" textAnchor="middle" className="yj-scene-label-strong">
              yagogu returns to soil
            </text>
          </g>
        </g>
      );
  }
}

export function JourneyStageScene({
  stage,
  activePromptIndex,
  activeBranchIndex,
  onSelectPrompt,
  onSelectBranch,
}: JourneyStageSceneProps): JSX.Element {
  const uid = useId().replace(/:/g, '');
  const pinCoords = STAGE_PIN_COORDS[stage.step] ?? STAGE_PIN_COORDS[1];

  return (
    <figure className="yj-scene-figure">
      <div className="yj-scene-canvas-wrap">
        <svg
          className="yj-scene-svg"
          viewBox="0 0 680 410"
          role="group"
          aria-label={`Illustrated ethnographic diagram for Stage ${stage.step}: ${stage.title} (${stage.kilivila})`}
        >
          <defs>
            <linearGradient id={`${uid}-plate-bg`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FCF9F0" />
              <stop offset="100%" stopColor="#EFE5CE" />
            </linearGradient>
          </defs>

          {/* Outer Botanical Plate Frame */}
          <rect
            x="8"
            y="8"
            width="664"
            height="394"
            rx="16"
            fill={`url(#${uid}-plate-bg)`}
            stroke="#795648"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <rect
            x="18"
            y="18"
            width="644"
            height="374"
            rx="11"
            fill="none"
            stroke="#102E32"
            strokeOpacity="0.14"
            strokeWidth="1"
          />

          {/* Top-Left Plate Header */}
          <g aria-hidden="true">
            <rect
              x="32"
              y="30"
              width="228"
              height="24"
              rx="12"
              fill="#102E32"
            />
            <text
              x="146"
              y="46"
              textAnchor="middle"
              className="yj-plate-badge-text"
              fill="#FAF6EB"
            >
              ILLUSTRATIVE RECONSTRUCTION
            </text>
            <text x="34" y="74" className="yj-plate-subtitle" fill="#4A352C">
              Plate {stage.step} · {stage.kilivila}
            </text>
          </g>

          {/* Main Stage-Specific Cross-Section / Spatial Diagram */}
          {renderStageDiagram(
            stage.step,
            stage.branches,
            activeBranchIndex,
            onSelectBranch
          )}

          {/* Interactive Inspection Hotspot Pins */}
          {stage.inspectionPrompts.map((prompt, idx) => {
            const [px, py] = pinCoords[idx % pinCoords.length] ?? [280, 220];
            const isSelected = idx === activePromptIndex;
            return (
              <g
                key={`${stage.id}-pin-${idx}`}
                className={
                  isSelected
                    ? 'yj-scene-pin yj-scene-pin--active'
                    : 'yj-scene-pin'
                }
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Inspect detail ${idx + 1}: ${prompt.label}`}
                onClick={() => onSelectPrompt(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPrompt(idx);
                  }
                }}
              >
                <circle
                  cx={px}
                  cy={py}
                  r="28"
                  fill="transparent"
                  aria-hidden="true"
                />
                {isSelected && (
                  <circle
                    cx={px}
                    cy={py}
                    r="21"
                    fill="#DD826D"
                    fillOpacity="0.24"
                    stroke="#DD826D"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  />
                )}
                <circle
                  cx={px}
                  cy={py}
                  r="13.5"
                  fill={isSelected ? '#102E32' : '#FAF6EB'}
                  stroke="#102E32"
                  strokeWidth="2"
                />
                <text
                  x={px}
                  y={py + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="yj-pin-num"
                  fill={isSelected ? '#E8C879' : '#102E32'}
                  aria-hidden="true"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Botanical Specimen Medallion Overlay (top-right corner, clear of diagram) */}
        <div className="yj-specimen-inset" aria-hidden="true">
          <BotanicalArt name={stage.illustration} size={80} />
          <span className="yj-specimen-caption">{stage.kilivila}</span>
        </div>
      </div>

      <figcaption className="yj-scene-figcaption">
        <span>
          <strong>Schematic ethnographic plate:</strong> Select numbered pins (1–
          {stage.inspectionPrompts.length}) on the illustration or the cards
          below to examine documented material and social layers.
        </span>
      </figcaption>
    </figure>
  );
}

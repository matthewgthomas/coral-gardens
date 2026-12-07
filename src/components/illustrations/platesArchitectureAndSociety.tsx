import type { JSX } from 'react';
import type { PlateRenderContext } from './platesCropsAndLand';

export type ArchitectureAndSocietyKey =
  | 'bwayma'
  | 'kalimomyo'
  | 'kamkokola'
  | 'towosi'
  | 'urigubu'
  | 'kayaku'
  | 'vilamalia'
  | 'milamala'
  | 'dala'
  | 'peta'
  | 'baku';

export function renderArchitectureAndSocietyPlate(
  key: ArchitectureAndSocietyKey,
  c: PlateRenderContext
): JSX.Element {
  switch (key) {
    case 'bwayma':
      // Elevated round-log yam storehouse on foundation stones, prized yams visible between log gaps, steep thatch gable
      return (
        <g>
          <ellipse cx="80" cy="132" rx="50" ry="12" fill={c.earth} opacity="0.2" />
          {/* Steeply curved pandanus/sago thatch gable roof */}
          <path
            d="M 80 18 C 62 34, 44 50, 34 64 L 126 64 C 116 50, 98 34, 80 18 Z"
            fill="#B79868"
            stroke={c.ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Thatch texture strokes (strictly material thatch, no invented carvings) */}
          <path
            d="M 80 22 L 50 62 M 80 22 L 64 62 M 80 22 L 80 62 M 80 22 L 96 62 M 80 22 L 110 62"
            stroke={c.inkSoft}
            strokeWidth="0.75"
            opacity="0.65"
          />
          {/* Interior dark shadow + visible golden stacked taytu yams showing through horizontal log gaps */}
          <rect x="46" y="64" width="68" height="44" fill="#3B2B20" />
          {[70, 80, 90, 100].map((y) => (
            <g key={y}>
              <ellipse cx="60" cy={y} rx="5" ry="2.8" fill={c.gold} />
              <ellipse cx="73" cy={y} rx="5.2" ry="2.8" fill="#D5A35E" />
              <ellipse cx="87" cy={y} rx="5.2" ry="2.8" fill={c.gold} />
              <ellipse cx="100" cy={y} rx="5" ry="2.8" fill="#C99651" />
            </g>
          ))}
          {/* Horizontal peeled round-log cribwork (liku) with deliberate display gaps */}
          {[64, 74, 84, 94, 104].map((y) => (
            <g key={y}>
              <rect
                x="42"
                y={y}
                width="76"
                height="5.2"
                rx="2.6"
                fill="#9A714C"
                stroke={c.ink}
                strokeWidth="1"
              />
              {/* Notched log ends */}
              <circle cx="45" cy={y + 2.6} r="2.4" fill="#C9A87C" stroke={c.ink} strokeWidth="0.8" />
              <circle cx="115" cy={y + 2.6} r="2.4" fill="#C9A87C" stroke={c.ink} strokeWidth="0.8" />
            </g>
          ))}
          {/* Heavy floor beam & raised foundation piers / coral stones */}
          <rect
            x="40"
            y="110"
            width="80"
            height="5"
            rx="2"
            fill="#6E4C32"
            stroke={c.ink}
            strokeWidth="1.1"
          />
          {[50, 110].map((px) => (
            <g key={px}>
              <rect
                x={px - 5}
                y="115"
                width="10"
                height="11"
                rx="2"
                fill="#7D5A3F"
                stroke={c.ink}
                strokeWidth="1"
              />
              <ellipse
                cx={px}
                cy="129"
                rx="9"
                ry="4.5"
                fill="#DCD1BA"
                stroke={c.ink}
                strokeWidth="1.05"
              />
            </g>
          ))}
          <path d="M 24 133 L 136 133" stroke={c.ink} strokeWidth="1.1" />
        </g>
      );

    case 'kalimomyo':
      // Conical latticework harvest yam bower filled neatly with brushed tubers
      return (
        <g>
          <ellipse cx="80" cy="128" rx="48" ry="13" fill={c.gold} opacity="0.24" />
          <path d="M 24 128 L 136 128" stroke={c.earth} strokeWidth="1.3" />
          {/* Conical heap of harvested, soil-brushed taytu tubers */}
          <path
            d="M 46 126 L 68 54 L 92 54 L 114 126 Z"
            fill="#BA8B57"
            stroke={c.ink}
            strokeWidth="1.1"
          />
          {[
            [80, 64],
            [73, 76],
            [87, 76],
            [67, 89],
            [80, 89],
            [93, 89],
            [61, 103],
            [74, 103],
            [86, 103],
            [99, 103],
            [56, 117],
            [68, 117],
            [80, 117],
            [92, 117],
            [104, 117],
          ].map(([cx, cy], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="6.8"
              ry="4.6"
              fill={idx % 2 === 0 ? '#CE9F67' : '#B58550'}
              stroke={c.ink}
              strokeWidth="0.85"
            />
          ))}
          {/* Open conical wooden stake latticework cage (kalimomyo) */}
          <path
            d="M 42 128 L 66 44 M 56 128 L 72 44 M 80 128 L 80 42 M 104 128 L 88 44 M 118 128 L 94 44"
            stroke="#6C4B33"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Horizontal vine hoop bindings */}
          <path
            d="M 61 64 Q 80 68, 99 64 M 53 88 Q 80 93, 107 88 M 46 112 Q 80 117, 114 112"
            fill="none"
            stroke={c.ink}
            strokeWidth="1.2"
          />
          {/* Protective palm-leaf shade tuft at apex */}
          <path
            d="M 80 42 C 66 32, 54 36, 48 44 M 80 42 C 94 32, 106 36, 112 44 M 80 42 L 80 28"
            fill="none"
            stroke={c.green}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      );

    case 'kamkokola':
      // Monumental upright corner post + slanted cross-poles at plot corner (Vol. I Ch. III-IV)
      return (
        <g>
          <ellipse cx="78" cy="126" rx="48" ry="14" fill={c.gold} opacity="0.2" />
          {/* Corner intersection of low tula boundary poles */}
          <path
            d="M 24 116 L 76 128 L 134 112"
            fill="none"
            stroke="#8B6547"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Heavy upright kamkokola corner post with forked crown */}
          <path
            d="M 76 26 L 76 128 M 72 20 L 76 28 L 80 20"
            fill="none"
            stroke="#593B27"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Slanting prism poles resting in the upper fork */}
          <path
            d="M 32 120 L 76 34 L 124 116"
            fill="none"
            stroke="#7C573C"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 52 124 L 76 38 L 102 122"
            fill="none"
            stroke="#946B4B"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Tucked aromatic ritual leaves at corner base */}
          <path
            d="M 76 124 C 66 114, 58 116, 62 125 M 76 124 C 86 114, 94 116, 90 125"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1"
          />
          {/* Subtle gold structural aura lines */}
          <circle
            cx="76"
            cy="34"
            r="11"
            fill="none"
            stroke={c.gold}
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </g>
      );

    case 'towosi':
      // Respectful still life of documented towosi ritual implements: kaylepa staff, aromatic leaf bundle, stone axe blade
      return (
        <g>
          <circle cx="80" cy="80" r="46" fill={c.gold} opacity="0.18" />
          <circle
            cx="80"
            cy="80"
            r="38"
            fill="none"
            stroke={c.gold}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Slender ceremonial staff / wand (kaylepa) */}
          <path
            d="M 40 128 L 116 30"
            stroke="#5E3E29"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Folded aromatic botanical herb sprigs bound cleanly with plant fiber */}
          <path
            d="M 80 92 C 62 78, 52 60, 62 46 C 72 56, 78 72, 80 92 Z"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          <path
            d="M 80 92 C 98 78, 108 60, 98 46 C 88 56, 82 72, 80 92 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          <path
            d="M 80 94 C 74 72, 74 50, 80 36 C 86 50, 86 72, 80 94 Z"
            fill="#668F62"
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Fiber tie around stems */}
          <rect
            x="73"
            y="88"
            width="14"
            height="6"
            rx="2"
            fill="#DFC692"
            stroke={c.ink}
            strokeWidth="1"
          />
          {/* Ceremonial polished stone blade resting below */}
          <path
            d="M 62 114 L 102 108 C 107 108, 108 120, 101 122 L 63 124 Z"
            fill="#394E4C"
            stroke={c.ink}
            strokeWidth="1.2"
          />
        </g>
      );

    case 'urigubu':
      // Brimming harvest baskets linked by an exchange arc from garden to sister's household yam storehouse
      return (
        <g>
          {/* Luminous exchange trajectory arc */}
          <path
            d="M 44 86 C 58 36, 102 36, 116 86"
            fill="none"
            stroke={c.coral}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <path
            d="M 48 80 C 62 44, 98 44, 112 80"
            fill="none"
            stroke={c.gold}
            strokeWidth="1.2"
          />
          <polygon points="116,86 110,78 119,77" fill={c.coral} />
          {/* Left peta basket (producer's garden harvest) */}
          <g transform="translate(22, 84)">
            <ellipse cx="24" cy="12" rx="16" ry="8" fill="#C99962" stroke={c.ink} strokeWidth="1" />
            <circle cx="18" cy="9" r="5" fill="#B88751" stroke={c.ink} strokeWidth="0.85" />
            <circle cx="29" cy="9" r="5" fill="#D5A66E" stroke={c.ink} strokeWidth="0.85" />
            <circle cx="24" cy="5" r="5.2" fill={c.gold} stroke={c.ink} strokeWidth="0.85" />
            <path
              d="M 6 14 L 42 14 L 35 38 L 13 38 Z"
              fill="#C7AE7E"
              stroke={c.ink}
              strokeWidth="1.2"
            />
            <path d="M 11 22 L 37 22 M 13 30 L 35 30" stroke={c.earth} strokeWidth="0.85" />
          </g>
          {/* Right peta basket + miniature bwayma roof emblem (recipient household) */}
          <g transform="translate(90, 84)">
            <path
              d="M 24 -22 L 8 -4 L 40 -4 Z"
              fill="#B79868"
              stroke={c.ink}
              strokeWidth="1.05"
            />
            <ellipse cx="24" cy="12" rx="16" ry="8" fill="#C99962" stroke={c.ink} strokeWidth="1" />
            <circle cx="18" cy="9" r="5" fill="#D5A66E" stroke={c.ink} strokeWidth="0.85" />
            <circle cx="29" cy="9" r="5" fill="#B88751" stroke={c.ink} strokeWidth="0.85" />
            <circle cx="24" cy="5" r="5.2" fill={c.gold} stroke={c.ink} strokeWidth="0.85" />
            <path
              d="M 6 14 L 42 14 L 35 38 L 13 38 Z"
              fill="#C7AE7E"
              stroke={c.ink}
              strokeWidth="1.2"
            />
            <path d="M 11 22 L 37 22 M 13 30 L 35 30" stroke={c.earth} strokeWidth="0.85" />
          </g>
        </g>
      );

    case 'kayaku':
      // Pre-season garden council on the circular baku clearing with plot-allocation tally twigs on mat
      return (
        <g>
          <circle cx="80" cy="82" r="48" fill={c.earth} opacity="0.13" />
          <circle
            cx="80"
            cy="82"
            r="44"
            fill="none"
            stroke={c.earth}
            strokeWidth="1.2"
            strokeDasharray="5 3"
          />
          {/* Central council mat */}
          <rect
            x="52"
            y="64"
            width="56"
            height="36"
            rx="4"
            fill="#DFC99B"
            stroke={c.ink}
            strokeWidth="1.2"
          />
          {/* Baleko plot-allocation tally sticks arranged in Deliberation rows */}
          {[60, 68, 76, 84, 92, 100].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1="71"
              x2={x}
              y2={idx === 2 ? '93' : '89'}
              stroke={idx === 2 ? c.coral : '#5E3E29'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ))}
          {/* Council seating stones around the baku perimeter */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 80 + Math.cos(rad) * 44;
            const cy = 82 + Math.sin(rad) * 44;
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r="5"
                fill={deg === 270 ? c.gold : '#D8CEB8'}
                stroke={c.ink}
                strokeWidth="1.05"
              />
            );
          })}
        </g>
      );

    case 'vilamalia':
      // Prosperity & solidity rite in the yam house: heavy volcanic anchor stones (binabina) beneath stacked tubers
      return (
        <g>
          <ellipse cx="80" cy="96" rx="46" ry="34" fill={c.gold} opacity="0.2" />
          {/* Bwayma log bin frame cross-section */}
          <path
            d="M 38 42 L 38 118 L 122 118 L 122 42"
            fill="none"
            stroke="#6E4C32"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Heavy dark imported binabina anchor stones on floor */}
          <ellipse
            cx="64"
            cy="110"
            rx="14"
            ry="7"
            fill="#3A434A"
            stroke={c.ink}
            strokeWidth="1.25"
          />
          <ellipse
            cx="96"
            cy="110"
            rx="14"
            ry="7"
            fill="#465058"
            stroke={c.ink}
            strokeWidth="1.25"
          />
          {/* Pressed aromatic vilamalia herbs */}
          <path
            d="M 54 102 Q 80 95, 106 102"
            fill="none"
            stroke={c.green}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Enduring full tiers of stored taytu tubers above */}
          {[92, 80, 68, 56].map((y, row) => (
            <g key={y}>
              {[52, 66, 80, 94, 108]
                .slice(row > 2 ? 1 : 0, row > 2 ? 4 : 5)
                .map((x) => (
                  <ellipse
                    key={x}
                    cx={x}
                    cy={y}
                    rx="6.8"
                    ry="5"
                    fill="#C99961"
                    stroke={c.ink}
                    strokeWidth="0.9"
                  />
                ))}
            </g>
          ))}
        </g>
      );

    case 'milamala':
      // Harvest moon festival over village palms and ceremonial food display platform
      return (
        <g>
          {/* Night indigo sky medallion wash */}
          <circle cx="80" cy="76" r="50" fill={c.indigo} opacity="0.85" />
          {/* Full Milamala harvest moon */}
          <circle cx="94" cy="48" r="16" fill={c.gold} stroke={c.paper} strokeWidth="1" />
          <circle cx="94" cy="48" r="22" fill={c.gold} opacity="0.22" />
          {/* Palm silhouettes */}
          <path
            d="M 42 118 Q 46 84, 56 58 M 56 58 C 44 52, 34 56, 30 64 M 56 58 C 48 44, 58 38, 68 42 M 56 58 C 66 50, 76 54, 78 64"
            fill="none"
            stroke={c.paper}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Festive harvest display rack on the baku */}
          <path d="M 30 118 L 130 118" stroke={c.gold} strokeWidth="1.4" />
          <path
            d="M 56 118 L 56 92 M 108 118 L 108 92 M 50 96 L 114 96"
            stroke="#DFC692"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {[62, 74, 86, 98].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy="90"
              rx="5.5"
              ry="4"
              fill={c.gold}
              stroke={c.ink}
              strokeWidth="0.8"
            />
          ))}
        </g>
      );

    case 'dala':
      // Matrilineal sub-clan root-stock emerging from limestone grotto into multi-generational shoots
      return (
        <g>
          <ellipse cx="80" cy="116" rx="48" ry="22" fill={c.turquoise} opacity="0.16" />
          {/* Limestone emergence grotto arch (obukula geological locus) */}
          <path
            d="M 34 114 C 44 92, 62 88, 80 88 C 98 88, 116 92, 126 114"
            fill="#DFD4BE"
            stroke={c.ink}
            strokeWidth="1.3"
          />
          <path
            d="M 58 114 C 62 100, 70 96, 80 96 C 90 96, 98 100, 102 114 Z"
            fill={c.lagoon}
          />
          {/* Deep shared matrilineal rhizome / coral root network */}
          <path
            d="M 80 108 C 68 118, 52 124, 40 132 M 80 108 C 92 118, 108 124, 120 132 M 80 108 L 80 136 M 64 120 L 58 134 M 96 120 L 102 134"
            fill="none"
            stroke={c.coral}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Flourishing multi-generational shoots rising from one shared root */}
          <path
            d="M 80 106 L 80 30 M 80 82 C 64 74, 54 58, 52 40 M 80 76 C 96 68, 106 54, 108 38"
            fill="none"
            stroke={c.green}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {[
            [80, 30],
            [52, 40],
            [108, 38],
            [66, 56],
            [94, 54],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="6"
              fill={idx === 0 ? c.gold : c.leaf}
              stroke={c.ink}
              strokeWidth="1.05"
            />
          ))}
        </g>
      );

    case 'peta':
      // Round woven coconut-leaf harvest carrying basket brimming with clean yams
      return (
        <g>
          <ellipse cx="80" cy="126" rx="44" ry="12" fill={c.earth} opacity="0.2" />
          {/* Heaped taytu yams in basket */}
          {[
            [64, 70],
            [80, 64],
            [96, 70],
            [56, 80],
            [72, 77],
            [88, 77],
            [104, 80],
          ].map(([cx, cy], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="10"
              ry="7"
              fill={idx % 2 === 0 ? '#C99860' : '#B5844E'}
              stroke={c.ink}
              strokeWidth="1.05"
            />
          ))}
          {/* Woven flared peta basket body */}
          <path
            d="M 38 82 L 122 82 L 106 124 C 98 130, 62 130, 54 124 Z"
            fill="#D4BC8B"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          {/* Reinforced rim hoop */}
          <rect
            x="35"
            y="78"
            width="90"
            height="6"
            rx="3"
            fill="#B79864"
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Honest diagonal palm-frond plaiting lines */}
          <path
            d="M 48 84 L 70 126 M 64 84 L 86 127 M 80 84 L 100 125 M 96 84 L 110 112 M 112 84 L 90 126 M 96 84 L 74 127 M 80 84 L 60 125 M 64 84 L 50 112"
            stroke={c.earth}
            strokeWidth="0.85"
            opacity="0.65"
          />
        </g>
      );

    case 'baku':
      // Bird's-eye architectural plan of Omarakana's concentric rings (Malinowski Vol. I Fig. 2)
      return (
        <g>
          {/* Surrounding uncut kaboma sacred grove ring */}
          <circle cx="80" cy="80" r="56" fill={c.green} opacity="0.22" />
          {/* Cleared central baku ground */}
          <circle
            cx="80"
            cy="80"
            r="46"
            fill="#EFE5CE"
            stroke={c.earth}
            strokeWidth="1.1"
          />
          <circle
            cx="80"
            cy="80"
            r="26"
            fill="#F6EFE0"
            stroke={c.earth}
            strokeWidth="0.9"
            strokeDasharray="3 2"
          />
          {/* Outer concentric ring of family dwellings (bwala) */}
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 80 + Math.cos(rad) * 39;
            const y = 80 + Math.sin(rad) * 39;
            return (
              <rect
                key={`outer-${deg}`}
                x={x - 4.5}
                y={y - 3}
                width="9"
                height="6"
                rx="1"
                transform={`rotate(${deg + 90} ${x} ${y})`}
                fill="#8E6748"
                stroke={c.ink}
                strokeWidth="0.85"
              />
            );
          })}
          {/* Inner concentric ring of bwayma yam storehouses */}
          {[18, 63, 108, 153, 198, 243, 288, 333].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 80 + Math.cos(rad) * 25;
            const y = 80 + Math.sin(rad) * 25;
            return (
              <rect
                key={`inner-${deg}`}
                x={x - 3.8}
                y={y - 2.6}
                width="7.6"
                height="5.2"
                rx="0.8"
                transform={`rotate(${deg + 90} ${x} ${y})`}
                fill={c.gold}
                stroke={c.ink}
                strokeWidth="0.85"
              />
            );
          })}
          {/* Chief's prominent central bwayma on the baku */}
          <rect
            x="74"
            y="74"
            width="12"
            height="8"
            rx="1.2"
            fill={c.coral}
            stroke={c.ink}
            strokeWidth="1.1"
          />
        </g>
      );
  }
}

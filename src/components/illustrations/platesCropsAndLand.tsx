import type { JSX } from 'react';

export interface PlateRenderContext {
  ink: string;
  inkSoft: string;
  earth: string;
  green: string;
  leaf: string;
  coral: string;
  turquoise: string;
  gold: string;
  indigo: string;
  lagoon: string;
  paper: string;
}

export type CropsAndLandKey =
  | 'taytu'
  | 'kuvi'
  | 'uri'
  | 'yagogu'
  | 'kavatam'
  | 'dayma'
  | 'kema'
  | 'kali'
  | 'rayboag'
  | 'kaboma'
  | 'baleko';

export function renderCropsAndLandPlate(
  key: CropsAndLandKey,
  c: PlateRenderContext
): JSX.Element {
  switch (key) {
    case 'taytu':
      // Dioscorea esculenta: cordate leaves with arcuate veins twining upward around kavatam stake + clustered ovoid tubers
      return (
        <g>
          {/* Soft watercolor washes */}
          <ellipse cx="82" cy="116" rx="44" ry="24" fill={c.earth} opacity="0.16" />
          <ellipse cx="78" cy="56" rx="36" ry="32" fill={c.leaf} opacity="0.22" />
          {/* Soil horizon line & cross-hatching */}
          <path
            d="M 24 96 Q 56 93, 82 96 T 136 95"
            fill="none"
            stroke={c.earth}
            strokeWidth="1.4"
            strokeDasharray="4 2"
          />
          <path
            d="M 28 101 L 38 107 M 44 100 L 54 106 M 108 100 L 118 106 M 122 101 L 130 106"
            stroke={c.earth}
            strokeWidth="0.75"
            opacity="0.55"
          />
          {/* Slender kavatam stake */}
          <path
            d="M 80 20 L 78 98"
            stroke={c.earth}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 79 22 L 77 96"
            stroke={c.ink}
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Sinistrorse / counter-clockwise upward twining vine */}
          <path
            d="M 78 96 C 67 88, 91 77, 80 68 C 68 58, 92 48, 80 38 C 72 31, 84 25, 83 19"
            fill="none"
            stroke={c.green}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Cordate (heart-shaped) taytu leaf Left */}
          <path
            d="M 73 64 C 63 54, 46 56, 44 68 C 42 78, 56 84, 67 89 C 66 79, 70 70, 73 64 Z"
            fill={c.green}
            fillOpacity="0.82"
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Arcuate palmate leaf venation */}
          <path
            d="M 72 65 Q 58 73, 66 88 M 71 65 Q 53 66, 47 72 M 71 66 Q 56 76, 56 83"
            fill="none"
            stroke={c.paper}
            strokeWidth="0.75"
            opacity="0.85"
          />
          {/* Cordate taytu leaf Right */}
          <path
            d="M 85 48 C 95 38, 113 40, 116 52 C 118 63, 103 69, 92 75 C 92 64, 88 54, 85 48 Z"
            fill={c.leaf}
            fillOpacity="0.88"
            stroke={c.ink}
            strokeWidth="1.15"
          />
          <path
            d="M 86 49 Q 100 58, 92 74 M 87 49 Q 106 50, 112 56 M 86 50 Q 102 61, 102 68"
            fill="none"
            stroke={c.inkSoft}
            strokeWidth="0.7"
          />
          {/* Young unfurling top leaf */}
          <path
            d="M 76 34 C 66 27, 56 30, 56 39 C 56 45, 66 49, 73 51 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1"
          />
          {/* Underground cluster of smooth ovoid taytu tubers */}
          <path
            d="M 76 98 C 68 103, 62 115, 66 127 C 69 135, 79 137, 83 128 C 87 119, 83 105, 76 98 Z"
            fill="#B5895A"
            stroke={c.ink}
            strokeWidth="1.3"
          />
          <path
            d="M 82 99 C 90 103, 99 112, 97 123 C 95 131, 86 132, 83 124 C 81 116, 80 105, 82 99 Z"
            fill="#C79C6B"
            stroke={c.ink}
            strokeWidth="1.2"
          />
          <path
            d="M 72 100 C 62 103, 53 110, 55 120 C 57 126, 65 127, 68 120"
            fill="#A67A4E"
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Copperplate contour hatching on tubers */}
          <path
            d="M 69 113 Q 74 115, 79 113 M 68 119 Q 74 122, 80 119 M 70 125 Q 75 127, 79 125 M 87 113 Q 92 115, 95 112 M 86 119 Q 91 121, 94 118"
            fill="none"
            stroke={c.ink}
            strokeWidth="0.65"
            opacity="0.65"
          />
          {/* Fine root filaments (gedena) */}
          <path
            d="M 66 126 C 59 132, 52 135, 47 139 M 74 134 C 73 140, 70 144, 67 146 M 84 130 C 88 137, 94 140, 100 143 M 96 122 C 104 126, 109 130, 114 134 M 56 120 C 49 124, 44 126, 39 130"
            fill="none"
            stroke={c.coral}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </g>
      );

    case 'kuvi':
      // Dioscorea alata: large ceremonial long yam with winged stem and deeplobed elongated tuber
      return (
        <g>
          <ellipse cx="80" cy="108" rx="38" ry="36" fill={c.earth} opacity="0.18" />
          <ellipse cx="80" cy="42" rx="38" ry="22" fill={c.green} opacity="0.18" />
          {/* Soil & coral pocket */}
          <path
            d="M 22 68 Q 55 65, 80 68 T 138 67"
            fill="none"
            stroke={c.earth}
            strokeWidth="1.3"
          />
          {/* Coral bedrock pocket walls */}
          <path
            d="M 36 86 C 42 98, 44 118, 52 134 M 124 84 C 118 99, 114 118, 106 135"
            fill="none"
            stroke={c.earth}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
          {/* Quadrangular winged stem above soil */}
          <path
            d="M 80 68 C 78 52, 83 36, 79 18"
            fill="none"
            stroke={c.green}
            strokeWidth="2.6"
          />
          {/* Opposite large sagittate-cordate leaves */}
          <path
            d="M 79 44 C 66 32, 44 34, 40 48 C 38 56, 56 60, 72 62 C 72 53, 75 48, 79 44 Z"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          <path
            d="M 81 42 C 94 30, 116 32, 120 46 C 122 54, 104 58, 88 60 C 88 51, 85 46, 81 42 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          <path
            d="M 78 45 Q 58 50, 44 49 M 82 43 Q 102 48, 116 47"
            fill="none"
            stroke={c.inkSoft}
            strokeWidth="0.75"
          />
          {/* Massive elongated ceremonial kuvi tuber descending deep */}
          <path
            d="M 76 68 C 65 75, 59 92, 62 110 C 64 124, 61 138, 70 144 C 76 147, 82 142, 83 133 C 85 140, 92 143, 96 136 C 101 127, 96 110, 97 95 C 98 81, 90 72, 83 68 Z"
            fill="#8D6247"
            stroke={c.ink}
            strokeWidth="1.45"
          />
          {/* Bark-like cortex hatching & rootlets */}
          <path
            d="M 65 84 Q 78 88, 93 84 M 64 96 Q 79 101, 95 96 M 65 108 Q 78 113, 94 108 M 66 121 Q 75 125, 83 121 M 67 133 Q 74 136, 80 132"
            fill="none"
            stroke={c.ink}
            strokeWidth="0.75"
            opacity="0.7"
          />
          <path
            d="M 62 94 L 50 99 M 63 114 L 51 121 M 97 98 L 109 104 M 96 119 L 108 126 M 71 144 L 67 150"
            stroke={c.inkSoft}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </g>
      );

    case 'uri':
      // Colocasia esculenta (taro): broad peltate shield leaves on long petioles + ringed corm
      return (
        <g>
          <ellipse cx="80" cy="60" rx="44" ry="34" fill={c.leaf} opacity="0.22" />
          <ellipse cx="80" cy="122" rx="34" ry="20" fill={c.turquoise} opacity="0.14" />
          {/* Damp soil horizon */}
          <path d="M 26 104 Q 80 100, 134 104" fill="none" stroke={c.earth} strokeWidth="1.3" />
          {/* Stout erect petioles rising from corm */}
          <path
            d="M 78 104 C 74 86, 64 68, 56 52 M 82 104 C 86 84, 96 66, 104 48 M 80 104 L 80 42"
            fill="none"
            stroke={c.green}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Central large peltate blade */}
          <path
            d="M 80 28 C 74 20, 62 22, 60 34 C 58 48, 69 65, 80 72 C 91 65, 102 48, 100 34 C 98 22, 86 20, 80 28 Z"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1.25"
          />
          {/* Left peltate blade */}
          <path
            d="M 53 44 C 46 38, 34 42, 34 53 C 34 65, 47 77, 58 80 C 64 72, 66 57, 61 46 C 58 41, 55 41, 53 44 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Right peltate blade */}
          <path
            d="M 107 42 C 114 36, 126 40, 126 51 C 126 63, 113 75, 102 78 C 96 70, 94 55, 99 44 C 102 39, 105 39, 107 42 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1.15"
          />
          {/* Radiating peltate veins */}
          <path
            d="M 80 42 L 80 69 M 80 42 L 66 33 M 80 42 L 94 33 M 80 42 L 65 52 M 80 42 L 95 52 M 53 55 L 41 62 M 53 55 L 56 76 M 107 53 L 119 60 M 107 53 L 104 74"
            fill="none"
            stroke={c.paper}
            strokeWidth="0.8"
            opacity="0.85"
          />
          {/* Banded taro corm with concentric leaf-scar rings */}
          <path
            d="M 69 104 C 65 114, 67 129, 80 133 C 93 129, 95 114, 91 104 Z"
            fill="#A98263"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          <path
            d="M 68 111 Q 80 115, 92 111 M 68 118 Q 80 122, 92 118 M 71 125 Q 80 128, 89 125"
            fill="none"
            stroke={c.ink}
            strokeWidth="0.85"
          />
          {/* Fleshy white-tinted roots */}
          <path
            d="M 73 131 L 65 144 M 78 133 L 76 146 M 83 133 L 86 146 M 88 131 L 96 143"
            stroke={c.inkSoft}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      );

    case 'yagogu':
      // Selected seed tubers arranged on woven coconut-frond mat, sprouting apical shoot (sobula)
      return (
        <g>
          <ellipse cx="80" cy="96" rx="52" ry="34" fill={c.gold} opacity="0.2" />
          {/* Woven palm-frond mat base (honest plain weave, no fake motifs) */}
          <path
            d="M 24 108 L 80 84 L 136 108 L 80 134 Z"
            fill="#DFC99B"
            stroke={c.ink}
            strokeWidth="1.2"
          />
          <path
            d="M 38 102 L 94 127 M 52 96 L 108 121 M 66 90 L 122 115 M 122 102 L 66 127 M 108 96 L 52 121 M 94 90 L 38 115"
            stroke={c.earth}
            strokeWidth="0.7"
            opacity="0.55"
          />
          {/* Three sound seed yams */}
          <ellipse
            cx="64"
            cy="101"
            rx="16"
            ry="11"
            transform="rotate(-14 64 101)"
            fill="#B78A5B"
            stroke={c.ink}
            strokeWidth="1.25"
          />
          <ellipse
            cx="96"
            cy="104"
            rx="17"
            ry="11"
            transform="rotate(15 96 104)"
            fill="#A6794D"
            stroke={c.ink}
            strokeWidth="1.25"
          />
          <ellipse
            cx="80"
            cy="92"
            rx="18"
            ry="12"
            fill="#C79B6B"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          {/* Sprouting apical shoot (sobula) curling vigorously upward */}
          <path
            d="M 80 80 C 78 66, 86 55, 81 38 C 79 31, 73 27, 69 29"
            fill="none"
            stroke={c.green}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M 82 54 C 92 47, 103 49, 104 58 C 98 63, 88 61, 82 54 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1.05"
          />
          <path
            d="M 79 41 C 69 35, 60 38, 60 46 C 65 50, 74 48, 79 41 Z"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1.05"
          />
          {/* Tuber eyes & delicate root initials */}
          <path
            d="M 56 102 Q 63 105, 71 100 M 89 104 Q 96 108, 103 103 M 72 93 Q 80 97, 89 92"
            fill="none"
            stroke={c.ink}
            strokeWidth="0.7"
            opacity="0.65"
          />
        </g>
      );

    case 'kavatam':
      // Tall straight yam vine support pole beside prepared earth mound
      return (
        <g>
          <ellipse cx="80" cy="124" rx="44" ry="18" fill={c.earth} opacity="0.2" />
          <ellipse cx="80" cy="64" rx="26" ry="44" fill={c.leaf} opacity="0.16" />
          {/* Prepared conical yam mound (pwakova clean earth) */}
          <path
            d="M 32 132 C 48 108, 64 102, 80 102 C 96 102, 112 108, 128 132 Z"
            fill="#9B7356"
            fillOpacity="0.65"
            stroke={c.ink}
            strokeWidth="1.25"
          />
          {/* Straight tall hardwood kavatam pole */}
          <path
            d="M 80 16 L 80 124"
            stroke="#6F4E37"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path d="M 78.6 17 L 78.6 123" stroke={c.ink} strokeWidth="0.9" />
          {/* Trimmed lateral side-branch stubs for vine grip */}
          <path
            d="M 80 34 L 90 27 M 80 56 L 69 49 M 80 78 L 91 71"
            stroke="#6F4E37"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Spiraling vine ascending the pole */}
          <path
            d="M 76 104 C 66 94, 93 84, 80 73 C 67 62, 93 51, 80 40 C 71 32, 86 24, 83 18"
            fill="none"
            stroke={c.green}
            strokeWidth="2"
          />
          <path
            d="M 86 64 C 98 59, 106 64, 104 72 C 98 76, 90 72, 86 64 Z"
            fill={c.leaf}
            stroke={c.ink}
            strokeWidth="1"
          />
          <path
            d="M 74 47 C 62 42, 54 47, 56 55 C 62 59, 70 55, 74 47 Z"
            fill={c.green}
            stroke={c.ink}
            strokeWidth="1"
          />
          {/* Mound soil hatching */}
          <path
            d="M 52 122 L 62 126 M 68 116 L 76 121 M 88 117 L 97 122 M 102 123 L 112 127"
            stroke={c.ink}
            strokeWidth="0.75"
            opacity="0.6"
          />
        </g>
      );

    case 'dayma':
      // Sharpened hardwood digging stick breaking rich garden soil & coral clods
      return (
        <g>
          <ellipse cx="80" cy="116" rx="46" ry="22" fill={c.earth} opacity="0.22" />
          {/* Tilted polished hardwood dayma staff */}
          <path
            d="M 114 20 L 62 114 L 55 132 L 68 118 L 120 24 Z"
            fill="#6E4730"
            stroke={c.ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Fire-hardened bevel point */}
          <path
            d="M 62 114 L 55 132 L 68 118 Z"
            fill="#3D281D"
            stroke={c.ink}
            strokeWidth="1.1"
          />
          {/* Wood-grain copperplate lines along shaft */}
          <path
            d="M 111 29 L 69 105 M 115 28 L 74 102"
            stroke={c.paper}
            strokeWidth="0.65"
            opacity="0.55"
          />
          {/* Turned soil clods and pale coral limestone fragments */}
          <path
            d="M 28 122 C 38 112, 52 114, 58 124 C 66 116, 84 114, 96 124 C 106 117, 120 119, 130 127"
            fill="none"
            stroke={c.ink}
            strokeWidth="1.3"
          />
          <path
            d="M 38 128 C 36 121, 44 117, 50 122 C 52 127, 44 131, 38 128 Z"
            fill={c.earth}
            stroke={c.ink}
            strokeWidth="1"
          />
          <path
            d="M 76 127 C 75 120, 86 118, 91 124 C 92 129, 82 132, 76 127 Z"
            fill="#DFD4BE"
            stroke={c.ink}
            strokeWidth="1"
          />
          {/* Motion/leverage arc annotation */}
          <path
            d="M 94 34 A 26 26 0 0 0 80 54"
            fill="none"
            stroke={c.coral}
            strokeWidth="1"
            strokeDasharray="3 2"
          />
        </g>
      );

    case 'kema':
      // Elbow-hafted Trobriand axe/adze with functional split-cane rattan lashing
      return (
        <g>
          <ellipse cx="80" cy="86" rx="46" ry="36" fill={c.gold} opacity="0.16" />
          {/* Wooden knee-shaped haft */}
          <path
            d="M 42 132 L 88 52 C 92 45, 98 44, 105 49 L 116 58 C 119 61, 116 67, 110 64 L 96 56 L 51 136 C 47 139, 41 136, 42 132 Z"
            fill="#8A5E3E"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          {/* Ground dark greenstone / volcanic stone blade */}
          <path
            d="M 105 55 L 130 74 C 133 77, 127 89, 121 87 L 97 67 Z"
            fill="#364A48"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          {/* Polished bevel edge on blade */}
          <path
            d="M 127 73 C 129 78, 125 84, 120 86"
            fill="none"
            stroke={c.paper}
            strokeWidth="1"
            opacity="0.8"
          />
          {/* Functional rattan criss-cross binding at elbow socket */}
          <path
            d="M 93 50 L 108 66 M 97 47 L 112 63 M 102 49 L 94 62 M 107 52 L 99 65"
            stroke="#D9BE89"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 93 50 L 108 66 M 97 47 L 112 63 M 102 49 L 94 62 M 107 52 L 99 65"
            stroke={c.ink}
            strokeWidth="0.55"
          />
          {/* Cut sapling stem below */}
          <path
            d="M 32 108 L 58 108 L 63 102 L 63 114 L 58 108"
            fill="#C9B38C"
            stroke={c.ink}
            strokeWidth="1.05"
          />
        </g>
      );

    case 'kali':
      // Stout horizontal-pole pig fence bound between paired upright stakes + pisila stile
      return (
        <g>
          <ellipse cx="80" cy="96" rx="54" ry="28" fill={c.green} opacity="0.15" />
          {/* Ground line */}
          <path d="M 18 122 L 142 122" stroke={c.earth} strokeWidth="1.4" />
          {/* Horizontal stacked round logs */}
          {[72, 82, 92, 102, 112].map((y, idx) => (
            <rect
              key={y}
              x="24"
              y={y}
              width="112"
              height="7.5"
              rx="3.5"
              fill={idx % 2 === 0 ? '#9E7B56' : '#B49169'}
              stroke={c.ink}
              strokeWidth="1.05"
            />
          ))}
          {/* Paired upright stakes holding logs */}
          {[38, 76, 118].map((x) => (
            <g key={x}>
              <rect
                x={x - 4}
                y="54"
                width="4"
                height="68"
                rx="2"
                fill="#765338"
                stroke={c.ink}
                strokeWidth="1"
              />
              <rect
                x={x + 1}
                y="56"
                width="4"
                height="66"
                rx="2"
                fill="#8B6547"
                stroke={c.ink}
                strokeWidth="1"
              />
              {/* Vine lashings (wokuva) */}
              <path
                d={`M ${x - 5} 68 L ${x + 6} 71 M ${x - 5} 88 L ${x + 6} 91 M ${x - 5} 108 L ${x + 6} 111`}
                stroke={c.ink}
                strokeWidth="1.2"
              />
            </g>
          ))}
          {/* Pisila angled stile posts crossing fence */}
          <path
            d="M 88 122 L 101 52 L 114 122"
            fill="none"
            stroke="#5C3D28"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 93 92 L 109 92 M 96 74 L 106 74" stroke={c.ink} strokeWidth="1.8" />
        </g>
      );

    case 'rayboag':
      // Elevated pitted coral limestone coastal ridge with reef edge and pandanus roots
      return (
        <g>
          {/* Reef water & sky washes */}
          <path
            d="M 18 112 Q 44 108, 66 114 L 66 134 L 18 134 Z"
            fill={c.turquoise}
            opacity="0.38"
          />
          <path
            d="M 22 120 Q 38 117, 56 121 M 26 127 Q 42 125, 58 128"
            fill="none"
            stroke={c.lagoon}
            strokeWidth="1"
          />
          {/* Honeycombed raised coral cliff (rayboag) */}
          <path
            d="M 52 132 L 56 96 L 68 82 L 76 62 L 98 56 L 122 64 L 136 86 L 136 132 Z"
            fill="#DFD5C0"
            stroke={c.ink}
            strokeWidth="1.35"
          />
          {/* Deep fertile humus pocket nestled in coral hollow */}
          <path
            d="M 82 62 C 88 74, 104 75, 112 62 Z"
            fill={c.earth}
            stroke={c.ink}
            strokeWidth="1.1"
          />
          {/* Pitted limestone solution cavities & hatching */}
          <circle cx="74" cy="94" r="3.5" fill="none" stroke={c.inkSoft} strokeWidth="0.9" />
          <circle cx="84" cy="102" r="2.5" fill="none" stroke={c.inkSoft} strokeWidth="0.9" />
          <circle cx="108" cy="92" r="4" fill="none" stroke={c.inkSoft} strokeWidth="0.9" />
          <circle cx="118" cy="106" r="3" fill="none" stroke={c.inkSoft} strokeWidth="0.9" />
          <path
            d="M 62 108 L 76 114 M 90 114 L 106 118 M 112 118 L 128 122"
            stroke={c.inkSoft}
            strokeWidth="0.8"
          />
          {/* Wind-sculpted coastal pandanus with prop-roots */}
          <path
            d="M 96 62 L 94 36 M 94 48 L 86 62 M 95 50 L 103 62"
            stroke="#6E4E38"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 94 36 C 82 28, 70 32, 66 40 M 94 36 C 88 22, 100 18, 110 24 M 94 36 C 106 28, 118 32, 122 42"
            fill="none"
            stroke={c.green}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      );

    case 'kaboma':
      // Sacred uncut grove with ancient banyan aerial roots and dense canopy
      return (
        <g>
          <ellipse cx="80" cy="58" rx="52" ry="36" fill={c.green} opacity="0.28" />
          <ellipse cx="80" cy="126" rx="48" ry="14" fill={c.earth} opacity="0.22" />
          {/* Dense layered sacred grove canopy */}
          <path
            d="M 28 74 C 24 52, 42 34, 60 36 C 68 22, 94 22, 102 36 C 120 34, 136 52, 130 74 C 118 82, 42 82, 28 74 Z"
            fill={c.green}
            fillOpacity="0.86"
            stroke={c.ink}
            strokeWidth="1.3"
          />
          <path
            d="M 42 66 C 46 50, 66 44, 80 50 C 94 44, 114 50, 118 66"
            fill="none"
            stroke={c.leaf}
            strokeWidth="1.4"
            opacity="0.75"
          />
          {/* Ancient banyan trunk and columnar aerial roots */}
          <path
            d="M 72 74 C 72 94, 64 112, 56 126 M 88 74 C 88 94, 96 112, 104 126 M 80 74 L 80 126"
            fill="none"
            stroke="#5D4231"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Hanging aerial root curtains */}
          <path
            d="M 52 76 L 50 124 M 62 77 L 60 125 M 98 77 L 100 125 M 108 76 L 110 124"
            stroke="#6E503B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Undisturbed forest floor ferns */}
          <path
            d="M 34 126 Q 80 122, 126 126"
            fill="none"
            stroke={c.ink}
            strokeWidth="1.2"
          />
          <path
            d="M 44 125 C 40 118, 34 118, 32 123 M 116 125 C 120 118, 126 118, 128 123"
            fill="none"
            stroke={c.green}
            strokeWidth="1.4"
          />
        </g>
      );

    case 'baleko':
      // Subdivided garden plot with tula boundary poles, gubwatala squares, and tukulumwala stone heaps
      return (
        <g>
          {/* Oblique isometric garden plot diamond */}
          <path
            d="M 80 38 L 138 76 L 80 120 L 22 76 Z"
            fill="#9C7556"
            fillOpacity="0.34"
            stroke={c.ink}
            strokeWidth="1.4"
          />
          {/* Tula wooden pole grid subdividing into gubwatala squares */}
          <path
            d="M 51 57 L 109 98 M 109 57 L 51 98 M 65.5 47.5 L 123.5 87 M 36.5 66.5 L 94.5 109"
            stroke="#6E4B33"
            strokeWidth="1.6"
          />
          {/* Regular yam mounds in gubwatala squares */}
          {[
            [80, 54],
            [62, 67],
            [98, 67],
            [80, 79],
            [62, 91],
            [98, 91],
            [80, 103],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <ellipse cx={cx} cy={cy} rx="5.5" ry="3.2" fill={c.earth} stroke={c.ink} strokeWidth="0.8" />
              <path
                d={`M ${cx} ${cy} L ${cx} ${cy - 9}`}
                stroke={c.green}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <circle cx={cx + 2} cy={cy - 7} r="2" fill={c.leaf} />
            </g>
          ))}
          {/* Tukulumwala cleared coral stone heaps at plot borders */}
          {[
            [26, 76],
            [134, 76],
            [80, 118],
          ].map(([sx, sy], idx) => (
            <g key={idx}>
              <circle cx={sx - 3} cy={sy} r="3" fill="#DFD5C0" stroke={c.ink} strokeWidth="0.8" />
              <circle cx={sx + 3} cy={sy} r="2.8" fill="#EAE1CE" stroke={c.ink} strokeWidth="0.8" />
              <circle cx={sx} cy={sy - 3} r="2.6" fill="#D5C9B0" stroke={c.ink} strokeWidth="0.8" />
            </g>
          ))}
        </g>
      );
  }
}

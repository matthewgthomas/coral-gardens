import { useId, type JSX } from 'react';
import type { SeasonalPalette } from './gardenConfig';

interface GardenBaseLandscapeProps {
  palette: SeasonalPalette;
}

const BALEKO_PLOTS = [
  { id: 'nw', x: 360, y: 146, w: 152, h: 96, isLeywota: false },
  { id: 'ne', x: 526, y: 146, w: 154, h: 96, isLeywota: true },
  { id: 'mw', x: 360, y: 256, w: 152, h: 94, isLeywota: true },
  { id: 'me', x: 526, y: 256, w: 154, h: 94, isLeywota: true },
  { id: 'sw', x: 360, y: 382, w: 152, h: 164, isLeywota: false },
  { id: 'se', x: 526, y: 382, w: 154, h: 164, isLeywota: false },
];

const OUTER_DWELLING_ANGLES = [
  -152, -124, -96, -68, -40, -12, 16, 44, 72, 100, 128, 156,
];
const INNER_BWAYMA_ANGLES = [-142, -106, -70, -34, 2, 38, 74, 110, 146];

export function GardenBaseLandscape({ palette }: GardenBaseLandscapeProps): JSX.Element {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `cg-sky-${uid}`;
  const lagoonGrad = `cg-lagoon-${uid}`;
  const landGrad = `cg-land-${uid}`;
  const bakuGlow = `cg-baku-glow-${uid}`;
  const paperNoise = `cg-grain-${uid}`;

  return (
    <g className="cg-base-landscape" aria-hidden="true">
      <defs>
        <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>

        <linearGradient id={lagoonGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0D272B" />
          <stop offset="44%" stopColor="#174E54" />
          <stop offset="78%" stopColor="#54B9B2" />
          <stop offset="95%" stopColor="#9EDAD1" />
          <stop offset="100%" stopColor="#EAE0C8" />
        </linearGradient>

        <linearGradient id={landGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D8CEB6" />
          <stop offset="14%" stopColor="#5B7451" />
          <stop offset="30%" stopColor="#6E694D" />
          <stop offset="72%" stopColor="#656249" />
          <stop offset="100%" stopColor="#3B5B41" />
        </linearGradient>

        <radialGradient id={bakuGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E8C879" stopOpacity="0.42" />
          <stop offset="65%" stopColor="#DD826D" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#102E32" stopOpacity="0" />
        </radialGradient>

        <pattern
          id={paperNoise}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="4" cy="7" r="0.6" fill="#F1E9D6" opacity="0.12" />
          <circle cx="19" cy="14" r="0.5" fill="#102E32" opacity="0.12" />
          <circle cx="27" cy="26" r="0.6" fill="#F1E9D6" opacity="0.1" />
          <circle cx="11" cy="24" r="0.5" fill="#795648" opacity="0.12" />
        </pattern>
      </defs>

      {/* =================================================================== */}
      {/* SKY & EQUATORIAL HORIZON BAND (y: 0..88)                            */}
      {/* =================================================================== */}
      <rect x="0" y="0" width="1000" height="96" fill={`url(#${skyGrad})`} />
      <path
        d="M 0 76 Q 210 68, 440 74 T 1000 72 L 1000 98 L 0 98 Z"
        fill="#3E6E70"
        opacity="0.28"
      />
      {/* Harvest Moon during Milamala / Storage season */}
      {palette.showFestiveGlow && (
        <g>
          <circle cx="888" cy="42" r="26" fill="#E8C879" opacity="0.18" />
          <circle cx="888" cy="42" r="14" fill="#F4DF9E" opacity="0.92" />
          <circle cx="770" cy="28" r="1.2" fill="#F1E9D6" opacity="0.7" />
          <circle cx="822" cy="22" r="1" fill="#F1E9D6" opacity="0.6" />
          <circle cx="944" cy="30" r="1.3" fill="#F1E9D6" opacity="0.75" />
        </g>
      )}

      {/* =================================================================== */}
      {/* INLAND ISLAND TERRAIN BASE (x: 154..1000, y: 78..680)               */}
      {/* =================================================================== */}
      <path
        d="M 154 78 Q 208 70, 260 76 L 1000 76 L 1000 680 L 148 680 C 162 560, 152 430, 160 300 C 166 200, 148 130, 154 78 Z"
        fill={`url(#${landGrad})`}
      />

      {/* =================================================================== */}
      {/* ZONE 1: REEF & LAGOON (x: 0..180)                                   */}
      {/* =================================================================== */}
      <path
        d="M 0 76 L 166 76 C 160 155, 174 235, 168 320 C 162 415, 176 520, 162 680 L 0 680 Z"
        fill={`url(#${lagoonGrad})`}
      />
      {/* Shoreline coral-sand beach ribbon */}
      <path
        d="M 158 76 C 152 155, 166 235, 160 320 C 154 415, 168 520, 154 680 L 180 680 C 190 520, 178 415, 184 320 C 188 235, 176 155, 182 76 Z"
        fill="#EAE0C8"
        opacity="0.88"
      />
      {/* Fringing reef crest foam lines */}
      <path
        d="M 118 92 C 112 180, 126 270, 118 360 C 110 460, 124 560, 114 666"
        fill="none"
        stroke="#E9F6F4"
        strokeWidth="1.6"
        strokeDasharray="8 5 3 5"
        opacity="0.65"
      />
      <path
        d="M 74 106 C 68 205, 82 310, 74 410 C 66 505, 78 590, 70 664"
        fill="none"
        stroke="#54B9B2"
        strokeWidth="1.1"
        strokeDasharray="12 8"
        opacity="0.45"
      />
      {/* Underwater branching staghorn & brain coral geometries */}
      {[
        [44, 175, 1],
        [88, 255, 0.88],
        [38, 345, 1.05],
        [94, 430, 0.92],
        [48, 535, 1],
        [96, 595, 0.85],
      ].map(([cx, cy, sc], idx) => (
        <g
          key={`coral-${idx}`}
          transform={`translate(${cx}, ${cy}) scale(${sc})`}
          opacity="0.68"
        >
          {/* Brain coral dome */}
          <ellipse
            cx="0"
            cy="8"
            rx="16"
            ry="10"
            fill="#235F64"
            stroke="#8BD6CE"
            strokeWidth="0.9"
          />
          {/* Branching staghorn coral */}
          <path
            d="M 0 6 L 0 -14 M 0 -4 L -12 -15 M 0 -6 L 12 -16 M -6 -10 L -15 -6 M 6 -11 L 16 -7"
            fill="none"
            stroke={idx % 2 === 0 ? '#DD826D' : '#9EDAD1'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* Traditional outrigger canoe resting at coastal landing cove */}
      <g transform="translate(142, 466) rotate(-14)">
        <path
          d="M -22 0 Q 0 -6, 22 0 Q 0 6, -22 0 Z"
          fill="#795648"
          stroke="#231C17"
          strokeWidth="1"
        />
        <path
          d="M -14 9 L 14 9"
          stroke="#9E7B56"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M -8 2 L -8 9 M 8 2 L 8 9" stroke="#231C17" strokeWidth="1" />
      </g>

      {/* =================================================================== */}
      {/* ZONE 2: RAYBOAG CORAL RIDGE & ODILA BUSH (x: 180..340)              */}
      {/* =================================================================== */}
      {/* Elevated limestone coral ridge (rayboag, x: 180..254) */}
      <path
        d="M 180 76 L 242 76 C 254 155, 238 245, 250 340 C 260 440, 240 555, 252 680 L 176 680 C 186 540, 174 420, 180 320 Z"
        fill="#D6CBB2"
        opacity="0.78"
      />
      {/* Craggy limestone contour scarps & humus pockets */}
      {[135, 215, 295, 415, 505, 590].map((ry, idx) => (
        <g key={`scarp-${ry}`}>
          <path
            d={`M ${190 + (idx % 2) * 8} ${ry} L ${212 + (idx % 3) * 6} ${ry - 14} L ${236} ${ry + 4}`}
            fill="#E7DEC9"
            stroke="#5A483C"
            strokeWidth="1.1"
          />
          {/* Humus soil pocket in coral hollow */}
          <ellipse
            cx={215 + (idx % 2) * 8}
            cy={ry + 8}
            rx="11"
            ry="5"
            fill="#6D4D3D"
            opacity="0.75"
          />
          <circle
            cx={202}
            cy={ry + 6}
            r="2.2"
            fill="none"
            stroke="#6C5A49"
            strokeWidth="0.8"
          />
        </g>
      ))}
      {/* Fallow bush & low scrub (odila, x: 250..340) */}
      <path
        d="M 248 76 L 342 76 L 342 680 L 248 680 C 238 555, 258 440, 248 340 Z"
        fill={palette.odilaBrush}
        opacity="0.52"
      />
      {[
        [274, 132, 16],
        [308, 166, 19],
        [268, 238, 15],
        [314, 278, 17],
        [282, 322, 14],
        [272, 424, 18],
        [314, 462, 16],
        [278, 536, 19],
        [316, 588, 15],
        [208, 172, 14],
        [214, 344, 13],
        [206, 548, 15],
      ].map(([bx, by, br], idx) => (
        <g key={`bush-${idx}`}>
          <circle
            cx={bx}
            cy={by}
            r={br}
            fill={idx % 2 === 0 ? '#4B7148' : '#638656'}
            opacity="0.76"
            stroke="#263B29"
            strokeWidth="0.9"
          />
          <circle
            cx={bx - 4}
            cy={by - 4}
            r={br * 0.55}
            fill={palette.foliageAccent}
            opacity="0.34"
          />
        </g>
      ))}

      {/* =================================================================== */}
      {/* FOOTPATH NETWORK FROM COAST -> RAYBOAG -> BUYAGU -> OMARAKANA       */}
      {/* =================================================================== */}
      <path
        d="M 164 468 C 206 456, 236 410, 276 382 C 304 364, 324 366, 344 366 L 704 366 C 728 366, 746 362, 772 360"
        fill="none"
        stroke="#E4D7BC"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M 164 468 C 206 456, 236 410, 276 382 C 304 364, 324 366, 344 366 L 704 366 C 728 366, 746 362, 772 360"
        fill="none"
        stroke="#795648"
        strokeWidth="1.1"
        strokeDasharray="5 5"
        opacity="0.55"
      />
      {/* Internal north-south garden lane between baleko columns */}
      <line
        x1="519"
        y1="138"
        x2="519"
        y2="556"
        stroke="#DECFAFE6"
        strokeWidth="8"
      />

      {/* =================================================================== */}
      {/* ZONE 3: CONSECRATED BUYAGU GARDEN (x: 340..700)                     */}
      {/* =================================================================== */}
      {/* Main buyagu cleared ground */}
      <rect
        x="346"
        y="132"
        width="350"
        height="428"
        rx="8"
        fill={palette.soilBase}
        opacity="0.92"
      />

      {/* Six Baleko plots subdivided by tula wooden boundary poles into gubwatala squares */}
      {BALEKO_PLOTS.map((plot) => {
        const cols = 4;
        const rows = plot.h > 120 ? 4 : 3;
        const cellW = plot.w / cols;
        const cellH = plot.h / rows;
        return (
          <g key={plot.id}>
            <rect
              x={plot.x}
              y={plot.y}
              width={plot.w}
              height={plot.h}
              rx="3"
              fill={palette.soilMound}
              fillOpacity={plot.isLeywota ? '0.68' : '0.45'}
              stroke="#B99368"
              strokeWidth={plot.isLeywota ? '1.8' : '1.2'}
            />
            {/* Tula grid lines creating gubwatala working squares */}
            {Array.from({ length: cols - 1 }).map((_, ci) => (
              <line
                key={`v-${ci}`}
                x1={plot.x + cellW * (ci + 1)}
                y1={plot.y}
                x2={plot.x + cellW * (ci + 1)}
                y2={plot.y + plot.h}
                stroke="#A88259"
                strokeWidth="0.85"
                opacity="0.72"
              />
            ))}
            {Array.from({ length: rows - 1 }).map((_, ri) => (
              <line
                key={`h-${ri}`}
                x1={plot.x}
                y1={plot.y + cellH * (ri + 1)}
                x2={plot.x + plot.w}
                y2={plot.y + cellH * (ri + 1)}
                stroke="#A88259"
                strokeWidth="0.85"
                opacity="0.72"
              />
            ))}

            {/* Crop mounds, kavatam poles & seasonal foliage inside each gubwatala square */}
            {Array.from({ length: cols }).map((_, ci) =>
              Array.from({ length: rows }).map((__, ri) => {
                const mx = plot.x + cellW * (ci + 0.5);
                const my = plot.y + cellH * (ri + 0.65);
                // Damp-pocket uri taro in SE plot around (626, 486) matching hs-uri
                const isTaroHollow = plot.id === 'se' && ci >= 1 && ri >= 2;
                const poleHeight = 20;
                const vineTop = my - poleHeight * palette.vineHeightRatio;

                if (isTaroHollow) {
                  return (
                    <g key={`taro-${ci}-${ri}`}>
                      <ellipse cx={mx} cy={my} rx="7" ry="4" fill="#4B3427" />
                      {palette.vineHeightRatio > 0.15 && (
                        <g>
                          <path
                            d={`M ${mx} ${my} L ${mx - 5} ${my - 9} M ${mx} ${my} L ${mx + 5} ${my - 9}`}
                            stroke="#527B50"
                            strokeWidth="1.4"
                          />
                          <ellipse
                            cx={mx - 6}
                            cy={my - 11}
                            rx="5.2"
                            ry="3.6"
                            fill="#527B50"
                            stroke="#231C17"
                            strokeWidth="0.6"
                          />
                          <ellipse
                            cx={mx + 6}
                            cy={my - 11}
                            rx="5.2"
                            ry="3.6"
                            fill="#B6CB87"
                            stroke="#231C17"
                            strokeWidth="0.6"
                          />
                        </g>
                      )}
                    </g>
                  );
                }

                return (
                  <g key={`mound-${ci}-${ri}`}>
                    {/* Earth mound */}
                    <ellipse
                      cx={mx}
                      cy={my}
                      rx="6.2"
                      ry="3.2"
                      fill="#4D3428"
                      opacity="0.85"
                    />
                    {/* Kavatam pole (erected from planting onward) */}
                    {palette.state !== 'clearing' && (
                      <line
                        x1={mx}
                        y1={my}
                        x2={mx}
                        y2={my - poleHeight}
                        stroke="#B8946B"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    )}
                    {/* Twining taytu vine scaled to season */}
                    {palette.vineHeightRatio > 0.12 && (
                      <g>
                        <path
                          d={`M ${mx - 1.5} ${my} Q ${mx + 3.5} ${(my + vineTop) / 2}, ${mx - 1} ${vineTop}`}
                          fill="none"
                          stroke={palette.foliageColor}
                          strokeWidth="1.7"
                        />
                        <circle
                          cx={mx + 2.5}
                          cy={vineTop + 3}
                          r={palette.vineHeightRatio > 0.5 ? 3.2 : 2.1}
                          fill={palette.foliageAccent}
                          opacity="0.9"
                        />
                        {palette.vineHeightRatio > 0.6 && (
                          <circle
                            cx={mx - 2.8}
                            cy={vineTop + 8}
                            r="3"
                            fill={palette.foliageColor}
                          />
                        )}
                      </g>
                    )}
                  </g>
                );
              })
            )}
          </g>
        );
      })}

      {/* Tukulumwala cleared coral limestone heaps along baleko boundaries (incl. hs-tukulumwala at 444,422) */}
      {[
        [356, 248],
        [444, 422],
        [519, 248],
        [684, 248],
        [356, 548],
        [519, 548],
        [684, 548],
      ].map(([sx, sy], idx) => (
        <g key={`stone-${idx}`}>
          <circle cx={sx - 3} cy={sy} r="3.2" fill="#E3DAC4" stroke="#3D2F25" strokeWidth="0.7" />
          <circle cx={sx + 3} cy={sy} r="2.9" fill="#D5C8AE" stroke="#3D2F25" strokeWidth="0.7" />
          <circle cx={sx} cy={sy - 3} r="2.7" fill="#EFE7D4" stroke="#3D2F25" strokeWidth="0.7" />
        </g>
      ))}

      {/* Monumental Kamkokola corner prism structures (aligned to hs-kamkokola 418,222 & hs-towosi 682,222) */}
      {[
        [418, 224],
        [682, 224],
        [362, 258],
        [528, 258],
        [362, 148],
        [678, 148],
      ].map(([kx, ky], idx) => (
        <g key={`kamkokola-${idx}`}>
          <line
            x1={kx}
            y1={ky + 4}
            x2={kx}
            y2={ky - 26}
            stroke="#432A1B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={`M ${kx - 12} ${ky + 4} L ${kx} ${ky - 22} L ${kx + 12} ${ky + 4}`}
            fill="none"
            stroke="#8F6948"
            strokeWidth="1.6"
          />
        </g>
      ))}

      {/* Seasonal Clearing Smoke & Ash Embers (clearing state) */}
      {palette.showClearingSmoke && (
        <g opacity="0.78">
          {[
            [420, 210],
            [595, 295],
            [445, 455],
          ].map(([ex, ey], idx) => (
            <g key={`smoke-${idx}`}>
              <ellipse cx={ex} cy={ey} rx="14" ry="5" fill="#C9BCA6" opacity="0.55" />
              <circle cx={ex - 3} cy={ey} r="2" fill="#DD826D" />
              <path
                d={`M ${ex} ${ey - 2} C ${ex - 12} ${ey - 22}, ${ex + 14} ${ey - 40}, ${ex - 4} ${ey - 64}`}
                fill="none"
                stroke="#EAE2D0"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.52"
              />
            </g>
          ))}
        </g>
      )}

      {/* Seasonal Kalimomyo Conical Harvest Bowers & Peta Baskets (aligned to hs-kalimomyo 654,316) */}
      {palette.showKalimomyoHeaps && (
        <g>
          {[
            [654, 318],
            [486, 336],
            [562, 336],
            [486, 430],
          ].map(([hx, hy], idx) => (
            <g key={`bower-${idx}`} transform={`translate(${hx}, ${hy})`}>
              <polygon
                points="-11,8 0,-18 11,8"
                fill="#D7A464"
                stroke="#231C17"
                strokeWidth="0.9"
              />
              <circle cx="0" cy="-4" r="3" fill="#E8C879" />
              <circle cx="-4" cy="3" r="3" fill="#C68E4E" />
              <circle cx="4" cy="3" r="3" fill="#E8C879" />
              <path
                d="M -13 9 L -4 -20 M 0 9 L 0 -21 M 13 9 L 4 -20"
                stroke="#5E3E28"
                strokeWidth="1.1"
              />
            </g>
          ))}
        </g>
      )}

      {/* Stout Kali Wooden Fence enclosing the Buyagu + West & East Pisila Stiles */}
      <rect
        x="346"
        y="132"
        width="350"
        height="428"
        rx="8"
        fill="none"
        stroke="#5D3E28"
        strokeWidth="5"
      />
      <rect
        x="346"
        y="132"
        width="350"
        height="428"
        rx="8"
        fill="none"
        stroke="#B99368"
        strokeWidth="2"
        strokeDasharray="10 4"
      />
      {/* West, South-West Spur (382,468), & East Pisila Stiles at footpath crossings */}
      {[
        [346, 366],
        [382, 468],
        [696, 366],
      ].map(([px, py]) => (
        <g key={`pisila-${px}-${py}`} transform={`translate(${px}, ${py})`}>
          <rect
            x="-7"
            y="-12"
            width="14"
            height="24"
            rx="2"
            fill="#C9A87A"
            stroke="#231C17"
            strokeWidth="1"
          />
          <line x1="-6" y1="-6" x2="6" y2="-6" stroke="#4D3220" strokeWidth="1.6" />
          <line x1="-6" y1="0" x2="6" y2="0" stroke="#4D3220" strokeWidth="1.6" />
          <line x1="-6" y1="6" x2="6" y2="6" stroke="#4D3220" strokeWidth="1.6" />
        </g>
      ))}

      {/* =================================================================== */}
      {/* ZONE 4: OMARAKANA VILLAGE, KABOMA GROVE & BAKU (x: 700..1000)       */}
      {/* =================================================================== */}
      {/* Uncut Kaboma Sacred Grove Ring framing the village */}
      <ellipse
        cx="854"
        cy="364"
        rx="138"
        ry="216"
        fill="#2F5438"
        opacity="0.88"
        stroke="#1C3624"
        strokeWidth="2"
      />
      {/* Lush Kaboma Banyan & Canopy crowns around the village perimeter */}
      {[
        [746, 210, 24],
        [794, 166, 26],
        [858, 154, 28],
        [922, 172, 25],
        [964, 228, 24],
        [976, 304, 25],
        [974, 418, 25],
        [956, 496, 26],
        [906, 552, 27],
        [842, 566, 26],
        [778, 544, 25],
        [738, 482, 24],
        [726, 416, 21],
        [728, 308, 21],
      ].map(([gx, gy, gr], idx) => (
        <g key={`grove-${idx}`}>
          <circle
            cx={gx}
            cy={gy}
            r={gr}
            fill={idx % 2 === 0 ? '#3D6843' : '#4E7A50'}
            stroke="#1E3824"
            strokeWidth="1"
          />
          <circle cx={gx - 5} cy={gy - 5} r={gr * 0.48} fill="#7CA06C" opacity="0.35" />
        </g>
      ))}

      {/* Village cleared ground & central Baku swept coral-limestone court (Vol. I Fig. 2) */}
      <ellipse
        cx="854"
        cy="364"
        rx="106"
        ry="164"
        fill="#E5D9BF"
        stroke="#795648"
        strokeWidth="1.4"
      />
      <ellipse
        cx="854"
        cy="364"
        rx="62"
        ry="98"
        fill="#F2E9D5"
        stroke="#9A7A5C"
        strokeWidth="1"
        strokeDasharray="5 3"
      />

      {/* Festive Milamala warm illumination on the Baku */}
      {palette.showFestiveGlow && (
        <ellipse cx="854" cy="364" rx="95" ry="135" fill={`url(#${bakuGlow})`} />
      )}

      {/* OUTER CONCENTRIC RING: Family Dwellings (bwala) */}
      {OUTER_DWELLING_ANGLES.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const dx = 854 + Math.cos(rad) * 88;
        const dy = 364 + Math.sin(rad) * 138;
        return (
          <g
            key={`dwelling-${deg}`}
            transform={`translate(${dx}, ${dy}) rotate(${deg + 90})`}
          >
            <rect
              x="-10"
              y="-6"
              width="20"
              height="12"
              rx="3"
              fill="#7A553B"
              stroke="#231C17"
              strokeWidth="1"
            />
            <line x1="-8" y1="0" x2="8" y2="0" stroke="#B48E66" strokeWidth="1.1" />
          </g>
        );
      })}

      {/* INNER CONCENTRIC RING: Elevated Round-Log Bwayma Yam Storehouses */}
      {INNER_BWAYMA_ANGLES.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const bx = 854 + Math.cos(rad) * 58;
        const by = 364 + Math.sin(rad) * 92;
        return (
          <g key={`bwayma-${deg}`} transform={`translate(${bx}, ${by})`}>
            {/* Foundation stones */}
            <circle cx="-6" cy="8" r="2.2" fill="#D8CEB8" stroke="#231C17" strokeWidth="0.6" />
            <circle cx="6" cy="8" r="2.2" fill="#D8CEB8" stroke="#231C17" strokeWidth="0.6" />
            {/* Log cribwork + golden yam fullness visible between logs */}
            <rect
              x="-8"
              y="-3"
              width="16"
              height="10"
              rx="1.2"
              fill="#5D3E28"
              stroke="#231C17"
              strokeWidth="0.85"
            />
            {palette.bwaymaFullness > 0.3 && (
              <rect
                x="-6.2"
                y={6 - palette.bwaymaFullness * 7.5}
                width="12.4"
                height={palette.bwaymaFullness * 7.5}
                fill="#E8C879"
                opacity="0.92"
              />
            )}
            <line x1="-8" y1="0" x2="8" y2="0" stroke="#8C6443" strokeWidth="1.1" />
            <line x1="-8" y1="3.5" x2="8" y2="3.5" stroke="#8C6443" strokeWidth="1.1" />
            {/* Curved thatch roof */}
            <polygon
              points="-10,-3 0,-13 10,-3"
              fill="#B99968"
              stroke="#231C17"
              strokeWidth="0.9"
            />
          </g>
        );
      })}

      {/* Paramount Chief's (Guyau) Great Bwayma standing prominently on the Baku */}
      <g transform="translate(854, 326)">
        <ellipse cx="0" cy="15" rx="18" ry="5" fill="#795648" opacity="0.26" />
        <circle cx="-10" cy="13" r="3" fill="#DCD1BA" stroke="#231C17" strokeWidth="0.8" />
        <circle cx="10" cy="13" r="3" fill="#DCD1BA" stroke="#231C17" strokeWidth="0.8" />
        <rect
          x="-13"
          y="-5"
          width="26"
          height="16"
          rx="1.5"
          fill="#4B311F"
          stroke="#231C17"
          strokeWidth="1.1"
        />
        <rect
          x="-10.5"
          y={10 - Math.max(0.35, palette.bwaymaFullness) * 13}
          width="21"
          height={Math.max(0.35, palette.bwaymaFullness) * 13}
          fill="#E8C879"
        />
        <line x1="-13" y1="-1" x2="13" y2="-1" stroke="#9A714C" strokeWidth="1.4" />
        <line x1="-13" y1="3.5" x2="13" y2="3.5" stroke="#9A714C" strokeWidth="1.4" />
        <line x1="-13" y1="8" x2="13" y2="8" stroke="#9A714C" strokeWidth="1.4" />
        <polygon
          points="-16,-5 0,-22 16,-5"
          fill="#C9A56E"
          stroke="#231C17"
          strokeWidth="1.2"
        />
      </g>

      {/* Festive Milamala display racks on the Baku during storage_festive */}
      {palette.showFestiveGlow && (
        <g transform="translate(854, 396)">
          <line x1="-22" y1="6" x2="22" y2="6" stroke="#795648" strokeWidth="2" />
          {[-14, -5, 5, 14].map((rx) => (
            <circle
              key={rx}
              cx={rx}
              cy="2"
              r="3.4"
              fill="#E8C879"
              stroke="#231C17"
              strokeWidth="0.7"
            />
          ))}
        </g>
      )}

      {/* Paper/limestone subtle museum texture wash */}
      <rect
        x="0"
        y="0"
        width="1000"
        height="680"
        fill={`url(#${paperNoise})`}
        pointerEvents="none"
      />

      {/* =================================================================== */}
      {/* CARTOGRAPHIC ZONE DIVIDERS & BOTTOM SCALE MARGIN                    */}
      {/* =================================================================== */}
      <g opacity="0.74" pointerEvents="none">
        {[180, 340, 700].map((zx) => (
          <line
            key={`zdiv-${zx}`}
            x1={zx}
            y1="78"
            x2={zx}
            y2="652"
            stroke="#F1E9D6"
            strokeOpacity="0.22"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
        ))}
        <rect x="0" y="650" width="1000" height="30" fill="#0D2528" fillOpacity="0.84" />
        <line x1="0" y1="650" x2="1000" y2="650" stroke="#E8C879" strokeOpacity="0.35" strokeWidth="0.9" />
        {[
          { x: 90, label: 'I · REEF & LAGOON' },
          { x: 260, label: 'II · RAYBOAG & ODILA' },
          { x: 520, label: 'III · CONSECRATED BUYAGU GARDEN' },
          { x: 850, label: 'IV · OMARAKANA & BAKU' },
        ].map((z) => (
          <text
            key={z.label}
            x={z.x}
            y="669"
            textAnchor="middle"
            fill="#F1E9D6"
            fontSize="9.5"
            fontFamily="'DM Sans', system-ui, sans-serif"
            letterSpacing="0.11em"
            opacity="0.88"
          >
            {z.label}
          </text>
        ))}
      </g>
    </g>
  );
}

"use client";

import { SKIN_TONES, Measurements, Garment } from "@/lib/constants";

interface Avatar2DProps {
  measurements: Measurements;
  gender: string;
  selectedGarment?: Partial<Garment> | null;
  skinTone?: string;
}

export default function Avatar2D({
  measurements,
  gender,
  selectedGarment,
  skinTone = "light",
}: Avatar2DProps) {
  const m = measurements;
  const skin = SKIN_TONES.find((s) => s.id === skinTone) || SKIN_TONES[1];
  const scale = 0.9;

  const shoulderW = (m.shoulder || 44) * scale * 1.8;
  const chestW = (m.chest || 90) * scale * 0.85;
  const waistW = (m.waist || 75) * scale * 0.85;
  const hipW = (m.hips || 92) * scale * 0.85;
  const torsoH = (m.torso || 52) * scale * 1.8;
  const legH = (m.inseam || 78) * scale * 1.6;
  const armLen = (m.armLength || 60) * scale * 1.5;

  const cx = 200;
  const headTop = 30;
  const headR = 22;
  const neckBot = headTop + headR * 2 + 14;
  const shoulderY = neckBot + 4;
  const waistY = shoulderY + torsoH * 0.55;
  const hipY = shoulderY + torsoH;
  const kneeY = hipY + legH * 0.5;
  const ankleY = hipY + legH;

  const g = selectedGarment;
  const gc = g?.color || "#36363F";
  const gc2 = g?.color ? g.color + "CC" : "#2C2C3A";
  const isTop = g?.category === "tops" || g?.category === "outerwear";
  const isBot = g?.category === "bottoms";
  const isDress = g?.category === "dresses";

  return (
    <svg
      viewBox="0 0 400 520"
      className="w-full max-w-[320px] mx-auto block transition-all duration-500"
    >
      <defs>
        <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skin.gradient[0]} />
          <stop offset="100%" stopColor={skin.gradient[1]} />
        </linearGradient>
        <linearGradient id="garG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={gc} />
          <stop offset="100%" stopColor={gc2} />
        </linearGradient>
        <filter id="sh">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.08" />
        </filter>
      </defs>

      {/* Measurement grid */}
      <g opacity="0.05">
        {[shoulderY, waistY, hipY, kneeY].map((y, i) => (
          <line key={i} x1="50" y1={y} x2="350" y2={y} stroke="#000" strokeDasharray="4 4" />
        ))}
      </g>

      {/* Labels */}
      <g className="text-[7px] fill-gray-400 font-body" style={{ letterSpacing: "1px" }}>
        <text x="352" y={shoulderY + 3}>
          SHOULDER {m.shoulder}cm
        </text>
        <text x="352" y={waistY + 3}>
          WAIST {m.waist}cm
        </text>
        <text x="352" y={hipY + 3}>
          HIP {m.hips}cm
        </text>
      </g>

      {/* Dimension line */}
      <g stroke="#CCC" strokeWidth="0.5" opacity="0.3">
        <line x1={cx - shoulderW / 2 - 22} y1={shoulderY} x2={cx - shoulderW / 2 - 22} y2={hipY} />
        <line x1={cx - shoulderW / 2 - 25} y1={shoulderY} x2={cx - shoulderW / 2 - 19} y2={shoulderY} />
        <line x1={cx - shoulderW / 2 - 25} y1={hipY} x2={cx - shoulderW / 2 - 19} y2={hipY} />
      </g>

      {/* Legs */}
      <g filter="url(#sh)">
        {[-1, 1].map((s, i) => (
          <path
            key={i}
            d={`M${cx + s * 3} ${hipY}
                L${cx + s * hipW * 0.03} ${kneeY}
                L${cx + s * hipW * 0.05} ${ankleY}
                L${cx + s * hipW * 0.17} ${ankleY}
                L${cx + s * hipW * 0.2} ${kneeY}
                L${cx + s * hipW * 0.22} ${hipY} Z`}
            fill={isBot || isDress ? "url(#garG)" : "#36363F"}
            className="transition-[fill] duration-400"
          />
        ))}
      </g>

      {/* Torso */}
      <g filter="url(#sh)">
        <path
          d={`M${cx - shoulderW / 2} ${shoulderY}
              Q${cx - chestW / 2 - 4} ${shoulderY + torsoH * 0.2} ${cx - waistW / 2} ${waistY}
              Q${cx - hipW / 2 + 2} ${hipY - 8} ${cx - hipW / 2 + 6} ${hipY}
              L${cx + hipW / 2 - 6} ${hipY}
              Q${cx + hipW / 2 - 2} ${hipY - 8} ${cx + waistW / 2} ${waistY}
              Q${cx + chestW / 2 + 4} ${shoulderY + torsoH * 0.2} ${cx + shoulderW / 2} ${shoulderY}
              Z`}
          fill={isTop || isDress ? "url(#garG)" : "url(#skinG)"}
          className="transition-[fill] duration-400"
        />
        {(isTop || isDress) && (
          <path
            d={`M${cx - 14} ${shoulderY - 2} L${cx} ${shoulderY + 20} L${cx + 14} ${shoulderY - 2}`}
            fill="none"
            stroke={gc2}
            strokeWidth="1.5"
            opacity="0.5"
          />
        )}
        {isTop && (
          <line
            x1={cx} y1={shoulderY + 12} x2={cx} y2={hipY - 4}
            stroke={gc2} strokeWidth="0.5" opacity="0.25"
          />
        )}
        {isDress && (
          <path
            d={`M${cx - hipW / 2 + 6} ${hipY}
                Q${cx - hipW / 2} ${hipY + legH * 0.4} ${cx - hipW * 0.35} ${hipY + legH * 0.55}
                L${cx + hipW * 0.35} ${hipY + legH * 0.55}
                Q${cx + hipW / 2} ${hipY + legH * 0.4} ${cx + hipW / 2 - 6} ${hipY}
                Z`}
            fill="url(#garG)"
            className="transition-[fill] duration-400"
          />
        )}
        {g?.pattern && g.pattern !== "Solid" && (isTop || isDress) && (
          <g opacity="0.06">
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={i}
                x1={cx - shoulderW / 2 + i * (shoulderW / 8)}
                y1={shoulderY}
                x2={cx - hipW / 2 + i * (hipW / 8)}
                y2={hipY}
                stroke="#000"
                strokeWidth="0.8"
              />
            ))}
          </g>
        )}
      </g>

      {/* Arms */}
      <g filter="url(#sh)">
        {[-1, 1].map((s, i) => {
          const sx = cx + s * shoulderW / 2;
          return (
            <path
              key={i}
              d={`M${sx} ${shoulderY}
                  Q${sx + s * 18} ${shoulderY + armLen * 0.3} ${sx + s * 14} ${shoulderY + armLen * 0.55}
                  L${sx + s * 12} ${shoulderY + armLen}
                  L${sx + s * 2} ${shoulderY + armLen}
                  Q${sx} ${shoulderY + armLen * 0.55} ${sx - s * 2} ${shoulderY + armLen * 0.3}
                  L${sx + s * 4} ${shoulderY + 6}
                  Z`}
              fill={isTop ? gc : "url(#skinG)"}
              className="transition-[fill] duration-400"
            />
          );
        })}
        {[-1, 1].map((s, i) => (
          <ellipse
            key={`h${i}`}
            cx={cx + s * (shoulderW / 2 + 7)}
            cy={shoulderY + armLen + 6}
            rx="6" ry="8"
            fill="url(#skinG)" opacity="0.9"
          />
        ))}
      </g>

      {/* Head */}
      <g filter="url(#sh)">
        <rect x={cx - 8} y={headTop + headR * 2 - 2} width="16" height="16" rx="4" fill="url(#skinG)" />
        <ellipse cx={cx} cy={headTop + headR} rx={headR} ry={headR + 2} fill="url(#skinG)" />
        <circle cx={cx - 7} cy={headTop + headR - 2} r="1.8" fill="#8B7B6B" opacity="0.35" />
        <circle cx={cx + 7} cy={headTop + headR - 2} r="1.8" fill="#8B7B6B" opacity="0.35" />
        <path
          d={`M${cx - 4} ${headTop + headR + 7} Q${cx} ${headTop + headR + 10} ${cx + 4} ${headTop + headR + 7}`}
          fill="none" stroke="#C4A882" strokeWidth="1" opacity="0.3"
        />
        <path
          d={`M${cx - headR + 2} ${headTop + headR - 6}
              Q${cx - headR - 1} ${headTop - 4} ${cx} ${headTop - 7}
              Q${cx + headR + 1} ${headTop - 4} ${cx + headR - 2} ${headTop + headR - 6}`}
          fill="#3A3028" opacity="0.75"
        />
      </g>

      {/* Shoes */}
      <ellipse cx={cx - hipW * 0.11} cy={ankleY + 5} rx="13" ry="6" fill="#1A1A1A" />
      <ellipse cx={cx + hipW * 0.11} cy={ankleY + 5} rx="13" ry="6" fill="#1A1A1A" />
    </svg>
  );
}

"use client";

import { useId, useMemo } from "react";
import { SKIN_TONES, Measurements, Garment } from "@/lib/constants";

/*
  FORME Mannequin — Fashion-flat inspired 2D parametric avatar.

  Key improvements over v1:
  - useId() for unique SVG gradient IDs (fixes re-render / multi-instance bugs)
  - Smoother bezier body curves (fashion-illustration proportions)
  - Garment layers drawn as separate overlays with proper clipping
  - Animated color transitions via inline style (not className, which SVG ignores)
  - Responsive proportions based on actual measurement ratios
*/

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
  // Unique IDs per instance — prevents gradient collisions
  const uid = useId().replace(/:/g, "");
  const skinId = `skin-${uid}`;
  const garmentId = `gar-${uid}`;
  const hairId = `hair-${uid}`;
  const shadowId = `sh-${uid}`;

  const m = measurements;
  const skin = SKIN_TONES.find((s) => s.id === skinTone) || SKIN_TONES[1];

  const g = selectedGarment;
  const garmentColor = g?.color || "#36363F";
  const garmentColorDark = useMemo(() => {
    // Darken the garment color for gradient
    const hex = garmentColor.replace("#", "");
    const r = Math.max(0, parseInt(hex.slice(0, 2), 16) - 20);
    const gv = Math.max(0, parseInt(hex.slice(2, 4), 16) - 20);
    const b = Math.max(0, parseInt(hex.slice(4, 6), 16) - 20);
    return `#${r.toString(16).padStart(2, "0")}${gv.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  }, [garmentColor]);

  const isTop = g?.category === "tops" || g?.category === "outerwear";
  const isBottom = g?.category === "bottoms";
  const isDress = g?.category === "dresses";
  const isOuterwear = g?.category === "outerwear";

  // Fashion-illustration proportions (8-head figure)
  // Scale measurements into avatar space
  const baseH = 175; // reference height
  const heightRatio = (m.torso || 52) / 52;
  const buildRatio = (m.chest || 90) / 90;

  const W = 400;
  const H = 560;
  const cx = W / 2;

  // Key Y landmarks (fashion figure proportions)
  const headTop = 20;
  const headH = 48;
  const chinY = headTop + headH;
  const neckY = chinY + 12;
  const shoulderY = neckY + 8;
  const bustY = shoulderY + 38 * heightRatio;
  const waistY = shoulderY + 68 * heightRatio;
  const hipY = shoulderY + 95 * heightRatio;
  const kneeY = hipY + 85;
  const ankleY = hipY + 170;
  const footY = ankleY + 10;

  // Key X dimensions (proportional to measurements)
  const shoulderHalf = (m.shoulder || 44) * 0.95;
  const bustHalf = (m.chest || 90) * 0.42 * buildRatio;
  const waistHalf = (m.waist || 75) * 0.42 * buildRatio;
  const hipHalf = (m.hips || 92) * 0.42 * buildRatio;
  const armLen = (m.armLength || 60) * 1.4;

  // ─── Body path (smooth bezier mannequin) ───
  const bodyPath = `
    M${cx} ${neckY}
    L${cx - 10} ${neckY + 4}
    L${cx - shoulderHalf} ${shoulderY}
    Q${cx - bustHalf - 2} ${bustY - 10} ${cx - bustHalf} ${bustY}
    Q${cx - waistHalf + 2} ${waistY - 15} ${cx - waistHalf} ${waistY}
    Q${cx - hipHalf + 2} ${hipY - 20} ${cx - hipHalf} ${hipY}
    L${cx + hipHalf} ${hipY}
    Q${cx + hipHalf - 2} ${hipY - 20} ${cx + waistHalf} ${waistY}
    Q${cx + waistHalf - 2} ${waistY - 15} ${cx + bustHalf} ${bustY}
    Q${cx + bustHalf + 2} ${bustY - 10} ${cx + shoulderHalf} ${shoulderY}
    L${cx + 10} ${neckY + 4}
    L${cx} ${neckY}
    Z`;

  // ─── Garment paths ───
  const topPath = `
    M${cx - 16} ${shoulderY - 6}
    L${cx - shoulderHalf - 4} ${shoulderY - 2}
    Q${cx - bustHalf - 4} ${bustY - 8} ${cx - bustHalf - 2} ${bustY}
    Q${cx - waistHalf} ${waistY - 12} ${cx - waistHalf + 2} ${waistY}
    Q${cx - hipHalf + 8} ${hipY - 16} ${cx - hipHalf + 12} ${hipY + 4}
    L${cx + hipHalf - 12} ${hipY + 4}
    Q${cx + hipHalf - 8} ${hipY - 16} ${cx + waistHalf - 2} ${waistY}
    Q${cx + waistHalf} ${waistY - 12} ${cx + bustHalf + 2} ${bustY}
    Q${cx + bustHalf + 4} ${bustY - 8} ${cx + shoulderHalf + 4} ${shoulderY - 2}
    L${cx + 16} ${shoulderY - 6}
    Z`;

  const bottomPath = `
    M${cx - hipHalf + 4} ${waistY - 2}
    Q${cx - hipHalf} ${hipY - 18} ${cx - hipHalf - 2} ${hipY}
    L${cx - hipHalf * 0.5} ${kneeY}
    L${cx - hipHalf * 0.42} ${ankleY - 4}
    L${cx - 4} ${ankleY - 4}
    L${cx - 3} ${kneeY + 4}
    L${cx} ${hipY + 10}
    L${cx + 3} ${kneeY + 4}
    L${cx + 4} ${ankleY - 4}
    L${cx + hipHalf * 0.42} ${ankleY - 4}
    L${cx + hipHalf * 0.5} ${kneeY}
    L${cx + hipHalf + 2} ${hipY}
    Q${cx + hipHalf} ${hipY - 18} ${cx + hipHalf - 4} ${waistY - 2}
    Z`;

  const dressPath = `
    M${cx - 16} ${shoulderY - 6}
    L${cx - shoulderHalf - 4} ${shoulderY - 2}
    Q${cx - bustHalf - 4} ${bustY - 8} ${cx - bustHalf - 2} ${bustY}
    Q${cx - waistHalf} ${waistY - 12} ${cx - waistHalf + 2} ${waistY}
    Q${cx - hipHalf - 6} ${hipY + 10} ${cx - hipHalf - 4} ${kneeY + 20}
    L${cx + hipHalf + 4} ${kneeY + 20}
    Q${cx + hipHalf + 6} ${hipY + 10} ${cx + waistHalf - 2} ${waistY}
    Q${cx + waistHalf} ${waistY - 12} ${cx + bustHalf + 2} ${bustY}
    Q${cx + bustHalf + 4} ${bustY - 8} ${cx + shoulderHalf + 4} ${shoulderY - 2}
    L${cx + 16} ${shoulderY - 6}
    Z`;

  // Arm paths
  const makeArm = (side: 1 | -1) => {
    const sx = cx + side * shoulderHalf;
    const elbowX = sx + side * 14;
    const elbowY = shoulderY + armLen * 0.45;
    const wristX = sx + side * 10;
    const wristY = shoulderY + armLen;
    const armWidth = 14;

    return `
      M${sx} ${shoulderY}
      Q${elbowX + side * 6} ${elbowY - 15} ${elbowX} ${elbowY}
      Q${wristX + side * 4} ${wristY - 20} ${wristX} ${wristY}
      L${wristX - side * armWidth * 0.5} ${wristY}
      Q${elbowX - side * 2} ${wristY - 20} ${elbowX - side * armWidth * 0.6} ${elbowY}
      Q${sx - side * 2} ${elbowY - 15} ${sx - side * 6} ${shoulderY + 8}
      Z`;
  };

  // Leg paths (separate for better garment overlay)
  const makeLeg = (side: 1 | -1) => {
    const hipX = cx + side * hipHalf * 0.28;
    const kneeX = cx + side * hipHalf * 0.24;
    const ankleX = cx + side * hipHalf * 0.2;
    const legW = hipHalf * 0.32;

    return `
      M${hipX - side * legW * 0.3} ${hipY}
      L${kneeX - side * legW * 0.1} ${kneeY}
      L${ankleX - side * legW * 0.05} ${ankleY}
      L${ankleX + side * legW * 0.7} ${ankleY}
      L${kneeX + side * legW * 0.6} ${kneeY}
      L${hipX + side * legW * 0.8} ${hipY}
      Z`;
  };

  // Sleeve (short/long based on garment)
  const makeSleeve = (side: 1 | -1) => {
    const sx = cx + side * (shoulderHalf + 2);
    const sleeveLen = isOuterwear ? armLen * 0.85 : armLen * 0.55;
    const elbowX = sx + side * 14;
    const endX = sx + side * (isOuterwear ? 10 : 12);
    const endY = shoulderY + sleeveLen;
    const w = isOuterwear ? 20 : 16;

    return `
      M${sx + side * 2} ${shoulderY - 2}
      Q${elbowX + side * 8} ${endY - 20} ${endX + side * 2} ${endY}
      L${endX - side * w * 0.6} ${endY}
      Q${elbowX - side * 4} ${endY - 20} ${sx - side * 6} ${shoulderY + 6}
      Z`;
  };

  const t = "transition: fill 0.35s ease, opacity 0.35s ease;";

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full max-w-[320px] mx-auto block"
      style={{ transition: "all 0.4s ease" }}
    >
      <defs>
        <linearGradient id={skinId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skin.gradient[0]} />
          <stop offset="100%" stopColor={skin.gradient[1]} />
        </linearGradient>
        <linearGradient id={garmentId} x1="0" y1="0" x2="0.1" y2="1">
          <stop offset="0%" stopColor={garmentColor} />
          <stop offset="100%" stopColor={garmentColorDark} />
        </linearGradient>
        <linearGradient id={hairId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A3028" />
          <stop offset="100%" stopColor="#221810" />
        </linearGradient>
        <filter id={shadowId}>
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.06" />
        </filter>
      </defs>

      {/* ─── Measurement reference lines ─── */}
      <g opacity="0.06" stroke="#888" strokeDasharray="3 5" strokeWidth="0.5">
        {[
          { y: shoulderY, label: `SHOULDER ${m.shoulder}` },
          { y: waistY, label: `WAIST ${m.waist}` },
          { y: hipY, label: `HIP ${m.hips}` },
        ].map(({ y, label }, i) => (
          <g key={i}>
            <line x1="30" y1={y} x2={W - 30} y2={y} />
            <text
              x={W - 26}
              y={y + 3}
              fontSize="6"
              fill="#999"
              fontFamily="'DM Sans', sans-serif"
              letterSpacing="1"
            >
              {label}
            </text>
          </g>
        ))}
      </g>

      {/* ─── LEGS (below everything) ─── */}
      <g filter={`url(#${shadowId})`}>
        {([1, -1] as const).map((side) => (
          <path
            key={`leg${side}`}
            d={makeLeg(side)}
            fill={`url(#${skinId})`}
            style={{ [t]: "" }}
          />
        ))}
      </g>

      {/* ─── BOTTOM GARMENT (trousers/skirt) ─── */}
      {isBottom && (
        <path
          d={bottomPath}
          fill={`url(#${garmentId})`}
          style={{ transition: "fill 0.35s ease" }}
        />
      )}

      {/* ─── ARMS (skin layer) ─── */}
      <g filter={`url(#${shadowId})`}>
        {([1, -1] as const).map((side) => (
          <path
            key={`arm${side}`}
            d={makeArm(side)}
            fill={`url(#${skinId})`}
          />
        ))}
      </g>

      {/* ─── TORSO (skin) ─── */}
      <g filter={`url(#${shadowId})`}>
        <path d={bodyPath} fill={`url(#${skinId})`} />
      </g>

      {/* ─── TOP GARMENT ─── */}
      {(isTop || isDress) && (
        <g>
          <path
            d={isDress ? dressPath : topPath}
            fill={`url(#${garmentId})`}
            style={{ transition: "fill 0.35s ease" }}
          />
          {/* Collar V-line */}
          <path
            d={`M${cx - 16} ${shoulderY - 4} L${cx} ${shoulderY + 22} L${cx + 16} ${shoulderY - 4}`}
            fill="none"
            stroke={garmentColorDark}
            strokeWidth="1.2"
            opacity="0.4"
          />
          {/* Center seam */}
          {!isDress && (
            <line
              x1={cx}
              y1={shoulderY + 16}
              x2={cx}
              y2={hipY}
              stroke={garmentColorDark}
              strokeWidth="0.5"
              opacity="0.2"
            />
          )}
          {/* Pocket lines for blazer/jacket */}
          {isOuterwear && (
            <g stroke={garmentColorDark} strokeWidth="0.6" opacity="0.15">
              <line x1={cx - waistHalf + 8} y1={waistY + 4} x2={cx - 8} y2={waistY + 4} />
              <line x1={cx + 8} y1={waistY + 4} x2={cx + waistHalf - 8} y2={waistY + 4} />
            </g>
          )}
          {/* Pattern overlay */}
          {g?.pattern && g.pattern !== "Solid" && (
            <g opacity="0.05" clipPath="none">
              {g.pattern === "Pinstripe" &&
                Array.from({ length: 12 }).map((_, i) => (
                  <line
                    key={i}
                    x1={cx - shoulderHalf + i * (shoulderHalf * 2 / 12)}
                    y1={shoulderY}
                    x2={cx - hipHalf + i * (hipHalf * 2 / 12)}
                    y2={isDress ? kneeY + 20 : hipY + 4}
                    stroke="#000"
                    strokeWidth="0.6"
                  />
                ))}
              {g.pattern === "Herringbone" &&
                Array.from({ length: 8 }).map((_, i) => (
                  <g key={i}>
                    <line
                      x1={cx - shoulderHalf + i * (shoulderHalf * 2 / 8)}
                      y1={shoulderY + (i % 2 === 0 ? 0 : 10)}
                      x2={cx - shoulderHalf + i * (shoulderHalf * 2 / 8) + 8}
                      y2={hipY}
                      stroke="#000"
                      strokeWidth="0.5"
                    />
                  </g>
                ))}
              {(g.pattern === "Plaid" || g.pattern === "Gingham") && (
                <>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <line
                      key={`v${i}`}
                      x1={cx - shoulderHalf + 6 + i * (shoulderHalf * 2 / 6)}
                      y1={shoulderY}
                      x2={cx - shoulderHalf + 6 + i * (shoulderHalf * 2 / 6)}
                      y2={hipY}
                      stroke="#000"
                      strokeWidth="0.5"
                    />
                  ))}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <line
                      key={`h${i}`}
                      x1={cx - shoulderHalf}
                      y1={shoulderY + 12 + i * 18}
                      x2={cx + shoulderHalf}
                      y2={shoulderY + 12 + i * 18}
                      stroke="#000"
                      strokeWidth="0.5"
                    />
                  ))}
                </>
              )}
              {g.pattern === "Houndstooth" &&
                Array.from({ length: 60 }).map((_, i) => {
                  const row = Math.floor(i / 10);
                  const col = i % 10;
                  const x = cx - shoulderHalf + 8 + col * ((shoulderHalf * 2 - 16) / 10);
                  const y = shoulderY + 6 + row * 12;
                  if ((row + col) % 2 === 0) {
                    return (
                      <rect key={i} x={x} y={y} width="4" height="4" fill="#000" opacity="0.4" />
                    );
                  }
                  return null;
                })}
            </g>
          )}
        </g>
      )}

      {/* ─── SLEEVES (over arms) ─── */}
      {isTop && (
        <g>
          {([1, -1] as const).map((side) => (
            <path
              key={`sleeve${side}`}
              d={makeSleeve(side)}
              fill={`url(#${garmentId})`}
              style={{ transition: "fill 0.35s ease" }}
            />
          ))}
        </g>
      )}

      {/* ─── HANDS ─── */}
      {([1, -1] as const).map((side) => {
        const sx = cx + side * shoulderHalf;
        const handX = sx + side * 10;
        const handY = shoulderY + armLen + 4;
        return (
          <ellipse
            key={`hand${side}`}
            cx={handX}
            cy={handY}
            rx="6"
            ry="9"
            fill={`url(#${skinId})`}
            opacity="0.9"
          />
        );
      })}

      {/* ─── HEAD ─── */}
      <g filter={`url(#${shadowId})`}>
        {/* Neck */}
        <rect
          x={cx - 9}
          y={chinY - 4}
          width="18"
          height="20"
          rx="6"
          fill={`url(#${skinId})`}
        />
        {/* Head */}
        <ellipse
          cx={cx}
          cy={headTop + headH / 2}
          rx={headH * 0.42}
          ry={headH * 0.52}
          fill={`url(#${skinId})`}
        />
        {/* Eyes */}
        <circle cx={cx - 8} cy={headTop + headH * 0.42} r="1.8" fill="#8B7B6B" opacity="0.3" />
        <circle cx={cx + 8} cy={headTop + headH * 0.42} r="1.8" fill="#8B7B6B" opacity="0.3" />
        {/* Subtle mouth */}
        <path
          d={`M${cx - 5} ${headTop + headH * 0.62} Q${cx} ${headTop + headH * 0.67} ${cx + 5} ${headTop + headH * 0.62}`}
          fill="none"
          stroke="#C4A882"
          strokeWidth="0.8"
          opacity="0.25"
        />
        {/* Hair */}
        <path
          d={`M${cx - headH * 0.38} ${headTop + headH * 0.35}
              Q${cx - headH * 0.45} ${headTop - 4} ${cx} ${headTop - 6}
              Q${cx + headH * 0.45} ${headTop - 4} ${cx + headH * 0.38} ${headTop + headH * 0.35}`}
          fill={`url(#${hairId})`}
          opacity="0.8"
        />
      </g>

      {/* ─── SHOES ─── */}
      <g>
        {([1, -1] as const).map((side) => (
          <g key={`shoe${side}`}>
            <ellipse
              cx={cx + side * hipHalf * 0.24}
              cy={ankleY + 6}
              rx="14"
              ry="6"
              fill="#151515"
            />
            <ellipse
              cx={cx + side * hipHalf * 0.24}
              cy={ankleY + 4}
              rx="13"
              ry="4"
              fill="#222"
            />
          </g>
        ))}
      </g>

      {/* ─── Collar neckline detail (on top of everything) ─── */}
      {isTop && g?.collar && (
        <g opacity="0.3" stroke={garmentColorDark} strokeWidth="0.8" fill="none">
          {g.collar === "Mandarin" && (
            <rect
              x={cx - 12}
              y={shoulderY - 10}
              width="24"
              height="8"
              rx="2"
              stroke={garmentColorDark}
              fill={garmentColor}
              opacity="0.5"
            />
          )}
          {g.collar === "Spread" && (
            <>
              <path d={`M${cx - 18} ${shoulderY - 6} L${cx - 6} ${shoulderY + 4} L${cx} ${shoulderY - 2}`} />
              <path d={`M${cx + 18} ${shoulderY - 6} L${cx + 6} ${shoulderY + 4} L${cx} ${shoulderY - 2}`} />
            </>
          )}
          {g.collar === "Button-Down" && (
            <>
              <path d={`M${cx - 14} ${shoulderY - 4} L${cx - 4} ${shoulderY + 6}`} />
              <path d={`M${cx + 14} ${shoulderY - 4} L${cx + 4} ${shoulderY + 6}`} />
              <circle cx={cx - 9} cy={shoulderY + 2} r="1.5" fill={garmentColorDark} />
              <circle cx={cx + 9} cy={shoulderY + 2} r="1.5" fill={garmentColorDark} />
            </>
          )}
        </g>
      )}

      {/* ─── Buttons for dress shirts / blazers ─── */}
      {isTop && !isDress && (
        <g opacity="0.15">
          {Array.from({ length: isOuterwear ? 3 : 5 }).map((_, i) => (
            <circle
              key={i}
              cx={cx}
              cy={shoulderY + 24 + i * ((hipY - shoulderY - 24) / (isOuterwear ? 3 : 5))}
              r="1.5"
              fill={garmentColorDark}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

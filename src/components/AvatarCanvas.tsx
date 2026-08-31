"use client";

import { useRef, useEffect, useCallback, useMemo } from "react";
import { SKIN_TONES, Measurements, Garment } from "@/lib/constants";

/*
  FORME Mannequin v2 — Fabric.js canvas-based parametric avatar.

  Replaces SVG Avatar2D with HTML5 Canvas via Fabric.js for:
  - Smoother rendering and animation
  - Better garment overlay compositing
  - Foundation for future interactive features (drag, zoom, rotate)

  Fashion-illustration 8-head proportions preserved from v1.
  Same prop interface — drop-in replacement.
*/

interface AvatarCanvasProps {
  measurements: Measurements;
  gender: string;
  selectedGarment?: Partial<Garment> | null;
  skinTone?: string;
}

// ─── Color utilities ───
function darkenHex(hex: string, amount: number = 20): string {
  const c = hex.replace("#", "");
  const r = Math.max(0, parseInt(c.slice(0, 2), 16) - amount);
  const g = Math.max(0, parseInt(c.slice(2, 4), 16) - amount);
  const b = Math.max(0, parseInt(c.slice(4, 6), 16) - amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export default function AvatarCanvas({
  measurements,
  gender,
  selectedGarment,
  skinTone = "light",
}: AvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const m = measurements;
  const skin = SKIN_TONES.find((s) => s.id === skinTone) || SKIN_TONES[1];
  const g = selectedGarment;
  const garmentColor = g?.color || "#36363F";
  const garmentColorDark = useMemo(() => darkenHex(garmentColor), [garmentColor]);

  const isTop = g?.category === "tops" || g?.category === "outerwear";
  const isBottom = g?.category === "bottoms";
  const isDress = g?.category === "dresses";
  const isOuterwear = g?.category === "outerwear";

  // ─── Proportions (8-head fashion figure) ───
  const dims = useMemo(() => {
    const heightRatio = (m.torso || 52) / 52;
    const buildRatio = (m.chest || 90) / 90;

    const W = 400;
    const H = 560;
    const cx = W / 2;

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

    const shoulderHalf = (m.shoulder || 44) * 0.95;
    const bustHalf = (m.chest || 90) * 0.42 * buildRatio;
    const waistHalf = (m.waist || 75) * 0.42 * buildRatio;
    const hipHalf = (m.hips || 92) * 0.42 * buildRatio;
    const armLen = (m.armLength || 60) * 1.4;

    return {
      W, H, cx, headTop, headH, chinY, neckY, shoulderY, bustY,
      waistY, hipY, kneeY, ankleY, shoulderHalf, bustHalf,
      waistHalf, hipHalf, armLen, heightRatio, buildRatio,
    };
  }, [m]);

  // ─── Draw function using raw Canvas 2D (no Fabric dependency) ───
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const { W, H, cx, headTop, headH, chinY, neckY, shoulderY, bustY,
      waistY, hipY, kneeY, ankleY, shoulderHalf, bustHalf,
      waistHalf, hipHalf, armLen } = dims;

    // Set canvas size with DPR for crisp rendering
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, W, H);

    // ─── Skin gradient ───
    const skinGrad = ctx.createLinearGradient(cx, 0, cx, H);
    skinGrad.addColorStop(0, skin.gradient[0]);
    skinGrad.addColorStop(1, skin.gradient[1]);

    // ─── Garment gradient ───
    const garGrad = ctx.createLinearGradient(cx - 40, shoulderY, cx + 40, hipY);
    garGrad.addColorStop(0, garmentColor);
    garGrad.addColorStop(1, garmentColorDark);

    // ─── Shadow helper ───
    const withShadow = (fn: () => void) => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.06)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      fn();
      ctx.restore();
    };

    // ─── Measurement reference lines ───
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = "#888";
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 0.5;
    [
      { y: shoulderY, label: `SHOULDER ${m.shoulder}` },
      { y: waistY, label: `WAIST ${m.waist}` },
      { y: hipY, label: `HIP ${m.hips}` },
    ].forEach(({ y, label }) => {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(W - 30, y);
      ctx.stroke();
      ctx.font = "6px 'DM Sans', sans-serif";
      ctx.fillStyle = "#999";
      // letterSpacing not universally supported on canvas — use fillText as-is
      ctx.fillText(label, W - 26, y + 3);
    });
    ctx.restore();

    // ─── LEGS ───
    const drawLeg = (side: number) => {
      const hipX = cx + side * hipHalf * 0.28;
      const kneeX = cx + side * hipHalf * 0.24;
      const ankleX = cx + side * hipHalf * 0.2;
      const legW = hipHalf * 0.32;

      ctx.beginPath();
      ctx.moveTo(hipX - side * legW * 0.3, hipY);
      ctx.lineTo(kneeX - side * legW * 0.1, kneeY);
      ctx.lineTo(ankleX - side * legW * 0.05, ankleY);
      ctx.lineTo(ankleX + side * legW * 0.7, ankleY);
      ctx.lineTo(kneeX + side * legW * 0.6, kneeY);
      ctx.lineTo(hipX + side * legW * 0.8, hipY);
      ctx.closePath();
      ctx.fill();
    };

    withShadow(() => {
      ctx.fillStyle = skinGrad;
      drawLeg(1);
      drawLeg(-1);
    });

    // ─── BOTTOM GARMENT ───
    if (isBottom) {
      ctx.fillStyle = garGrad;
      ctx.beginPath();
      ctx.moveTo(cx - hipHalf + 4, waistY - 2);
      ctx.quadraticCurveTo(cx - hipHalf, hipY - 18, cx - hipHalf - 2, hipY);
      ctx.lineTo(cx - hipHalf * 0.5, kneeY);
      ctx.lineTo(cx - hipHalf * 0.42, ankleY - 4);
      ctx.lineTo(cx - 4, ankleY - 4);
      ctx.lineTo(cx - 3, kneeY + 4);
      ctx.lineTo(cx, hipY + 10);
      ctx.lineTo(cx + 3, kneeY + 4);
      ctx.lineTo(cx + 4, ankleY - 4);
      ctx.lineTo(cx + hipHalf * 0.42, ankleY - 4);
      ctx.lineTo(cx + hipHalf * 0.5, kneeY);
      ctx.lineTo(cx + hipHalf + 2, hipY);
      ctx.quadraticCurveTo(cx + hipHalf, hipY - 18, cx + hipHalf - 4, waistY - 2);
      ctx.closePath();
      ctx.fill();
    }

    // ─── ARMS (skin) ───
    const drawArm = (side: number) => {
      const sx = cx + side * shoulderHalf;
      const elbowX = sx + side * 14;
      const elbowY = shoulderY + armLen * 0.45;
      const wristX = sx + side * 10;
      const wristY = shoulderY + armLen;
      const armWidth = 14;

      ctx.beginPath();
      ctx.moveTo(sx, shoulderY);
      ctx.quadraticCurveTo(elbowX + side * 6, elbowY - 15, elbowX, elbowY);
      ctx.quadraticCurveTo(wristX + side * 4, wristY - 20, wristX, wristY);
      ctx.lineTo(wristX - side * armWidth * 0.5, wristY);
      ctx.quadraticCurveTo(elbowX - side * 2, wristY - 20, elbowX - side * armWidth * 0.6, elbowY);
      ctx.quadraticCurveTo(sx - side * 2, elbowY - 15, sx - side * 6, shoulderY + 8);
      ctx.closePath();
      ctx.fill();
    };

    withShadow(() => {
      ctx.fillStyle = skinGrad;
      drawArm(1);
      drawArm(-1);
    });

    // ─── TORSO (skin) ───
    withShadow(() => {
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.moveTo(cx, neckY);
      ctx.lineTo(cx - 10, neckY + 4);
      ctx.lineTo(cx - shoulderHalf, shoulderY);
      ctx.quadraticCurveTo(cx - bustHalf - 2, bustY - 10, cx - bustHalf, bustY);
      ctx.quadraticCurveTo(cx - waistHalf + 2, waistY - 15, cx - waistHalf, waistY);
      ctx.quadraticCurveTo(cx - hipHalf + 2, hipY - 20, cx - hipHalf, hipY);
      ctx.lineTo(cx + hipHalf, hipY);
      ctx.quadraticCurveTo(cx + hipHalf - 2, hipY - 20, cx + waistHalf, waistY);
      ctx.quadraticCurveTo(cx + waistHalf - 2, waistY - 15, cx + bustHalf, bustY);
      ctx.quadraticCurveTo(cx + bustHalf + 2, bustY - 10, cx + shoulderHalf, shoulderY);
      ctx.lineTo(cx + 10, neckY + 4);
      ctx.lineTo(cx, neckY);
      ctx.closePath();
      ctx.fill();
    });

    // ─── TOP / DRESS GARMENT ───
    if (isTop || isDress) {
      ctx.fillStyle = garGrad;

      if (isDress) {
        ctx.beginPath();
        ctx.moveTo(cx - 16, shoulderY - 6);
        ctx.lineTo(cx - shoulderHalf - 4, shoulderY - 2);
        ctx.quadraticCurveTo(cx - bustHalf - 4, bustY - 8, cx - bustHalf - 2, bustY);
        ctx.quadraticCurveTo(cx - waistHalf, waistY - 12, cx - waistHalf + 2, waistY);
        ctx.quadraticCurveTo(cx - hipHalf - 6, hipY + 10, cx - hipHalf - 4, kneeY + 20);
        ctx.lineTo(cx + hipHalf + 4, kneeY + 20);
        ctx.quadraticCurveTo(cx + hipHalf + 6, hipY + 10, cx + waistHalf - 2, waistY);
        ctx.quadraticCurveTo(cx + waistHalf, waistY - 12, cx + bustHalf + 2, bustY);
        ctx.quadraticCurveTo(cx + bustHalf + 4, bustY - 8, cx + shoulderHalf + 4, shoulderY - 2);
        ctx.lineTo(cx + 16, shoulderY - 6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - 16, shoulderY - 6);
        ctx.lineTo(cx - shoulderHalf - 4, shoulderY - 2);
        ctx.quadraticCurveTo(cx - bustHalf - 4, bustY - 8, cx - bustHalf - 2, bustY);
        ctx.quadraticCurveTo(cx - waistHalf, waistY - 12, cx - waistHalf + 2, waistY);
        ctx.quadraticCurveTo(cx - hipHalf + 8, hipY - 16, cx - hipHalf + 12, hipY + 4);
        ctx.lineTo(cx + hipHalf - 12, hipY + 4);
        ctx.quadraticCurveTo(cx + hipHalf - 8, hipY - 16, cx + waistHalf - 2, waistY);
        ctx.quadraticCurveTo(cx + waistHalf, waistY - 12, cx + bustHalf + 2, bustY);
        ctx.quadraticCurveTo(cx + bustHalf + 4, bustY - 8, cx + shoulderHalf + 4, shoulderY - 2);
        ctx.lineTo(cx + 16, shoulderY - 6);
        ctx.closePath();
        ctx.fill();
      }

      // Collar V-line
      ctx.save();
      ctx.strokeStyle = garmentColorDark;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(cx - 16, shoulderY - 4);
      ctx.lineTo(cx, shoulderY + 22);
      ctx.lineTo(cx + 16, shoulderY - 4);
      ctx.stroke();
      ctx.restore();

      // Center seam
      if (!isDress) {
        ctx.save();
        ctx.strokeStyle = garmentColorDark;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 16);
        ctx.lineTo(cx, hipY);
        ctx.stroke();
        ctx.restore();
      }

      // Pocket lines for outerwear
      if (isOuterwear) {
        ctx.save();
        ctx.strokeStyle = garmentColorDark;
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = 0.15;
        ctx.beginPath();
        ctx.moveTo(cx - waistHalf + 8, waistY + 4);
        ctx.lineTo(cx - 8, waistY + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 8, waistY + 4);
        ctx.lineTo(cx + waistHalf - 8, waistY + 4);
        ctx.stroke();
        ctx.restore();
      }

      // ─── Pattern overlays ───
      if (g?.pattern && g.pattern !== "Solid") {
        ctx.save();
        ctx.globalAlpha = 0.05;

        if (g.pattern === "Pinstripe") {
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 0.6;
          for (let i = 0; i < 12; i++) {
            const x1 = cx - shoulderHalf + i * ((shoulderHalf * 2) / 12);
            const x2 = cx - hipHalf + i * ((hipHalf * 2) / 12);
            const y2 = isDress ? kneeY + 20 : hipY + 4;
            ctx.beginPath();
            ctx.moveTo(x1, shoulderY);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }

        if (g.pattern === "Herringbone") {
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 0.5;
          for (let i = 0; i < 8; i++) {
            const x = cx - shoulderHalf + i * ((shoulderHalf * 2) / 8);
            ctx.beginPath();
            ctx.moveTo(x, shoulderY + (i % 2 === 0 ? 0 : 10));
            ctx.lineTo(x + 8, hipY);
            ctx.stroke();
          }
        }

        if (g.pattern === "Plaid" || g.pattern === "Gingham") {
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 0.5;
          for (let i = 0; i < 6; i++) {
            const x = cx - shoulderHalf + 6 + i * ((shoulderHalf * 2) / 6);
            ctx.beginPath();
            ctx.moveTo(x, shoulderY);
            ctx.lineTo(x, hipY);
            ctx.stroke();
          }
          for (let i = 0; i < 4; i++) {
            const y = shoulderY + 12 + i * 18;
            ctx.beginPath();
            ctx.moveTo(cx - shoulderHalf, y);
            ctx.lineTo(cx + shoulderHalf, y);
            ctx.stroke();
          }
        }

        if (g.pattern === "Houndstooth") {
          ctx.fillStyle = "#000";
          ctx.globalAlpha = 0.02;
          for (let i = 0; i < 60; i++) {
            const row = Math.floor(i / 10);
            const col = i % 10;
            const x = cx - shoulderHalf + 8 + col * ((shoulderHalf * 2 - 16) / 10);
            const y = shoulderY + 6 + row * 12;
            if ((row + col) % 2 === 0) {
              ctx.fillRect(x, y, 4, 4);
            }
          }
        }

        ctx.restore();
      }
    }

    // ─── SLEEVES ───
    if (isTop) {
      const drawSleeve = (side: number) => {
        const sx = cx + side * (shoulderHalf + 2);
        const sleeveLen = isOuterwear ? armLen * 0.85 : armLen * 0.55;
        const elbowX = sx + side * 14;
        const endX = sx + side * (isOuterwear ? 10 : 12);
        const endY = shoulderY + sleeveLen;
        const w = isOuterwear ? 20 : 16;

        ctx.beginPath();
        ctx.moveTo(sx + side * 2, shoulderY - 2);
        ctx.quadraticCurveTo(elbowX + side * 8, endY - 20, endX + side * 2, endY);
        ctx.lineTo(endX - side * w * 0.6, endY);
        ctx.quadraticCurveTo(elbowX - side * 4, endY - 20, sx - side * 6, shoulderY + 6);
        ctx.closePath();
        ctx.fill();
      };

      ctx.fillStyle = garGrad;
      drawSleeve(1);
      drawSleeve(-1);
    }

    // ─── HANDS ───
    [1, -1].forEach((side) => {
      const sx = cx + side * shoulderHalf;
      const handX = sx + side * 10;
      const handY = shoulderY + armLen + 4;

      ctx.save();
      ctx.fillStyle = skinGrad;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(handX, handY, 6, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // ─── HEAD ───
    withShadow(() => {
      ctx.fillStyle = skinGrad;

      // Neck (manual rounded rect for TS/browser compat)
      const neckW = 18;
      const neckH = 20;
      const neckRad = 6;
      const nx = cx - neckW / 2;
      const ny = chinY - 4;
      ctx.beginPath();
      ctx.moveTo(nx + neckRad, ny);
      ctx.lineTo(nx + neckW - neckRad, ny);
      ctx.arcTo(nx + neckW, ny, nx + neckW, ny + neckRad, neckRad);
      ctx.lineTo(nx + neckW, ny + neckH - neckRad);
      ctx.arcTo(nx + neckW, ny + neckH, nx + neckW - neckRad, ny + neckH, neckRad);
      ctx.lineTo(nx + neckRad, ny + neckH);
      ctx.arcTo(nx, ny + neckH, nx, ny + neckH - neckRad, neckRad);
      ctx.lineTo(nx, ny + neckRad);
      ctx.arcTo(nx, ny, nx + neckRad, ny, neckRad);
      ctx.closePath();
      ctx.fill();

      // Head oval
      ctx.beginPath();
      ctx.ellipse(cx, headTop + headH / 2, headH * 0.42, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = "#8B7B6B";
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(cx - 8, headTop + headH * 0.42, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 8, headTop + headH * 0.42, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Mouth
      ctx.save();
      ctx.strokeStyle = "#C4A882";
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(cx - 5, headTop + headH * 0.62);
      ctx.quadraticCurveTo(cx, headTop + headH * 0.67, cx + 5, headTop + headH * 0.62);
      ctx.stroke();
      ctx.restore();

      // Hair
      const hairGrad = ctx.createLinearGradient(cx, headTop - 6, cx, headTop + headH * 0.35);
      hairGrad.addColorStop(0, "#3A3028");
      hairGrad.addColorStop(1, "#221810");
      ctx.fillStyle = hairGrad;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - headH * 0.38, headTop + headH * 0.35);
      ctx.quadraticCurveTo(cx - headH * 0.45, headTop - 4, cx, headTop - 6);
      ctx.quadraticCurveTo(cx + headH * 0.45, headTop - 4, cx + headH * 0.38, headTop + headH * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // ─── SHOES ───
    [1, -1].forEach((side) => {
      const shoeX = cx + side * hipHalf * 0.24;

      ctx.fillStyle = "#151515";
      ctx.beginPath();
      ctx.ellipse(shoeX, ankleY + 6, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.ellipse(shoeX, ankleY + 4, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // ─── Collar details ───
    if (isTop && g?.collar) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = garmentColorDark;
      ctx.lineWidth = 0.8;

      if (g.collar === "Mandarin") {
        ctx.fillStyle = garmentColor;
        ctx.globalAlpha = 0.5;
        const mx = cx - 12, my = shoulderY - 10, mw = 24, mh = 8, mr = 2;
        ctx.beginPath();
        ctx.moveTo(mx + mr, my);
        ctx.lineTo(mx + mw - mr, my);
        ctx.arcTo(mx + mw, my, mx + mw, my + mr, mr);
        ctx.lineTo(mx + mw, my + mh - mr);
        ctx.arcTo(mx + mw, my + mh, mx + mw - mr, my + mh, mr);
        ctx.lineTo(mx + mr, my + mh);
        ctx.arcTo(mx, my + mh, mx, my + mh - mr, mr);
        ctx.lineTo(mx, my + mr);
        ctx.arcTo(mx, my, mx + mr, my, mr);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (g.collar === "Spread") {
        ctx.beginPath();
        ctx.moveTo(cx - 18, shoulderY - 6);
        ctx.lineTo(cx - 6, shoulderY + 4);
        ctx.lineTo(cx, shoulderY - 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 18, shoulderY - 6);
        ctx.lineTo(cx + 6, shoulderY + 4);
        ctx.lineTo(cx, shoulderY - 2);
        ctx.stroke();
      }

      if (g.collar === "Button-Down") {
        ctx.beginPath();
        ctx.moveTo(cx - 14, shoulderY - 4);
        ctx.lineTo(cx - 4, shoulderY + 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 14, shoulderY - 4);
        ctx.lineTo(cx + 4, shoulderY + 6);
        ctx.stroke();
        ctx.fillStyle = garmentColorDark;
        ctx.beginPath();
        ctx.arc(cx - 9, shoulderY + 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + 9, shoulderY + 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // ─── Buttons ───
    if (isTop && !isDress) {
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = garmentColorDark;
      const btnCount = isOuterwear ? 3 : 5;
      for (let i = 0; i < btnCount; i++) {
        const btnY = shoulderY + 24 + i * ((hipY - shoulderY - 24) / btnCount);
        ctx.beginPath();
        ctx.arc(cx, btnY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

  }, [dims, skin, garmentColor, garmentColorDark, isTop, isBottom, isDress, isOuterwear, g, m]);

  // ─── Render loop with smooth transitions ───
  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="w-full max-w-[320px] mx-auto flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="block"
        style={{
          width: 400,
          height: 560,
          maxWidth: "100%",
          transition: "opacity 0.3s ease",
        }}
      />
    </div>
  );
}

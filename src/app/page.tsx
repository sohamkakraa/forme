"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function LandingPage() {
  const [fadeIn, setFadeIn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFadeIn(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-forme-dark text-forme-snow font-body overflow-hidden">
      {/* Hero */}
      <div
        className="min-h-screen flex flex-col justify-center items-center text-center px-6 relative transition-all duration-1000 ease-forme"
        style={{
          opacity: fadeIn ? 1 : 0,
          transform: fadeIn ? "translateY(0)" : "translateY(20px)",
        }}
      >
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.03] grid-bg pointer-events-none" />

        {/* Floating measurement annotations */}
        {[
          { top: "12%", left: "6%", rot: -12, text: "SHOULDER — 44CM", w: 200 },
          { bottom: "22%", right: "8%", rot: 8, text: "INSEAM — 82CM", w: 160 },
          { top: "35%", right: "5%", rot: -5, text: "CHEST — 96CM", w: 140 },
          { bottom: "35%", left: "4%", rot: 15, text: "WAIST — 78CM", w: 120 },
        ].map((a, i) => (
          <div
            key={i}
            className="absolute opacity-[0.06] hidden md:block pointer-events-none"
            style={{
              top: a.top,
              left: a.left,
              bottom: a.bottom,
              right: a.right,
              transform: `rotate(${a.rot}deg)`,
            }}
          >
            <svg width={a.w} height="2">
              <line x1="0" y1="1" x2={a.w} y2="1" stroke="#FFF" strokeWidth="1" />
            </svg>
            <div className="text-[8px] tracking-[3px] mt-1 font-body">{a.text}</div>
          </div>
        ))}

        <div className="relative z-10 flex flex-col items-center">
          <div className="text-[11px] tracking-[6px] uppercase mb-10 opacity-50">
            AI-Powered Bespoke Design
          </div>

          <h1 className="font-heading font-light leading-[1.05] max-w-4xl mx-auto mb-8 text-[clamp(36px,8vw,96px)] -tracking-wide text-center">
            Your wardrobe,
            <br />
            <em className="italic opacity-70">precisely</em> yours
          </h1>

          <p className="text-base leading-relaxed max-w-md opacity-45 font-light mb-12 text-center">
            Design every piece to your exact measurements. Our AI builds your digital twin,
            you craft the wardrobe, we find it in the real world.
          </p>

          <Link
            href="/profile"
            className="inline-block bg-forme-snow text-forme-dark px-12 py-4 text-xs tracking-[4px] uppercase
              font-body transition-all duration-300 hover:bg-forme-warm hover:-translate-y-0.5
              no-underline cursor-pointer"
          >
            Begin Building
          </Link>
        </div>

        <div className="absolute bottom-10 flex gap-8 md:gap-12 text-[10px] tracking-[3px] uppercase opacity-30">
          <span>Body Scan</span>
          <span>·</span>
          <span>Design Studio</span>
          <span>·</span>
          <span>Source Globally</span>
        </div>
      </div>

      {/* Features */}
      <div className="px-6 md:px-10 py-24 md:py-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16 max-w-6xl mx-auto">
        {[
          {
            num: "01",
            title: "Body Profile",
            desc: "Enter your basics or upload a photo. AI estimates your measurements with precision. Edit anything — you're in control.",
          },
          {
            num: "02",
            title: "Design Studio",
            desc: "Choose garment type, fabric, cut, color, and every detail. Or describe what you want and let AI generate it.",
          },
          {
            num: "03",
            title: "Smart Wardrobe",
            desc: "Build your complete wardrobe. See every piece on your avatar. Mix, match, and curate capsule collections.",
          },
          {
            num: "04",
            title: "Source & Shop",
            desc: "We search global retailers for matches. No match? We find bespoke tailors near you who can make it reality.",
          },
        ].map((f) => (
          <div key={f.num} className="border-t border-white/10 pt-8">
            <div className="text-[11px] tracking-[4px] opacity-30 mb-4">
              {f.num}
            </div>
            <h3 className="font-heading text-2xl md:text-[28px] font-light mb-4">
              {f.title}
            </h3>
            <p className="text-sm leading-relaxed opacity-45 font-light">
              {f.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Coming Soon */}
      <div className="px-6 md:px-10 py-20 md:py-24 text-center border-t border-white/5">
        <div className="text-[11px] tracking-[6px] uppercase opacity-30 mb-8">
          Coming Soon
        </div>
        <div className="flex justify-center gap-4 md:gap-8 flex-wrap">
          {[
            "3D Avatar Rendering",
            "Photo-to-Measurements AI",
            "AR Try-On",
            "Tailor Network",
            "Capsule AI Advisor",
          ].map((f) => (
            <div
              key={f}
              className="px-4 md:px-6 py-3 border border-white/10 rounded-full text-xs tracking-wider opacity-40"
            >
              {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

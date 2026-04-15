"use client";

import Link from "next/link";
import { useForme } from "@/context/FormeContext";
import { StepHeader, Btn, FadeIn } from "@/components/ui";

export default function WardrobePage() {
  const { wardrobe, removeFromWardrobe } = useForme();

  return (
    <div className="min-h-screen bg-forme-snow font-body text-forme-ink">
      <div className="max-w-5xl mx-auto px-6 md:px-10 pt-24 md:pt-28 pb-16">
        <FadeIn>
          <StepHeader num="03" title="Your Wardrobe" />

          {wardrobe.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-5 opacity-15">✂️</div>
              <div className="text-base opacity-40 mb-8 font-heading">
                Your wardrobe is empty. Start designing.
              </div>
              <Link href="/studio">
                <Btn>Go to Design Studio</Btn>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {wardrobe.map((g) => (
                  <div
                    key={g.id}
                    className="border border-gray-100 bg-white p-6 relative rounded-sm
                      transition-all duration-300 hover:border-gray-300 hover:-translate-y-0.5"
                  >
                    <button
                      onClick={() => removeFromWardrobe(g.id)}
                      className="absolute top-3 right-3 bg-transparent border-none cursor-pointer
                        text-base opacity-30 hover:opacity-60 transition-opacity"
                    >
                      ×
                    </button>
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-12 h-12 rounded border border-black/5"
                        style={{
                          background: `linear-gradient(135deg, ${g.color}, ${g.color}CC)`,
                        }}
                      />
                      <div>
                        <div className="text-[15px] font-heading">{g.name}</div>
                        <div className="text-[11px] opacity-40 capitalize">
                          {g.category}
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] opacity-50 leading-8">
                      <div>
                        {g.fabric} · {g.colorName}
                      </div>
                      <div>
                        {g.cut}
                        {g.collar ? ` · ${g.collar}` : ""}
                      </div>
                      {g.pattern !== "Solid" && <div>{g.pattern}</div>}
                    </div>
                    {g.aiConfidence && (
                      <div className="mt-2 text-[10px] opacity-30 tracking-wide">
                        AI-GENERATED
                      </div>
                    )}
                  </div>
                ))}

                {/* Add more */}
                <Link
                  href="/studio"
                  className="border-2 border-dashed border-gray-200 flex flex-col items-center
                    justify-center p-10 cursor-pointer min-h-[180px] rounded-sm
                    transition-colors hover:border-gray-400 no-underline text-forme-ink"
                >
                  <div className="text-3xl opacity-20 mb-2">+</div>
                  <div className="text-[11px] tracking-wider uppercase opacity-30">
                    Add Garment
                  </div>
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-gray-100">
                <div className="text-sm opacity-50">
                  {wardrobe.length} piece{wardrobe.length !== 1 ? "s" : ""} designed
                  <span className="mx-4 opacity-40">·</span>
                  {new Set(wardrobe.map((g) => g.category)).size} categor
                  {new Set(wardrobe.map((g) => g.category)).size !== 1
                    ? "ies"
                    : "y"}
                </div>
                <Link href="/source">
                  <Btn>Find Sources →</Btn>
                </Link>
              </div>
            </>
          )}
        </FadeIn>
      </div>
    </div>
  );
}

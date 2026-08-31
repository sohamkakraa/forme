"use client";

import { useState } from "react";
import { useForme } from "@/context/FormeContext";
import AvatarCanvas from "@/components/AvatarCanvas";
import { StepHeader, Btn, Label, Input, Select, FadeIn } from "@/components/ui";
import {
  GARMENT_TYPES, COLORS, FABRICS, CUT_TYPES, COLLAR_TYPES, CUFF_TYPES, PATTERNS,
  GarmentCategory,
} from "@/lib/constants";
import Link from "next/link";

export default function StudioPage() {
  const {
    profile, measurements, wardrobe, currentDesign, setCurrentDesign,
    addToWardrobe, skinTone, apiKey, setApiKey,
  } = useForme();

  const [designMode, setDesignMode] = useState<"builder" | "ai">("builder");
  const [selectedCategory, setSelectedCategory] = useState<GarmentCategory>("tops");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResponse, setAiResponse] = useState<Record<string, unknown> | null>(null);

  const parseWithClaude = async () => {
    if (!aiPrompt.trim() || !apiKey) {
      setAiError(!apiKey ? "Enter your Anthropic API key." : "");
      return;
    }
    setAiLoading(true);
    setAiError("");
    setAiResponse(null);

    try {
      const res = await fetch("/api/parse-garment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt, apiKey }),
      });
      const data = await res.json();

      if (data.error) throw new Error(data.error);

      setAiResponse(data);
      const mc = COLORS.find((c) => c.name === data.colorName) || COLORS[0];
      setCurrentDesign({
        name: data.name,
        category: data.category,
        garmentType: data.garmentType,
        color: mc.hex,
        colorName: mc.name,
        fabric: data.fabric,
        cut: data.cut,
        collar: data.collar || "Spread",
        cuff: data.cuff || "Button",
        pattern: data.pattern || "Solid",
        description: aiPrompt,
        aiConfidence: data.confidence,
        aiNotes: data.notes,
      });
    } catch (e: unknown) {
      setAiError(e instanceof Error ? e.message : "Parse failed");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddToWardrobe = () => {
    if (currentDesign && currentDesign.name && currentDesign.category) {
      addToWardrobe(currentDesign as Omit<typeof currentDesign & { id: number }, "id">);
    }
  };

  return (
    <div className="min-h-screen bg-forme-snow font-body text-forme-ink">
      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-24 md:pt-28 pb-16">
        <FadeIn>
          {/* Header + mode toggle */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10">
            <StepHeader num="02" title="Design Studio" />
            <div className="flex gap-2 mb-12">
              {(["builder", "ai"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setDesignMode(m)}
                  className={`px-6 py-2.5 border text-[11px] tracking-wider uppercase font-body
                    rounded-sm cursor-pointer transition-all
                    ${designMode === m
                      ? "border-forme-ink bg-forme-ink text-forme-snow"
                      : "border-gray-200 bg-transparent text-forme-ink hover:border-gray-400"
                    }`}
                >
                  {m === "ai" ? "AI Describe" : "Builder"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-12 items-start">
            {/* Controls */}
            <div>
              {designMode === "ai" ? (
                /* ─── AI MODE ─── */
                <div>
                  <div className="mb-6 p-5 bg-forme-cream rounded">
                    <Label>Anthropic API Key</Label>
                    <Input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-ant-..."
                      className="!text-[13px] !font-mono"
                    />
                    <div className="text-[11px] opacity-35 mt-2">
                      Used server-side via API route. Never stored.
                    </div>
                  </div>

                  <div className="mb-6">
                    <Label>Describe your garment</Label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="A navy double-breasted blazer in Italian wool with gold buttons, slim fit, peak lapel..."
                      rows={4}
                      className="w-full px-4 py-3.5 border border-gray-200 bg-white text-[15px]
                        font-body text-forme-ink outline-none rounded-sm resize-y
                        leading-relaxed min-h-[120px] focus:border-forme-stone transition-colors"
                    />
                  </div>

                  <Btn onClick={parseWithClaude} disabled={aiLoading || !aiPrompt.trim()}>
                    {aiLoading ? "Parsing with Claude..." : "Generate Design"}
                  </Btn>

                  {aiError && (
                    <div className="mt-4 p-4 bg-red-50 rounded text-[13px] text-red-700">
                      {aiError}
                    </div>
                  )}

                  {aiResponse && (
                    <div className="mt-6 p-5 bg-forme-cream rounded">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[11px] tracking-[3px] uppercase opacity-40">
                          AI Parse Result
                        </span>
                        <span
                          className={`text-[11px] px-3 py-1 rounded-full
                            ${(aiResponse.confidence as number) > 0.8
                              ? "bg-green-50 text-green-700"
                              : "bg-yellow-50 text-yellow-700"
                            }`}
                        >
                          {Math.round((aiResponse.confidence as number) * 100)}% confidence
                        </span>
                      </div>
                      <div className="text-[13px] leading-8 opacity-70">
                        {Object.entries(aiResponse)
                          .filter(([k]) => !["confidence", "notes"].includes(k))
                          .map(([k, v]) => (
                            <div key={k}>
                              <strong className="opacity-50 capitalize">{k}:</strong>{" "}
                              {String(v)}
                            </div>
                          ))}
                      </div>
                      {aiResponse.notes && (
                        <div className="mt-3 text-xs opacity-50 italic">
                          Note: {String(aiResponse.notes)}
                        </div>
                      )}
                    </div>
                  )}

                  {currentDesign && designMode === "ai" && (
                    <Btn onClick={handleAddToWardrobe} full className="mt-6">
                      Add to Wardrobe +
                    </Btn>
                  )}
                </div>
              ) : (
                /* ─── BUILDER MODE ─── */
                <div>
                  {/* Category tabs */}
                  <div className="flex gap-3 md:gap-4 mb-8 border-b border-gray-100 pb-4 overflow-x-auto">
                    {(Object.keys(GARMENT_TYPES) as GarmentCategory[]).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`bg-transparent border-none pb-3 text-xs tracking-wider uppercase
                          font-body cursor-pointer whitespace-nowrap -mb-[17px] pb-[15px]
                          ${selectedCategory === cat
                            ? "text-forme-ink border-b-2 border-forme-ink"
                            : "text-gray-400 border-b-2 border-transparent"
                          }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Garment grid */}
                  <div className="mb-7">
                    <Label>Garment Type</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {GARMENT_TYPES[selectedCategory]?.map((g) => (
                        <button
                          key={g.id}
                          onClick={() =>
                            setCurrentDesign((d) => ({
                              ...(d || {}),
                              category: selectedCategory,
                              garmentType: g.id,
                              name: g.name,
                              color: d?.color || "#36363F",
                              colorName: d?.colorName || "Charcoal",
                              fabric: d?.fabric || "Italian Wool",
                              cut: d?.cut || "Regular",
                              collar: d?.collar || "Spread",
                              cuff: d?.cuff || "Button",
                              pattern: d?.pattern || "Solid",
                            }))
                          }
                          className={`py-4 px-3 border text-center rounded-sm transition-all cursor-pointer
                            ${currentDesign?.garmentType === g.id
                              ? "border-forme-ink bg-forme-bone"
                              : "border-gray-100 bg-white hover:border-gray-300"
                            }`}
                        >
                          <div className="text-xl mb-1.5">{g.icon}</div>
                          <div className="text-[11px] tracking-wide">{g.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {currentDesign && (
                    <>
                      {/* Color */}
                      <div className="mb-7">
                        <Label>Color — {currentDesign.colorName}</Label>
                        <div className="flex gap-2 flex-wrap">
                          {COLORS.map((c) => (
                            <div
                              key={c.id}
                              onClick={() =>
                                setCurrentDesign((d) =>
                                  d ? { ...d, color: c.hex, colorName: c.name } : null
                                )
                              }
                              className={`w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110
                                ${currentDesign.color === c.hex
                                  ? "ring-2 ring-forme-ink ring-offset-2"
                                  : "ring-1 ring-gray-200"
                                }
                                ${["white", "ivory"].includes(c.id) ? "shadow-inner" : ""}`}
                              style={{ background: c.hex }}
                              title={c.name}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Fabric */}
                      <div className="mb-7">
                        <Label>Fabric</Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {FABRICS.map((f) => (
                            <button
                              key={f.id}
                              onClick={() =>
                                setCurrentDesign((d) =>
                                  d ? { ...d, fabric: f.name } : null
                                )
                              }
                              className={`px-4 py-3 border text-left flex justify-between items-center
                                font-body text-xs rounded-sm cursor-pointer transition-all
                                ${currentDesign.fabric === f.name
                                  ? "border-forme-ink bg-forme-bone"
                                  : "border-gray-100 bg-white hover:border-gray-300"
                                }`}
                            >
                              <span>{f.name}</span>
                              <span className="opacity-30 text-[11px]">{f.price}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Cut, Pattern, Collar, Cuff */}
                      <div className="grid grid-cols-2 gap-5 mb-7">
                        <div>
                          <Label>Cut</Label>
                          <Select
                            value={currentDesign.cut}
                            onChange={(e) =>
                              setCurrentDesign((d) =>
                                d ? { ...d, cut: e.target.value } : null
                              )
                            }
                          >
                            {CUT_TYPES.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </Select>
                        </div>
                        <div>
                          <Label>Pattern</Label>
                          <Select
                            value={currentDesign.pattern}
                            onChange={(e) =>
                              setCurrentDesign((d) =>
                                d ? { ...d, pattern: e.target.value } : null
                              )
                            }
                          >
                            {PATTERNS.map((p) => (
                              <option key={p}>{p}</option>
                            ))}
                          </Select>
                        </div>
                        {(selectedCategory === "tops" ||
                          selectedCategory === "outerwear") && (
                          <>
                            <div>
                              <Label>Collar</Label>
                              <Select
                                value={currentDesign.collar}
                                onChange={(e) =>
                                  setCurrentDesign((d) =>
                                    d ? { ...d, collar: e.target.value } : null
                                  )
                                }
                              >
                                {COLLAR_TYPES.map((c) => (
                                  <option key={c}>{c}</option>
                                ))}
                              </Select>
                            </div>
                            <div>
                              <Label>Cuff</Label>
                              <Select
                                value={currentDesign.cuff}
                                onChange={(e) =>
                                  setCurrentDesign((d) =>
                                    d ? { ...d, cuff: e.target.value } : null
                                  )
                                }
                              >
                                {CUFF_TYPES.map((c) => (
                                  <option key={c}>{c}</option>
                                ))}
                              </Select>
                            </div>
                          </>
                        )}
                      </div>

                      <Btn onClick={handleAddToWardrobe} full>
                        Add to Wardrobe +
                      </Btn>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Preview */}
            <div className="lg:sticky lg:top-24 bg-forme-bone rounded p-6">
              <div className="text-[11px] tracking-[4px] uppercase opacity-40 mb-4 text-center">
                Live Preview
              </div>
              <AvatarCanvas
                measurements={measurements}
                gender={profile.gender}
                selectedGarment={currentDesign}
                skinTone={skinTone}
              />
              {currentDesign && (
                <div className="mt-5 pt-4 border-t border-black/5">
                  <div className="text-base font-heading mb-2">
                    {currentDesign.name}
                  </div>
                  <div className="text-[11px] opacity-50 leading-7">
                    {currentDesign.fabric} · {currentDesign.cut} ·{" "}
                    {currentDesign.colorName}
                    {currentDesign.collar
                      ? ` · ${currentDesign.collar} Collar`
                      : ""}
                    {currentDesign.pattern !== "Solid"
                      ? ` · ${currentDesign.pattern}`
                      : ""}
                  </div>
                  {currentDesign.aiConfidence && (
                    <div className="mt-2 text-[10px] opacity-40 tracking-wide">
                      AI-GENERATED ·{" "}
                      {Math.round(currentDesign.aiConfidence * 100)}% CONFIDENCE
                    </div>
                  )}
                </div>
              )}

              {wardrobe.length > 0 && (
                <div className="mt-4 pt-4 border-t border-black/5">
                  <div className="text-[10px] tracking-[3px] uppercase opacity-30 mb-3">
                    Wardrobe ({wardrobe.length})
                  </div>
                  {wardrobe.slice(-3).map((g) => (
                    <div key={g.id} className="flex items-center gap-2.5 mb-2">
                      <div
                        className="w-6 h-6 rounded-full border border-gray-200 shrink-0"
                        style={{ background: g.color }}
                      />
                      <span className="text-xs opacity-60">{g.name}</span>
                    </div>
                  ))}
                  <Link href="/wardrobe">
                    <Btn ghost full className="mt-3 text-center">
                      View Wardrobe →
                    </Btn>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

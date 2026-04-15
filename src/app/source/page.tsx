"use client";

import { useState } from "react";
import { useForme } from "@/context/FormeContext";
import { StepHeader, Btn, Label, Input, FadeIn } from "@/components/ui";
import { Garment } from "@/lib/constants";

export default function SourcePage() {
  const { wardrobe, measurements, profile, apiKey, setApiKey, sourcingResults, setSourcingResults } = useForme();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const sourceGarment = async (garment: Garment) => {
    if (!apiKey) return;
    setLoadingId(garment.id);
    try {
      const res = await fetch("/api/source-garment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ garment, apiKey }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSourcingResults((prev) => ({ ...prev, [garment.id]: data }));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Sourcing failed";
      setSourcingResults((prev) => ({ ...prev, [garment.id]: { error: msg } }));
    } finally {
      setLoadingId(null);
    }
  };

  const sourceAll = async () => {
    for (const g of wardrobe) {
      if (!sourcingResults[g.id]) await sourceGarment(g);
    }
  };

  const exportPDF = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>FORME Measurements</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
<style>
body{font-family:'DM Sans',sans-serif;color:#1A1A2E;max-width:700px;margin:40px auto;padding:0 40px}
h1{font-family:'Cormorant Garamond',serif;font-weight:300;font-size:36px;margin-bottom:8px}
.sub{font-size:12px;letter-spacing:4px;text-transform:uppercase;opacity:.4;margin-bottom:40px}
.sec{margin-bottom:32px}.st{font-size:10px;letter-spacing:4px;text-transform:uppercase;opacity:.4;margin-bottom:16px;border-bottom:1px solid #EEE;padding-bottom:8px}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:8px 32px}
.m{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F5F5F5}
.ml{text-transform:capitalize;opacity:.6}.mv{font-weight:500}
.g{padding:16px;border:1px solid #EEE;margin-bottom:12px;border-radius:4px}
.gn{font-family:'Cormorant Garamond',serif;font-size:18px;margin-bottom:4px}
.gd{font-size:12px;opacity:.5}
.ft{margin-top:60px;padding-top:20px;border-top:1px solid #EEE;font-size:11px;opacity:.3;text-align:center;letter-spacing:2px}
@media print{body{margin:20px}}
</style></head><body>
<h1>FORME</h1><div class="sub">Bespoke Measurement Card</div>
<div class="sec"><div class="st">Profile</div><div class="gr">
<div class="m"><span class="ml">Gender</span><span class="mv">${profile.gender}</span></div>
<div class="m"><span class="ml">Height</span><span class="mv">${profile.height} cm</span></div>
<div class="m"><span class="ml">Weight</span><span class="mv">${profile.weight} kg</span></div>
</div></div>
<div class="sec"><div class="st">Measurements</div><div class="gr">
${Object.entries(measurements).map(([k, v]) =>
  `<div class="m"><span class="ml">${k.replace(/([A-Z])/g, " $1")}</span><span class="mv">${v} cm</span></div>`
).join("")}
</div></div>
<div class="sec"><div class="st">Wardrobe (${wardrobe.length})</div>
${wardrobe.map((g) => `<div class="g"><div class="gn">${g.name}</div><div class="gd">${g.fabric} · ${g.colorName} · ${g.cut}${g.collar ? ` · ${g.collar}` : ""}</div></div>`).join("")}
</div>
<div class="ft">FORME · BESPOKE WARDROBE BUILDER · ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toUpperCase()}</div>
</body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  return (
    <div className="min-h-screen bg-forme-snow font-body text-forme-ink">
      <div className="max-w-5xl mx-auto px-6 md:px-10 pt-24 md:pt-28 pb-16">
        <FadeIn>
          <StepHeader
            num="04"
            title="Source & Shop"
            subtitle="AI-powered sourcing across global retailers and bespoke tailors."
          />

          {/* API Key */}
          {!apiKey && (
            <div className="p-5 bg-yellow-50 rounded mb-8">
              <Label>Anthropic API Key Required</Label>
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-ant-..."
                className="!text-[13px] !font-mono"
              />
            </div>
          )}

          {/* Source All */}
          {apiKey && wardrobe.some((g) => !sourcingResults[g.id]) && (
            <div className="mb-8">
              <Btn onClick={sourceAll} disabled={!!loadingId}>
                {loadingId ? "Sourcing..." : "Source All Garments with AI"}
              </Btn>
            </div>
          )}

          {/* Garment cards */}
          {wardrobe.map((g) => {
            const r = sourcingResults[g.id];
            const isLoading = loadingId === g.id;

            return (
              <div key={g.id} className="border border-gray-100 mb-6 bg-white rounded-sm overflow-hidden">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-5 md:px-7 border-b border-gray-50">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded border border-black/5 shrink-0"
                      style={{ background: `linear-gradient(135deg, ${g.color}, ${g.color}CC)` }}
                    />
                    <div>
                      <div className="text-[15px] font-heading">{g.name}</div>
                      <div className="text-[11px] opacity-40">
                        {g.fabric} · {g.colorName} · {g.cut}
                      </div>
                    </div>
                  </div>
                  {!r && !isLoading && (
                    <Btn ghost onClick={() => sourceGarment(g)} className="!px-5 !py-2">
                      Source with AI
                    </Btn>
                  )}
                  {isLoading && (
                    <div className="text-[11px] opacity-40 tracking-wider animate-pulse">
                      ANALYZING...
                    </div>
                  )}
                </div>

                {/* Results */}
                {r && !r.error && (
                  <div className="p-5 md:px-7">
                    {/* Retail */}
                    <div className="text-[10px] tracking-[3px] uppercase opacity-30 mb-4">
                      Retail Matches
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-7">
                      {(r.retailMatches || []).map((m, i) => (
                        <div key={i} className="p-4 border border-gray-50 rounded">
                          <div className="flex justify-between mb-2">
                            <span className="text-[13px] font-medium">{m.store}</span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full
                                ${m.matchPercent > 85
                                  ? "bg-green-50 text-green-700"
                                  : m.matchPercent > 70
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-red-50 text-red-700"
                                }`}
                            >
                              {m.matchPercent}%
                            </span>
                          </div>
                          <div className="text-xs mb-1">{m.productName}</div>
                          <div className="text-xs opacity-50 mb-2">{m.priceRange}</div>
                          {m.matchNotes && (
                            <div className="text-[11px] opacity-40 italic mb-2">
                              {m.matchNotes}
                            </div>
                          )}
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-2 border border-gray-200 text-[10px] tracking-wider
                              uppercase text-center no-underline text-forme-ink rounded-sm
                              hover:border-gray-400 transition-colors"
                          >
                            Visit Store →
                          </a>
                        </div>
                      ))}
                    </div>

                    {/* Bespoke */}
                    <div className="text-[10px] tracking-[3px] uppercase opacity-30 mb-4">
                      Bespoke Tailors
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                      {(r.bespokeOptions || []).map((t, i) => (
                        <div key={i} className="p-4 border border-gray-50 rounded bg-forme-snow">
                          <div className="flex justify-between mb-2">
                            <span className="text-[13px] font-medium">{t.name}</span>
                            <span className="text-[11px] opacity-40">★ {t.rating}</span>
                          </div>
                          <div className="text-[11px] opacity-50 leading-7">
                            <div>{t.city} · {t.turnaround}</div>
                            <div>{t.estimatedCost}</div>
                            <div className="italic">{t.specialty}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tips */}
                    {(r.fabricSuggestion || r.stylingTip) && (
                      <div className="p-4 bg-forme-cream rounded text-xs leading-relaxed opacity-70">
                        {r.fabricSuggestion && (
                          <div>
                            <strong>Fabric:</strong> {r.fabricSuggestion}
                          </div>
                        )}
                        {r.stylingTip && (
                          <div>
                            <strong>Styling:</strong> {r.stylingTip}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {r?.error && (
                  <div className="p-5 md:px-7 text-red-700 text-[13px]">
                    Error: {r.error}
                  </div>
                )}
              </div>
            );
          })}

          {/* PDF Export */}
          <div className="mt-12 p-8 bg-forme-cream rounded flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <div className="text-base font-heading mb-1.5">
                Export Your Measurements
              </div>
              <div className="text-xs opacity-50">
                PDF with your measurements & wardrobe for any tailor.
              </div>
            </div>
            <Btn onClick={exportPDF} className="shrink-0">
              Download PDF ↓
            </Btn>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForme } from "@/context/FormeContext";
import AvatarCanvas from "@/components/AvatarCanvas";
import { StepHeader, Btn, Label, Input, FadeIn } from "@/components/ui";
import { SKIN_TONES } from "@/lib/constants";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, setProfile, measurements, setMeasurements, skinTone, setSkinTone } = useForme();
  const [editing, setEditing] = useState(false);
  const hasData = !!(profile.height && profile.weight && profile.gender);

  return (
    <div className="min-h-screen bg-forme-snow font-body text-forme-ink">
      <div className="max-w-5xl mx-auto px-6 md:px-10 pt-24 md:pt-28 pb-16">
        <FadeIn>
          <StepHeader num="01" title="Body Profile" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            {/* Form */}
            <div>
              {/* Gender */}
              <div className="mb-9">
                <Label>Gender</Label>
                <div className="flex gap-3">
                  {["male", "female", "non-binary"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setProfile((p) => ({ ...p, gender: g }))}
                      className={`flex-1 py-3.5 border text-xs tracking-wider uppercase font-body
                        rounded-sm transition-all duration-300 cursor-pointer
                        ${profile.gender === g
                          ? "border-forme-ink bg-forme-ink text-forme-snow"
                          : "border-gray-200 bg-transparent text-forme-ink hover:border-gray-400"
                        }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Height / Weight */}
              <div className="grid grid-cols-2 gap-5 mb-9">
                <div>
                  <Label>Height (cm)</Label>
                  <Input
                    type="number"
                    value={profile.height}
                    placeholder="175"
                    onChange={(e) => setProfile((p) => ({ ...p, height: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    value={profile.weight}
                    placeholder="75"
                    onChange={(e) => setProfile((p) => ({ ...p, weight: e.target.value }))}
                  />
                </div>
              </div>

              {/* Skin Tone */}
              <div className="mb-9">
                <Label>Skin Tone</Label>
                <div className="flex gap-2.5">
                  {SKIN_TONES.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => setSkinTone(s.id)}
                      className={`w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110
                        ${skinTone === s.id ? "ring-2 ring-forme-ink ring-offset-2" : "ring-1 ring-gray-200"}`}
                      style={{
                        background: `linear-gradient(135deg, ${s.gradient[0]}, ${s.gradient[1]})`,
                      }}
                      title={s.name}
                    />
                  ))}
                </div>
              </div>

              {/* Photo Upload */}
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-10 text-center mb-9
                hover:border-gray-400 transition-colors cursor-pointer">
                <div className="text-3xl mb-3 opacity-30">📸</div>
                <div className="text-[13px] opacity-50 mb-1">
                  Upload full-body photo (optional)
                </div>
                <div className="text-[11px] opacity-30">Coming Soon</div>
              </div>

              {/* Measurements */}
              {hasData && (
                <div className="bg-forme-cream p-7 rounded">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-[11px] tracking-[4px] uppercase opacity-50">
                      Estimated Measurements
                    </span>
                    <Btn ghost onClick={() => setEditing(!editing)} className="!px-4 !py-1.5">
                      {editing ? "Done" : "Edit"}
                    </Btn>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(measurements).map(([key, val]) => (
                      <div
                        key={key}
                        className="flex justify-between items-center py-2 border-b border-black/5"
                      >
                        <span className="text-xs capitalize opacity-60">
                          {key.replace(/([A-Z])/g, " $1")}
                        </span>
                        {editing ? (
                          <input
                            type="number"
                            value={val}
                            onChange={(e) =>
                              setMeasurements((m) => ({
                                ...m,
                                [key]: parseInt(e.target.value) || 0,
                              }))
                            }
                            className="w-[60px] text-right border border-gray-300 px-2 py-1
                              text-[13px] font-body bg-white rounded-sm"
                          />
                        ) : (
                          <span className="text-sm font-medium">{val} cm</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Btn
                onClick={() => router.push("/studio")}
                disabled={!hasData}
                full
                className="mt-8"
              >
                Continue to Design Studio →
              </Btn>
            </div>

            {/* Avatar Preview */}
            <div className="lg:sticky lg:top-24 bg-forme-bone rounded p-8 flex flex-col items-center">
              <div className="text-[11px] tracking-[4px] uppercase opacity-40 mb-6">
                Preview
              </div>
              <AvatarCanvas
                measurements={measurements}
                gender={profile.gender || "male"}
                skinTone={skinTone}
              />
              {hasData && (
                <div className="mt-6 text-center">
                  <div className="text-2xl font-heading font-light">
                    {profile.height}cm · {profile.weight}kg
                  </div>
                  <div className="text-[11px] tracking-wider uppercase opacity-40 mt-1">
                    {profile.gender}
                  </div>
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

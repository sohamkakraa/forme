"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { Profile, Measurements, Garment, SourcingResult, estimateMeasurements } from "@/lib/constants";

interface FormeState {
  profile: Profile;
  setProfile: (fn: (p: Profile) => Profile) => void;
  measurements: Measurements;
  setMeasurements: (fn: (m: Measurements) => Measurements) => void;
  wardrobe: Garment[];
  addToWardrobe: (garment: Omit<Garment, "id">) => void;
  removeFromWardrobe: (id: number) => void;
  currentDesign: Partial<Garment> | null;
  setCurrentDesign: (fn: ((d: Partial<Garment> | null) => Partial<Garment> | null) | Partial<Garment> | null) => void;
  skinTone: string;
  setSkinTone: (tone: string) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  sourcingResults: Record<number, SourcingResult>;
  setSourcingResults: (fn: (r: Record<number, SourcingResult>) => Record<number, SourcingResult>) => void;
}

const FormeContext = createContext<FormeState | null>(null);

export function FormeProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>({ gender: "", height: "", weight: "" });
  const [measurements, setMeasurements] = useState<Measurements>({
    chest: 90, waist: 75, hips: 92, shoulder: 44,
    armLength: 60, inseam: 78, neck: 37, torso: 52,
  });
  const [wardrobe, setWardrobe] = useState<Garment[]>([]);
  const [currentDesign, setCurrentDesignRaw] = useState<Partial<Garment> | null>(null);
  const [skinTone, setSkinTone] = useState("light");
  const [apiKey, setApiKey] = useState("");
  const [sourcingResults, setSourcingResults] = useState<Record<number, SourcingResult>>({});

  useEffect(() => {
    if (profile.height && profile.weight && profile.gender) {
      setMeasurements(() => estimateMeasurements(profile.height, profile.weight, profile.gender));
    }
  }, [profile.height, profile.weight, profile.gender]);

  const addToWardrobe = useCallback((garment: Omit<Garment, "id">) => {
    setWardrobe((prev) => [...prev, { ...garment, id: Date.now() } as Garment]);
    setCurrentDesignRaw(null);
  }, []);

  const removeFromWardrobe = useCallback((id: number) => {
    setWardrobe((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const setCurrentDesign = useCallback(
    (fn: ((d: Partial<Garment> | null) => Partial<Garment> | null) | Partial<Garment> | null) => {
      if (typeof fn === "function") {
        setCurrentDesignRaw(fn);
      } else {
        setCurrentDesignRaw(fn);
      }
    },
    []
  );

  return (
    <FormeContext.Provider
      value={{
        profile, setProfile,
        measurements, setMeasurements,
        wardrobe, addToWardrobe, removeFromWardrobe,
        currentDesign, setCurrentDesign,
        skinTone, setSkinTone,
        apiKey, setApiKey,
        sourcingResults, setSourcingResults,
      }}
    >
      {children}
    </FormeContext.Provider>
  );
}

export function useForme() {
  const ctx = useContext(FormeContext);
  if (!ctx) throw new Error("useForme must be used within FormeProvider");
  return ctx;
}

/* ═══════════════════════════════════════════════════════════════
   FORME — Constants & Data
   ═══════════════════════════════════════════════════════════════ */

export type GarmentCategory = "tops" | "bottoms" | "outerwear" | "dresses";

export interface Fabric {
  id: string;
  name: string;
  price: string;
  weight: string;
  texture: string;
}

export interface Color {
  id: string;
  name: string;
  hex: string;
}

export interface GarmentType {
  id: string;
  name: string;
  icon: string;
}

export interface SkinTone {
  id: string;
  name: string;
  gradient: [string, string];
}

export interface Garment {
  id: number;
  name: string;
  category: GarmentCategory;
  garmentType: string;
  color: string;
  colorName: string;
  fabric: string;
  cut: string;
  collar: string;
  cuff: string;
  pattern: string;
  description?: string;
  aiConfidence?: number;
  aiNotes?: string;
}

export interface Profile {
  gender: string;
  height: string;
  weight: string;
}

export interface Measurements {
  chest: number;
  waist: number;
  hips: number;
  shoulder: number;
  armLength: number;
  inseam: number;
  neck: number;
  torso: number;
}

export interface SourcingResult {
  retailMatches?: {
    store: string;
    productName: string;
    matchPercent: number;
    priceRange: string;
    url: string;
    matchNotes: string;
  }[];
  bespokeOptions?: {
    name: string;
    city: string;
    rating: string;
    estimatedCost: string;
    turnaround: string;
    specialty: string;
  }[];
  fabricSuggestion?: string;
  stylingTip?: string;
  error?: string;
}

export const FABRICS: Fabric[] = [
  { id: "italian-wool", name: "Italian Wool", price: "€€€", weight: "Medium", texture: "smooth" },
  { id: "japanese-denim", name: "Japanese Denim", price: "€€", weight: "Heavy", texture: "twill" },
  { id: "egyptian-cotton", name: "Egyptian Cotton", price: "€€", weight: "Light", texture: "poplin" },
  { id: "irish-linen", name: "Irish Linen", price: "€€", weight: "Light", texture: "natural" },
  { id: "cashmere", name: "Mongolian Cashmere", price: "€€€€", weight: "Light", texture: "knit" },
  { id: "silk-twill", name: "Silk Twill", price: "€€€€", weight: "Light", texture: "lustrous" },
  { id: "merino-wool", name: "Merino Wool", price: "€€€", weight: "Medium", texture: "fine" },
  { id: "organic-cotton", name: "Organic Cotton", price: "€", weight: "Medium", texture: "jersey" },
];

export const COLORS: Color[] = [
  { id: "midnight", name: "Midnight", hex: "#1A1A2E" },
  { id: "charcoal", name: "Charcoal", hex: "#36363F" },
  { id: "slate", name: "Slate", hex: "#5A5A6E" },
  { id: "stone", name: "Stone", hex: "#A09B8F" },
  { id: "sand", name: "Sand", hex: "#C4B5A0" },
  { id: "ivory", name: "Ivory", hex: "#F5F0EB" },
  { id: "white", name: "White", hex: "#FAFAF8" },
  { id: "navy", name: "Navy", hex: "#1B2A4A" },
  { id: "forest", name: "Forest", hex: "#2D3B2D" },
  { id: "burgundy", name: "Burgundy", hex: "#5B2333" },
  { id: "camel", name: "Camel", hex: "#C19A6B" },
  { id: "black", name: "Black", hex: "#0A0A0A" },
];

export const GARMENT_TYPES: Record<GarmentCategory, GarmentType[]> = {
  tops: [
    { id: "dress-shirt", name: "Dress Shirt", icon: "👔" },
    { id: "casual-shirt", name: "Casual Shirt", icon: "👕" },
    { id: "t-shirt", name: "T-Shirt", icon: "🎽" },
    { id: "polo", name: "Polo", icon: "🏇" },
    { id: "sweater", name: "Sweater", icon: "🧶" },
    { id: "blazer", name: "Blazer", icon: "🤵" },
  ],
  bottoms: [
    { id: "trousers", name: "Trousers", icon: "👖" },
    { id: "chinos", name: "Chinos", icon: "🦿" },
    { id: "jeans", name: "Jeans", icon: "👖" },
    { id: "shorts", name: "Shorts", icon: "🩳" },
    { id: "skirt", name: "Skirt", icon: "💃" },
  ],
  outerwear: [
    { id: "overcoat", name: "Overcoat", icon: "🧥" },
    { id: "jacket", name: "Jacket", icon: "🧥" },
    { id: "parka", name: "Parka", icon: "❄️" },
    { id: "vest", name: "Vest", icon: "🦺" },
  ],
  dresses: [
    { id: "midi-dress", name: "Midi Dress", icon: "👗" },
    { id: "maxi-dress", name: "Maxi Dress", icon: "👗" },
    { id: "shirt-dress", name: "Shirt Dress", icon: "👗" },
  ],
};

export const COLLAR_TYPES = ["Spread", "Button-Down", "Mandarin", "Camp", "Point", "Cutaway"] as const;
export const CUT_TYPES = ["Slim", "Regular", "Relaxed", "Oversized", "Tailored"] as const;
export const CUFF_TYPES = ["Button", "French", "Barrel", "Ribbed", "None"] as const;
export const PATTERNS = ["Solid", "Pinstripe", "Herringbone", "Plaid", "Houndstooth", "Gingham"] as const;

export const SKIN_TONES: SkinTone[] = [
  { id: "fair", name: "Fair", gradient: ["#F5DCC8", "#E8C8A8"] },
  { id: "light", name: "Light", gradient: ["#E8D5C4", "#D4B896"] },
  { id: "medium", name: "Medium", gradient: ["#C8A882", "#B08E6A"] },
  { id: "tan", name: "Tan", gradient: ["#A87850", "#8E6038"] },
  { id: "brown", name: "Brown", gradient: ["#8B5E3C", "#6B4226"] },
  { id: "deep", name: "Deep", gradient: ["#5C3A1E", "#3E2510"] },
];

export function estimateMeasurements(
  height: string | number,
  weight: string | number,
  gender: string
): Measurements {
  const h = parseFloat(String(height)) || 175;
  const w = parseFloat(String(weight)) || 75;
  const bmi = w / ((h / 100) ** 2);
  const isMale = gender === "male";
  const gF = gender === "non-binary" ? 0.5 : isMale ? 1 : 0;

  return {
    chest: Math.round(80 + gF * 5 + (bmi - 22) * (2.2 + gF * 0.3)),
    waist: Math.round(65 + gF * 10 + (bmi - 22) * (2.5 + gF * 0.3)),
    hips: Math.round(90 + (bmi - 22) * (2.8 - gF * 0.8)),
    shoulder: Math.round(38 + gF * 4 + (h - (isMale ? 175 : 165)) * 0.15),
    armLength: Math.round(55 + gF * 5 + (h - (isMale ? 175 : 165)) * 0.3),
    inseam: Math.round(74 + gF * 4 + (h - (isMale ? 175 : 165)) * 0.45),
    neck: Math.round(33 + gF * 4 + (bmi - 22) * (0.4 + gF * 0.1)),
    torso: Math.round(h * 0.3),
  };
}

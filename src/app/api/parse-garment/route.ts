import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { GARMENT_TYPES, COLORS, FABRICS, CUT_TYPES, COLLAR_TYPES, CUFF_TYPES, PATTERNS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const { prompt, apiKey } = await req.json();

    if (!apiKey) {
      return NextResponse.json({ error: "API key required" }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const garmentIds = Object.values(GARMENT_TYPES).flat().map((g) => g.id);

    const systemPrompt = `You are FORME's garment parsing AI. Given a natural language description, extract structured attributes. Respond ONLY with valid JSON, no markdown.

Schema:
{
  "name": "short display name (max 40 chars)",
  "category": "tops" | "bottoms" | "outerwear" | "dresses",
  "garmentType": one of [${garmentIds.map((id) => `"${id}"`).join(", ")}],
  "colorName": one of [${COLORS.map((c) => `"${c.name}"`).join(", ")}],
  "fabric": one of [${FABRICS.map((f) => `"${f.name}"`).join(", ")}],
  "cut": one of [${CUT_TYPES.map((c) => `"${c}"`).join(", ")}],
  "collar": one of [${COLLAR_TYPES.map((c) => `"${c}"`).join(", ")}],
  "cuff": one of [${CUFF_TYPES.map((c) => `"${c}"`).join(", ")}],
  "pattern": one of [${PATTERNS.map((p) => `"${p}"`).join(", ")}],
  "confidence": 0.0-1.0,
  "notes": "brief note if ambiguous"
}

Pick the CLOSEST match from given options. Be decisive.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system: systemPrompt,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Parse failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

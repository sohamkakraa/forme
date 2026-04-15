import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(req: NextRequest) {
  try {
    const { garment, apiKey } = await req.json();

    if (!apiKey) {
      return NextResponse.json({ error: "API key required" }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const prompt = `You are FORME's garment sourcing AI. Given a custom garment specification, suggest real-world sourcing options.

Garment: ${garment.name}
Category: ${garment.category}
Color: ${garment.colorName}
Fabric: ${garment.fabric}
Cut: ${garment.cut}
${garment.collar ? `Collar: ${garment.collar}` : ""}
${garment.pattern !== "Solid" ? `Pattern: ${garment.pattern}` : ""}

Respond with ONLY valid JSON:
{
  "retailMatches": [
    {
      "store": "Real store name (COS, Suitsupply, Uniqlo, Zara, Massimo Dutti, Arket, Mr Porter, etc.)",
      "productName": "Specific product name that would closely match",
      "matchPercent": 60-98,
      "priceRange": "€XX–€XX",
      "url": "https://www.storename.com",
      "matchNotes": "brief match/difference note"
    }
  ],
  "bespokeOptions": [
    {
      "name": "Realistic tailor/atelier name",
      "city": "Major city",
      "rating": "4.X",
      "estimatedCost": "€XXX–€XXX",
      "turnaround": "X–Y weeks",
      "specialty": "What they're known for"
    }
  ],
  "fabricSuggestion": "Fabric sourcing tip",
  "stylingTip": "One concise styling suggestion"
}

Give 3-4 retail matches and 2 bespoke options. Be realistic.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sourcing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

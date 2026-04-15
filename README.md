# FORME — Bespoke Wardrobe Builder

AI-powered bespoke wardrobe builder with COS-inspired minimal aesthetics.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Body Profile** — Gender, height/weight input with auto-calculated measurements, live 2D parametric avatar, skin tone selection
- **Design Studio** — Builder mode (garment type, color, fabric, cut, collar, cuff, pattern) + AI Describe mode powered by Claude
- **Smart Wardrobe** — Collection management with garment cards
- **Source & Shop** — AI-powered retail matching and bespoke tailor recommendations, measurement PDF export

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Anthropic Claude API (for AI features)

## AI Features

Enter your Anthropic API key in the UI to enable:
- **AI Describe** — Natural language → structured garment attributes
- **AI Sourcing** — Intelligent retail matching and tailor recommendations

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forme: {
          dark: "#0A0A0F",
          ink: "#1A1A2E",
          charcoal: "#2C2C3A",
          slate: "#36363F",
          stone: "#A09B8F",
          sand: "#C4B5A0",
          warm: "#E8E0D0",
          cream: "#F0EDE8",
          bone: "#F5F2ED",
          ivory: "#F5F0EB",
          snow: "#FAFAF8",
        },
      },
      fontFamily: {
        heading: ["'Cormorant Garamond'", "Garamond", "Times New Roman", "serif"],
        body: ["'DM Sans'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["'JetBrains Mono'", "Fira Code", "monospace"],
      },
      transitionTimingFunction: {
        forme: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

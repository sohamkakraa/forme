"use client";

interface FormeLogoProps {
  light?: boolean;
  size?: number;
}

export default function FormeLogo({ light = false, size = 32 }: FormeLogoProps) {
  const color = light ? "#FAFAF8" : "#1A1A2E";

  return (
    <div className="flex items-center gap-2.5 cursor-pointer">
      <svg width={size} height={size} viewBox="0 0 40 40">
        <rect x="2" y="2" width="36" height="36" rx="2" fill="none" stroke={color} strokeWidth="1.5" />
        <line x1="14" y1="8" x2="14" y2="32" stroke={color} strokeWidth="1.5" />
        <line x1="26" y1="8" x2="26" y2="32" stroke={color} strokeWidth="1.5" />
        <line x1="8" y1="20" x2="32" y2="20" stroke={color} strokeWidth="1.5" />
        <circle cx="20" cy="20" r="3" fill={color} opacity="0.3" />
      </svg>
      <span
        className="font-heading font-light tracking-[6px] uppercase"
        style={{ fontSize: size * 0.69, color }}
      >
        FORME
      </span>
    </div>
  );
}

import { formatVnd } from "@/lib/utils";

const PALETTES: Record<string, { bg1: string; bg2: string; accent: string; gold: string }> = {
  "peacock-red": { bg1: "#A61C24", bg2: "#6B0F15", accent: "#38BDF8", gold: "#F3D078" },
  "emerald-goat": { bg1: "#19544D", bg2: "#0E332F", accent: "#E5C168", gold: "#F3D078" },
  "cobalt-spring": { bg1: "#1E468C", bg2: "#102854", accent: "#FBBF24", gold: "#FDE68A" },
  "crimson-relief": { bg1: "#991B22", bg2: "#5E0E13", accent: "#F59E0B", gold: "#F3D078" },
  "festive-lion": { bg1: "#312E81", bg2: "#1E1B4B", accent: "#F472B6", gold: "#FDE047" },
  "burgundy-floral": { bg1: "#7F1D34", bg2: "#4C0D1D", accent: "#93C5FD", gold: "#E5C168" },
};

export function GiftBoxSvg({
  id,
  themeKey,
  comboCode,
  collectionName,
  price,
  jarSpec,
}: {
  id: number | string;
  themeKey: string;
  comboCode: string;
  collectionName: string;
  price: number | string;
  jarSpec: string;
}) {
  const p = PALETTES[themeKey] || PALETTES["peacock-red"];
  const gradId = `gift-grad-${id}`;

  return (
    <svg viewBox="0 0 400 250" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill={`url(#${gradId})`} />
      <rect x="14" y="14" width="372" height="222" rx="4" fill="none" stroke={p.gold} strokeWidth="1.2" strokeOpacity="0.55" />
      <rect x="20" y="20" width="360" height="210" rx="3" fill="none" stroke={p.gold} strokeWidth="0.6" strokeDasharray="4 3" strokeOpacity="0.45" />
      <circle cx="290" cy="125" r="68" fill={p.accent} fillOpacity="0.14" stroke={p.gold} strokeWidth="1" strokeOpacity="0.5" />
      <circle cx="290" cy="125" r="50" fill="none" stroke={p.gold} strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.65" />
      <path d="M245 165 Q275 115 315 100 Q300 135 335 155 Q290 160 245 165 Z" fill={p.gold} fillOpacity="0.28" stroke={p.gold} strokeWidth="1.2" />
      <path d="M265 95 C280 75, 315 80, 322 105" fill="none" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
      <circle cx="272" cy="92" r="3" fill={p.gold} />
      <rect x="36" y="46" width="160" height="24" rx="3" fill="#000000" fillOpacity="0.28" stroke={p.gold} strokeWidth="0.8" strokeOpacity="0.5" />
      <text x="46" y="62" fill={p.gold} fontSize="10" fontWeight="800" letterSpacing="1.5">
        {comboCode}
      </text>
      <text x="36" y="104" fill="#FFFFFF" fontSize="20" fontWeight="800">
        {collectionName}
      </text>
      <text x="36" y="128" fill={p.gold} fontSize="14" fontWeight="700">
        {formatVnd(price)}
      </text>
      <text x="36" y="198" fill="#FFFFFF" fillOpacity="0.75" fontSize="11" fontWeight="600">
        {jarSpec}
      </text>
    </svg>
  );
}

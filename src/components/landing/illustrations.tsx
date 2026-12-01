/** Vector banner art in the landing palette. Decorative: the slide text carries the message. */

const INK = "#1F2937";
const PINK = "#DB2777";
const PINK_DARK = "#BE185D";
const PINK_LIGHT = "#F9A8D4";
const PINK_BG = "#FCE7F3";

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -14 C2 -4 4 -2 14 0 C4 2 2 4 0 14 C-2 4 -4 2 -14 0 C-4 -2 -2 -4 0 -14Z"
      fill={PINK_LIGHT}
    />
  );
}

export function StrengthArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 360" className={className} aria-hidden="true" focusable="false">
      <circle cx="250" cy="185" r="150" fill={PINK_BG} />
      <circle cx="250" cy="185" r="112" fill="none" stroke={PINK_LIGHT} strokeWidth="2" strokeDasharray="4 10" />
      <g transform="rotate(-16 240 160)">
        <rect x="118" y="150" width="244" height="20" rx="10" fill={INK} />
        <rect x="92" y="102" width="36" height="116" rx="12" fill={PINK} />
        <rect x="132" y="120" width="26" height="80" rx="10" fill={PINK_DARK} />
        <rect x="352" y="102" width="36" height="116" rx="12" fill={PINK} />
        <rect x="322" y="120" width="26" height="80" rx="10" fill={PINK_DARK} />
      </g>
      <g transform="translate(286 196)">
        <path d="M24 36 a28 28 0 0 1 56 0" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <circle cx="52" cy="84" r="50" fill={INK} />
        <rect x="34" y="72" width="36" height="10" rx="5" fill={PINK_LIGHT} />
      </g>
      <Sparkle x={110} y={70} />
      <Sparkle x={410} y={96} s={0.7} />
      <Sparkle x={140} y={300} s={0.8} />
    </svg>
  );
}

export function DanceArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 360" className={className} aria-hidden="true" focusable="false">
      <circle cx="240" cy="185" r="150" fill={PINK_BG} />
      <path d="M96 96 C 120 390, 360 390, 384 96" fill="none" stroke={PINK_LIGHT} strokeWidth="8" strokeLinecap="round" />
      <rect x="82" y="56" width="28" height="56" rx="12" fill={INK} />
      <rect x="370" y="56" width="28" height="56" rx="12" fill={INK} />
      <g fill={PINK}>
        <ellipse cx="178" cy="256" rx="28" ry="20" transform="rotate(-20 178 256)" />
        <ellipse cx="282" cy="236" rx="28" ry="20" transform="rotate(-20 282 236)" />
        <rect x="196" y="120" width="11" height="134" rx="4" />
        <rect x="300" y="100" width="11" height="134" rx="4" />
        <path d="M196 120 L311 100 L311 130 L196 150 Z" />
      </g>
      <path d="M60 210 q 20 -26 40 0 t 40 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M340 290 q 20 -26 40 0 t 40 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <Sparkle x={410} y={180} />
      <Sparkle x={150} y={80} s={0.7} />
    </svg>
  );
}

export function PhoneArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 360" className={className} aria-hidden="true" focusable="false">
      <circle cx="240" cy="185" r="150" fill={PINK_BG} />
      <g transform="rotate(-6 240 180)">
        <rect x="160" y="30" width="160" height="300" rx="28" fill={INK} />
        <rect x="170" y="42" width="140" height="276" rx="20" fill="#FFFFFF" />
        <rect x="214" y="50" width="52" height="8" rx="4" fill={INK} />
        <rect x="184" y="74" width="70" height="10" rx="5" fill={INK} />
        <rect x="184" y="92" width="100" height="22" rx="6" fill={PINK_BG} />
        <rect x="192" y="99" width="60" height="8" rx="4" fill={PINK} />
        {[132, 168, 204].map((y, i) => (
          <g key={y}>
            <circle cx="196" cy={y + 10} r="9" fill={i < 2 ? PINK : "none"} stroke={PINK} strokeWidth="2.5" />
            {i < 2 && <path d={`M191 ${y + 10} l3.5 3.5 6-7`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />}
            <rect x="214" y={y + 4} width="76" height="7" rx="3.5" fill="#D1D5DB" />
            <rect x="214" y={y + 15} width="46" height="6" rx="3" fill="#E5E7EB" />
          </g>
        ))}
        <rect x="184" y="270" width="112" height="30" rx="15" fill={PINK} />
        <rect x="210" y="282" width="60" height="6" rx="3" fill="#fff" />
      </g>
      <g transform="translate(330 70)">
        <circle r="34" fill={PINK} />
        <path d="M-13 1 l9 9 17-19" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Sparkle x={110} y={110} />
      <Sparkle x={380} y={290} s={0.8} />
    </svg>
  );
}

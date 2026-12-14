import { useId, type ReactNode } from "react";
import { m } from "framer-motion";
import { cn } from "../utils/cn";

export function useSvgId(prefix: string) {
  return prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

function GoldGradient({ id, vertical = false }: { id: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "1"}>
      <stop offset="0" stopColor="#fbe7ad" />
      <stop offset="0.45" stopColor="#e2b862" />
      <stop offset="0.7" stopColor="#f5d993" />
      <stop offset="1" stopColor="#b5852f" />
    </linearGradient>
  );
}

/* ------------------------------ Corner flourish ------------------------------ */
export function CornerFlourish({ className, flip }: { className?: string; flip?: "x" | "y" | "xy" }) {
  const id = useSvgId("cf");
  const t = flip === "x" ? "scale(-1,1)" : flip === "y" ? "scale(1,-1)" : flip === "xy" ? "scale(-1,-1)" : undefined;
  return (
    <svg viewBox="0 0 100 100" className={cn("pointer-events-none", className)} style={{ transform: t }} fill="none">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <g stroke={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 100 V16 Q4 4 16 4 H100" strokeWidth="1.4" />
        <path d="M9.5 100 V22 Q9.5 9.5 22 9.5 H100" strokeWidth="0.6" />
        <path d="M15 15 C30 13 40 22 34 32 C30 38 21 35 23 28 C25 23 31 24 31 28" strokeWidth="1.1" />
        <path d="M15 15 C13 30 22 40 32 34 C38 30 35 21 28 23 C23 25 24 31 28 31" strokeWidth="1.1" />
        <path d="M38 15 C46 21 55 13 63 16.5 C69 19 67.5 25 63 24 C59.5 23 60.5 19.5 63.5 20" strokeWidth="0.9" />
        <path d="M63 16.5 C72 13.5 84 15 97 14" strokeWidth="0.7" />
        <path d="M15 38 C21 46 13 55 16.5 63 C19 69 25 67.5 24 63 C23 59.5 19.5 60.5 20 63.5" strokeWidth="0.9" />
        <path d="M16.5 63 C13.5 72 15 84 14 97" strokeWidth="0.7" />
      </g>
      <g fill={`url(#${id})`}>
        <path d="M37 15 C33 10.5 28 10.5 25.5 13 C29 15.2 33 16 37 15Z" />
        <path d="M15 37 C10.5 33 10.5 28 13 25.5 C15.2 29 16 33 15 37Z" />
        <circle cx="4" cy="4" r="2.6" />
        <circle cx="20.5" cy="20.5" r="1.7" />
        <path d="M44 9.5 l2.2 -2.2 l2.2 2.2 l-2.2 2.2z" />
        <path d="M9.5 44 l2.2 2.2 l-2.2 2.2 l-2.2 -2.2z" />
        <circle cx="80" cy="9.5" r="1" />
        <circle cx="9.5" cy="80" r="1" />
      </g>
    </svg>
  );
}

/* ------------------------------ Divider ------------------------------ */
export function OrnamentDivider({ className }: { className?: string }) {
  const id = useSvgId("od");
  const fade = useSvgId("odf");
  return (
    <svg viewBox="0 0 240 24" className={cn("pointer-events-none", className)} fill="none">
      <defs>
        <GoldGradient id={id} />
        <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e2b862" stopOpacity="0" />
          <stop offset="0.35" stopColor="#e2b862" />
          <stop offset="0.65" stopColor="#e2b862" />
          <stop offset="1" stopColor="#e2b862" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M2 12 H238" stroke={`url(#${fade})`} strokeWidth="0.8" />
      <g stroke={`url(#${id})`} strokeWidth="1.1" strokeLinecap="round">
        <path d="M88 12 C98 12 102 4.5 109.5 6.2 C115.5 7.6 114.5 14.2 110 13.4 C106.8 12.8 107.4 9.4 110.3 9.8" />
        <path d="M88 12 C98 12 102 19.5 109.5 17.8" />
        <path d="M152 12 C142 12 138 4.5 130.5 6.2 C124.5 7.6 125.5 14.2 130 13.4 C133.2 12.8 132.6 9.4 129.7 9.8" />
        <path d="M152 12 C142 12 138 19.5 130.5 17.8" />
      </g>
      <path d="M120 4.5 L124.6 12 L120 19.5 L115.4 12 Z" fill={`url(#${id})`} />
      <circle cx="70" cy="12" r="1.3" fill="#e2b862" />
      <circle cx="170" cy="12" r="1.3" fill="#e2b862" />
    </svg>
  );
}

/* ------------------------------ Compass rose ------------------------------ */
export function CompassRose({ className }: { className?: string }) {
  const c = 100;
  const point = (deg: number, len: number, w: number) => {
    const a = (deg * Math.PI) / 180;
    const tip = [c + len * Math.sin(a), c - len * Math.cos(a)];
    const l = [c + w * Math.sin(a - Math.PI / 2), c - w * Math.cos(a - Math.PI / 2)];
    const r = [c + w * Math.sin(a + Math.PI / 2), c - w * Math.cos(a + Math.PI / 2)];
    return { tip, l, r };
  };
  const pts = [
    ...[45, 135, 225, 315].map((d) => ({ ...point(d, 54, 8), main: false })),
    ...[0, 90, 180, 270].map((d) => ({ ...point(d, 84, 11), main: true })),
  ];
  return (
    <svg viewBox="-14 -14 228 228" className={cn("pointer-events-none", className)} fill="none">
      <g stroke="#e2b862">
        <circle cx={c} cy={c} r="92" strokeWidth="1.2" />
        <circle cx={c} cy={c} r="86" strokeWidth="0.6" />
        <circle cx={c} cy={c} r="60" strokeWidth="0.5" strokeDasharray="1.5 3" />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i * 5 * Math.PI) / 180;
          const r1 = i % 6 === 0 ? 80 : 86;
          return (
            <line
              key={i}
              x1={c + r1 * Math.sin(a)}
              y1={c - r1 * Math.cos(a)}
              x2={c + 92 * Math.sin(a)}
              y2={c - 92 * Math.cos(a)}
              strokeWidth={i % 6 === 0 ? 1 : 0.5}
            />
          );
        })}
      </g>
      {pts.map((p, i) => (
        <g key={i}>
          <polygon points={`${c},${c} ${p.tip.join(",")} ${p.l.join(",")}`} fill={p.main ? "#f2d590" : "#c99a44"} />
          <polygon points={`${c},${c} ${p.tip.join(",")} ${p.r.join(",")}`} fill={p.main ? "#a77a2f" : "#7c5a22"} />
        </g>
      ))}
      <circle cx={c} cy={c} r="5" fill="#0a1730" stroke="#e2b862" strokeWidth="1.2" />
      <g fill="#e2b862" fontFamily="var(--font-display)" fontSize="16" textAnchor="middle">
        <text x={c} y="-1">N</text>
        <text x={c} y="214">S</text>
        <text x="-6" y={c + 6}>W</text>
        <text x="206" y={c + 6}>E</text>
      </g>
    </svg>
  );
}

/* ------------------------------ Brass compass ------------------------------ */
export function BrassCompass({ className }: { className?: string }) {
  const brass = useSvgId("br");
  const face = useSvgId("bf");
  const ring = useSvgId("brr");
  return (
    <svg viewBox="0 0 120 140" className={cn("pointer-events-none", className)}>
      <defs>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4d690" />
          <stop offset="0.35" stopColor="#b98a3c" />
          <stop offset="0.6" stopColor="#f0cf80" />
          <stop offset="1" stopColor="#6e4c1a" />
        </linearGradient>
        <radialGradient id={face} cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#fbf3dd" />
          <stop offset="0.75" stopColor="#ecdcb6" />
          <stop offset="1" stopColor="#cdb383" />
        </radialGradient>
        <linearGradient id={ring} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e2a6" />
          <stop offset="1" stopColor="#7b5520" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="12" r="8.5" fill="none" stroke={`url(#${ring})`} strokeWidth="3.4" />
      <rect x="54" y="17" width="12" height="9" rx="2.5" fill={`url(#${brass})`} />
      <circle cx="60" cy="76" r="56" fill={`url(#${brass})`} />
      <circle cx="60" cy="76" r="50" fill="#5b3f16" opacity="0.6" />
      <circle cx="60" cy="76" r="47" fill={`url(#${face})`} />
      <g stroke="#5a4630" strokeLinecap="round">
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i * 7.5 * Math.PI) / 180;
          const r1 = i % 6 === 0 ? 38 : 42;
          return (
            <line
              key={i}
              x1={60 + r1 * Math.sin(a)}
              y1={76 - r1 * Math.cos(a)}
              x2={60 + 45 * Math.sin(a)}
              y2={76 - 45 * Math.cos(a)}
              strokeWidth={i % 6 === 0 ? 1.1 : 0.5}
            />
          );
        })}
      </g>
      <g fontFamily="var(--font-display)" fontSize="10" fontWeight="700" fill="#3b2d1d" textAnchor="middle">
        <text x="60" y="47">N</text>
        <text x="60" y="113">S</text>
        <text x="28" y="80">W</text>
        <text x="92" y="80">E</text>
      </g>
      <g className="needle">
        <path d="M60 40 L66 76 L54 76 Z" fill="#b0392b" />
        <path d="M60 112 L66 76 L54 76 Z" fill="#23324e" />
      </g>
      <circle cx="60" cy="76" r="4.2" fill={`url(#${brass})`} stroke="#6e4c1a" strokeWidth="0.6" />
      <ellipse cx="45" cy="58" rx="20" ry="11" fill="#fff" opacity="0.28" transform="rotate(-30 45 58)" />
    </svg>
  );
}

/* ------------------------------ Postmark ------------------------------ */
export function Postmark({ className, text = "AGRA • INDIA • 2000 •" }: { className?: string; text?: string }) {
  const pid = useSvgId("pm");
  return (
    <svg viewBox="0 0 120 60" className={cn("pointer-events-none", className)} fill="none">
      <defs>
        <path id={pid} d="M30 30 m -18 0 a 18 18 0 1 1 36 0 a 18 18 0 1 1 -36 0" />
      </defs>
      <g stroke="rgba(58,38,22,0.74)">
        <circle cx="30" cy="30" r="24" strokeWidth="1.3" />
        <circle cx="30" cy="30" r="13" strokeWidth="0.8" />
        {[16, 24, 32, 40].map((y) => (
          <path
            key={y}
            d={`M56 ${y} q 4 -3.5 8 0 t 8 0 t 8 0 t 8 0 t 8 0 t 8 0 t 8 0`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ))}
      </g>
      <text fontFamily="var(--font-sans)" fontSize="6" fontWeight="700" letterSpacing="1.4" fill="rgba(58,38,22,0.82)">
        <textPath href={`#${pid}`}>{text}</textPath>
      </text>
      <text x="30" y="33.5" textAnchor="middle" fontFamily="var(--font-display)" fontSize="9" fontWeight="700" fill="rgba(58,38,22,0.85)">
        25
      </text>
    </svg>
  );
}

/* ------------------------------ Postage stamp ------------------------------ */
export function Stamp({
  img,
  value,
  label,
  className,
  imgClassName,
  children,
}: {
  img?: string;
  value?: string;
  label?: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("drop-shadow-[0_3px_5px_rgba(0,0,0,0.35)]", className)}>
      <div className="perforated paper-white h-full w-full p-[0.32rem]">
        <div className="relative h-full w-full overflow-hidden border border-ink/30 bg-[#e9dcc0]">
          {img && (
            <img
              src={img}
              alt=""
              draggable={false}
              className={cn("h-full w-full object-cover sepia-[.55] saturate-[.85]", imgClassName)}
            />
          )}
          {children}
          {value && (
            <span className="absolute left-[0.15rem] top-0 font-display text-[0.5rem] font-bold leading-none text-ink drop-shadow-[0_0_2px_rgba(255,255,255,0.8)]">
              {value}
            </span>
          )}
          {label && (
            <span className="absolute inset-x-0 bottom-0 bg-[#f1e6cc]/85 py-[0.05rem] text-center font-sans text-[0.32rem] font-bold uppercase tracking-[0.12em] text-ink/85">
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Map pin ------------------------------ */
export function MapPin({ className }: { className?: string }) {
  const id = useSvgId("mp");
  return (
    <svg viewBox="0 0 24 32" className={cn("pointer-events-none", className)}>
      <defs>
        <GoldGradient id={id} vertical />
      </defs>
      <path
        d="M12 31 C12 31 2.2 19.2 2.2 11.6 A9.8 9.8 0 0 1 21.8 11.6 C21.8 19.2 12 31 12 31 Z"
        fill={`url(#${id})`}
        stroke="#7c5a22"
        strokeWidth="0.8"
      />
      <circle cx="12" cy="11.6" r="4.2" fill="#0a1730" />
      <circle cx="12" cy="11.6" r="1.6" fill="#f2d590" />
    </svg>
  );
}

/* ------------------------------ Dotted heart route ------------------------------ */
const HEART_ROUTE =
  "M10 50 C30 56 55 60 70 54 C58 44 46 34 48 22 C50 12 64 10 70 22 C76 10 90 12 92 22 C94 34 82 44 70 54 C90 62 120 50 146 26";

export function DottedHeart({ className, delay = 0.6 }: { className?: string; delay?: number }) {
  const mask = useSvgId("dh");
  return (
    <svg viewBox="0 0 160 70" className={cn("pointer-events-none overflow-visible", className)} fill="none">
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="-10" y="-10" width="180" height="90">
          <m.path
            d={HEART_ROUTE}
            stroke="#fff"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.4, delay, ease: "easeInOut" }}
          />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        <path
          d={HEART_ROUTE}
          stroke="#f2d590"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="0.1 5"
          style={{ filter: "drop-shadow(0 0 3px rgba(242,213,144,0.9))" }}
        />
      </g>
      <m.path
        d="M138.2 27.8 L146 26 L143.6 33.6"
        stroke="#f2d590"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ transformOrigin: "146px 26px" }}
        transition={{ duration: 0.4, delay: delay + 2.3 }}
      />
    </svg>
  );
}

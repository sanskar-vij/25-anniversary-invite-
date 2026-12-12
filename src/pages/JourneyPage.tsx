import { useState } from "react";
import { m } from "framer-motion";
import mapImg from "../assets/vintage-map.webp";
import heroImg from "../assets/hero-road.webp";
import { STOPS } from "../data";
import { Sparkles } from "../components/Visuals";
import { MapPin, Stamp, useSvgId } from "../components/Ornaments";
import { MemoryLightbox } from "../components/MemoryLightbox";
import { smoothPath, useElementSize } from "../lib/hooks";
import { cn } from "../utils/cn";

const ease = [0.22, 1, 0.36, 1] as const;

// road waypoints (fractions of the timeline box). index 1..4 are the stops
const ROAD: [number, number][] = [
  [0.57, -0.04],
  [0.6, 0.12],
  [0.47, 0.37],
  [0.6, 0.62],
  [0.45, 0.86],
  [0.53, 1.05],
];

type Side = { left?: string; right?: string; top: string };
const LAYOUT: { photo: Side & { rot: number }; text: Side & { align: "left" | "right" } }[] = [
  { photo: { left: "3%", top: "0.5%", rot: -4 }, text: { left: "64.5%", right: "3.5%", top: "4.5%", align: "left" } },
  { photo: { left: "55%", top: "25.5%", rot: 4 }, text: { left: "3.5%", right: "57.5%", top: "29.5%", align: "right" } },
  { photo: { left: "4%", top: "50.5%", rot: -3.5 }, text: { left: "64.5%", right: "3.5%", top: "55%", align: "left" } },
  { photo: { left: "55%", top: "75%", rot: 3 }, text: { left: "3.5%", right: "58.5%", top: "79.5%", align: "right" } },
];

export default function JourneyPage() {
  const [boxRef, size] = useElementSize<HTMLDivElement>();
  const [open, setOpen] = useState<number | null>(null);
  const maskId = useSvgId("roadMask");
  const glowId = useSvgId("roadGlow");
  const blurId = useSvgId("roadBlur");

  const { width: w, height: h } = size;
  const pts = ROAD.map(([x, y]) => [x * w, y * h] as [number, number]);
  const d = w > 0 ? smoothPath(pts) : "";
  const roadW = Math.max(15, w * 0.06);
  const photoW = Math.min(w * 0.4, h * 0.265);

  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-900">
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className="relative flex min-h-full flex-col items-center">
          {/* background */}
          <img
            src={mapImg}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.07] mix-blend-luminosity"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_10%,rgba(42,76,130,0.55),transparent_55%),radial-gradient(ellipse_at_50%_100%,rgba(30,58,104,0.6),transparent_60%)]" />
          <Sparkles count={14} seed={21} />

          <m.h1
            initial={{ opacity: 0, y: -12, letterSpacing: "0.2em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.04em" }}
            transition={{ duration: 1.2, ease }}
            className="safe-top-offset relative font-display text-[1.62rem] font-semibold leading-none [filter:drop-shadow(0_2px_8px_rgba(5,13,30,0.7))]"
          >
            <span className="text-gold-soft px-[0.2rem]">OUR JOURNEY:</span>
          </m.h1>
          <m.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1, ease }}
            className="relative mt-[0.35rem] font-serif text-[1.24rem] font-bold leading-none text-cream [text-shadow:0_2px_10px_rgba(5,13,30,0.9)]"
          >
            25 Years, Countless Memories
          </m.p>
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="relative mt-[0.35rem] font-sans text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-200/90"
          >
            Tap any stop or photo to explore
          </m.p>

          {/* timeline */}
          <div ref={boxRef} className="relative mt-[1rem] min-h-[26rem] w-full flex-1">
            {w > 0 && (
              <svg
                viewBox={`0 0 ${w} ${h}`}
                className="absolute inset-0 h-full w-full overflow-visible [mask-image:linear-gradient(to_bottom,transparent,#000_5%,#000_93%,transparent)]"
              >
                <defs>
                  <mask id={maskId} maskUnits="userSpaceOnUse" x={-50} y={-100} width={w + 100} height={h + 200}>
                    <m.path
                      d={d}
                      stroke="#fff"
                      strokeWidth={roadW * 2.4}
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2.4, delay: 0.3, ease: "easeInOut" }}
                    />
                  </mask>
                  <radialGradient id={glowId}>
                    <stop offset="0" stopColor="#fffaf0" />
                    <stop offset="0.3" stopColor="#f6d68a" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#f2c86a" stopOpacity="0" />
                  </radialGradient>
                  <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <g mask={`url(#${maskId})`}>
                  <path d={d} stroke="#000" strokeOpacity="0.55" strokeWidth={roadW + 12} fill="none" filter={`url(#${blurId})`} />
                  <path d={d} stroke="#c2aa78" strokeWidth={roadW + 3.5} fill="none" />
                  <path d={d} stroke="#2a2d34" strokeWidth={roadW} fill="none" />
                  <path d={d} stroke="#ffffff" strokeOpacity="0.05" strokeWidth={roadW * 0.45} fill="none" />
                  <path d={d} stroke="#f0c65a" strokeWidth={1.7} strokeDasharray="8 7" fill="none">
                    <animate attributeName="stroke-dashoffset" from="0" to="-30" dur="1.4s" repeatCount="indefinite" />
                  </path>
                </g>
                {/* travelling light */}
                <circle r={roadW * 0.75} fill={`url(#${glowId})`} opacity="0">
                  <animate attributeName="opacity" from="0" to="1" begin="2.6s" dur="0.6s" fill="freeze" />
                  <animateMotion dur="11s" begin="2.6s" repeatCount="indefinite" path={d} />
                </circle>
              </svg>
            )}

            {/* pins */}
            {w > 0 &&
              pts.slice(1, 5).map(([x, y], i) => (
                <m.button
                  key={i}
                  type="button"
                  data-no-drag
                  onClick={() => setOpen(i)}
                  aria-label={`Open Stop ${STOPS[i].no}: ${STOPS[i].title}`}
                  className="absolute z-20 cursor-pointer"
                  style={{ left: x, top: y }}
                  initial={{ opacity: 0, y: -26 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.18 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ delay: 0.75 + i * 0.45, type: "spring", stiffness: 420, damping: 13 }}
                >
                  <span className="ping-soft pointer-events-none absolute left-0 top-0 h-[1.2rem] w-[1.2rem] rounded-full border border-gold-300/80" />
                  <MapPin className="absolute h-[1.8rem] w-[1.35rem] -translate-x-1/2 -translate-y-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.6)]" />
                </m.button>
              ))}

            {/* stops */}
            {w > 0 && STOPS.map((s, i) => {
              const L = LAYOUT[i];
              return (
                <div key={s.no}>
                  <m.div
                    initial={{ opacity: 0, scale: 0.75, rotate: L.photo.rot - 10 }}
                    animate={{ opacity: 1, scale: 1, rotate: L.photo.rot }}
                    transition={{ delay: 0.95 + i * 0.45, duration: 0.8, ease }}
                    className="absolute z-10 hover:z-30"
                    style={{ left: L.photo.left, top: L.photo.top, width: photoW }}
                  >
                  <m.button
                    onClick={() => setOpen(i)}
                    whileHover={{ scale: 1.07, rotate: -L.photo.rot * 0.7 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 380, damping: 22 }}
                    className="relative block w-full"
                    aria-label={`Open memory: ${s.title}`}
                  >
                    {/* decorative extras behind / around each photo */}
                    {i === 2 && (
                      <div className="paper-white absolute -left-[0.7rem] -top-[0.8rem] h-[62%] w-[62%] rotate-[-12deg] shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
                        <Stamp img={heroImg} className="absolute left-[0.3rem] top-[0.3rem] h-[1.7rem] w-[1.45rem]" imgClassName="object-[50%_60%]" />
                        <div className="absolute bottom-[0.5rem] right-[0.4rem] w-[45%] space-y-[0.3rem]">
                          <div className="h-px bg-ink/35" />
                          <div className="h-px bg-ink/35" />
                        </div>
                      </div>
                    )}
                    {i === 3 && (
                      <div className="paper-white absolute -right-[0.55rem] -top-[0.95rem] flex h-[2.6rem] w-[3.9rem] rotate-[14deg] flex-col items-center justify-center border border-[#8c6b3f]/40 shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
                        <span className="font-display text-[0.46rem] font-bold tracking-[0.14em] text-[#8a3b2c]">PASSPORT</span>
                        <span className="mt-[0.15rem] h-[0.9rem] w-[0.9rem] rounded-full border border-[#8a3b2c]/60" />
                      </div>
                    )}
                    <div className="relative bg-[#f4ecdc] p-[0.28rem] pb-[0.32rem] shadow-[0_8px_18px_rgba(0,0,0,0.55)]">
                      <img src={s.img} alt={s.title} draggable={false} className="aspect-[4/3] w-full object-cover sepia-[.15]" />
                      <div className="pointer-events-none absolute inset-[0.28rem] bg-linear-to-br from-white/10 via-transparent to-black/10" />
                    </div>
                    {i === 1 && (
                      <Stamp img={mapImg} className="absolute -right-[0.55rem] -top-[0.7rem] h-[2.3rem] w-[1.95rem] rotate-[12deg]" />
                    )}
                  </m.button>
                  </m.div>

                  <m.div
                    initial={{ opacity: 0, x: L.text.align === "left" ? 14 : -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + i * 0.45, duration: 0.8, ease }}
                    className={cn(
                      "absolute z-20 [text-shadow:0_2px_10px_rgba(5,13,30,0.95),0_0_4px_rgba(5,13,30,0.95)]",
                      L.text.align === "right" ? "text-right" : "text-left"
                    )}
                    style={{ left: L.text.left, right: L.text.right, top: L.text.top }}
                  >
                    <button
                      type="button"
                      data-no-drag
                      onClick={() => setOpen(i)}
                      className={cn(
                        "group block w-full cursor-pointer transition-transform hover:scale-[1.03]",
                        L.text.align === "right" ? "text-right" : "text-left"
                      )}
                      aria-label={`Open memory: Stop ${s.no} – ${s.title}`}
                    >
                      <p className="font-sans text-[0.84rem] font-bold uppercase leading-[1.15] text-gold-200 transition-colors group-hover:text-gold-100">
                        Stop {s.no} –
                        <br />
                        {s.title}
                      </p>
                      <p className="mt-[0.16rem] font-sans text-[0.75rem] font-medium leading-[1.22] text-cream">{s.sub}</p>
                    </button>
                  </m.div>
                </div>
              );
            })}
          </div>

          <m.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.9, duration: 1, ease }}
            className="safe-bottom-journey relative mt-[0.7rem] text-center font-serif text-[1.42rem] font-bold leading-[1.08] text-cream [text-shadow:0_2px_12px_rgba(5,13,30,0.9)]"
          >
            25 Years Behind Us.
            <br />
            A Lifetime Ahead.
          </m.p>
        </div>
      </div>

      <MemoryLightbox open={open} onChange={setOpen} />
    </div>
  );
}

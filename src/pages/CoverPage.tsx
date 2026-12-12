import { m } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import hero from "../assets/hero-road.webp";
import { CoverImage, Sparkles } from "../components/Visuals";
import { useSvgId } from "../components/Ornaments";

// golden dotted trail (in image coordinates 720 x 1280) leading to the car
const TRAIL = "M 214 1300 C 120 1215, 118 1118, 222 1062 S 352 968, 356 884";

export default function CoverPage({ onEnter }: { onEnter: () => void }) {
  const mask = useSvgId("trail");
  const tl = useSvgId("tail");
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <div className="absolute inset-0 cursor-pointer overflow-hidden bg-navy-900" onClick={onEnter}>
      <CoverImage
        src={hero}
        aspect={720 / 1280}
        posY={0.5}
        className="inset-x-0 top-0 bottom-[clamp(7.5rem,22cqh,12rem)]"
        originClassName="origin-[50%_62%]"
      >
        <div className="sun-glow" style={{ left: "14.6%", top: "31.6%", width: "58%", aspectRatio: "1" }} />
        <svg viewBox="0 0 720 1280" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="1400">
              <m.path
                d={TRAIL}
                stroke="#fff"
                strokeWidth="34"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.8, delay: 0.9, ease: "easeInOut" }}
              />
            </mask>
            <radialGradient id={tl}>
              <stop offset="0" stopColor="#ff6a4d" stopOpacity="0.95" />
              <stop offset="0.4" stopColor="#ff4a2e" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ff4a2e" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g mask={`url(#${mask})`}>
            <path
              d={TRAIL}
              stroke="#ffe7a6"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="0.1 24"
              fill="none"
              style={{ filter: "drop-shadow(0 0 7px rgba(255,214,120,0.95))" }}
            />
          </g>
          <circle className="taillight" cx="248" cy="804" r="26" fill={`url(#${tl})`} />
          <circle className="taillight" cx="468" cy="804" r="26" fill={`url(#${tl})`} />
        </svg>
        {/* readability gradients */}
        <div className="absolute inset-x-0 top-0 h-[44%] bg-linear-to-b from-[#fff6df]/78 via-[#fff4da]/30 via-34% to-transparent" />
      </CoverImage>

      {/* bottom fade into navy (fully opaque where the photo ends) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-[clamp(7.5rem,22cqh,12rem)] bg-linear-to-b from-transparent from-50% via-navy-900/75 via-76% to-navy-900" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-linear-to-b from-transparent via-navy-900/65 via-42% to-navy-900" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-[radial-gradient(ellipse_at_50%_110%,rgba(33,63,109,0.65),transparent_70%)]" />
      <Sparkles count={14} seed={2} className="top-[45%]" />

      <div className="relative z-10 flex h-full flex-col items-center px-[1.4rem] text-center">
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="safe-top-offset font-sans text-[0.82rem] font-semibold tracking-[0.06em] text-navy-900 [text-shadow:0_1px_10px_rgba(255,248,230,0.95)]"
        >
          Tap to Enter
        </m.p>

        <m.h1
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.5, duration: 1.2, ease }}
          className="mt-[1.8rem] font-serif text-[1.8rem] font-bold leading-[1.08] text-navy-900 [text-shadow:0_1px_16px_rgba(255,248,230,0.95)]"
        >
          Every Great Journey
          <br />
          Begins With Two Hearts...
        </m.h1>

        <div className="flex-1" />

        <m.h2
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 1.1, ease }}
          className="font-serif text-[1.72rem] font-bold leading-[1.06] text-cream [text-shadow:0_2px_16px_rgba(5,13,30,0.92)]"
        >
          25 Years.
          <br />
          Countless Memories.
          <br />
          One Beautiful Journey.
        </m.h2>

        <m.div
          initial={{ opacity: 0, y: 16, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.55, duration: 0.8, ease }}
          className="mt-[1.35rem]"
        >
          <m.button
            whileHover={{ scale: 1.045 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            onClick={(e) => {
              e.stopPropagation();
              onEnter();
            }}
            className="btn-gold shimmer glow-pulse inline-flex items-center gap-[0.5rem] rounded-[0.6rem] px-[1.2rem] py-[0.75rem] font-sans text-[1rem] font-bold uppercase tracking-[0.03em]"
          >
            Start Our Journey
            <ArrowRight className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.4} />
          </m.button>
        </m.div>

        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.1, duration: 1 }}
          className="safe-bottom-cover mt-[1.35rem] flex flex-col items-center gap-[0.3rem] text-cream/95 [text-shadow:0_1px_10px_rgba(5,13,30,0.9)]"
        >
          <ArrowDown className="bob h-[1.15rem] w-[1.15rem]" strokeWidth={1.6} />
          <span className="font-sans text-[0.82rem] font-semibold tracking-[0.06em]">Tap to Enter</span>
        </m.div>
      </div>
    </div>
  );
}

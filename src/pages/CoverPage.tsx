import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import hero from "../assets/hero-road.webp";
import introVideo from "../assets/intro-drive.mp4";
import { CoverImage, Sparkles } from "../components/Visuals";
import { useSvgId } from "../components/Ornaments";

// golden dotted trail (in image coordinates 720 x 1280) leading to the car
const TRAIL = "M 214 1300 C 120 1215, 118 1118, 222 1062 S 352 968, 356 884";
const VIDEO_TRANSITION_MS = 2600;
const BLOOM_DELAY_MS = 2050;

export default function CoverPage({
  onEnter,
  onStart,
  triggerPlay = 0,
}: {
  onEnter: () => void;
  onStart?: () => void;
  triggerPlay?: number;
}) {
  const mask = useSvgId("trail");
  const tl = useSvgId("tail");
  const ease = [0.22, 1, 0.36, 1] as const;

  const [driving, setDriving] = useState(false);
  const [bloom, setBloom] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedRef = useRef(false);
  const enteredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const finish = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    clearTimers();
    onEnter();
  }, [clearTimers, onEnter]);

  const beginDrive = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    onStart?.();
    setDriving(true);

    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      void v.play().catch(() => {
        /* fallback timer still transitions cleanly */
      });
    }

    timersRef.current.push(
      window.setTimeout(() => setBloom(true), BLOOM_DELAY_MS),
      window.setTimeout(finish, VIDEO_TRANSITION_MS)
    );
  }, [finish, onStart]);

  useEffect(() => {
    if (triggerPlay > 0) beginDrive();
  }, [triggerPlay, beginDrive]);

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <div className="absolute inset-0 cursor-pointer overflow-hidden bg-navy-900" onClick={beginDrive}>
      {/* full-bleed transition video (loaded on tap to keep initial opening light) */}
      <m.video
        ref={videoRef}
        src={introVideo}
        poster={hero}
        muted
        playsInline
        loop
        preload="none"
        initial={false}
        animate={{ opacity: driving ? 1 : 0, scale: driving ? 1.07 : 1 }}
        transition={{
          opacity: { duration: 0.45, ease: "easeOut" },
          scale: { duration: 3.1, ease },
        }}
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full object-cover"
      />

      <m.div
        initial={false}
        animate={{ opacity: driving ? 0 : 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0"
      >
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
          <div className="absolute inset-x-0 top-0 h-[24%] bg-linear-to-b from-[#fff6df]/65 via-[#fff4da]/20 to-transparent" />
        </CoverImage>
      </m.div>

      {/* bottom fade into navy (softens during video drive so full road shows) */}
      <m.div
        initial={false}
        animate={{ opacity: driving ? 0.18 : 1 }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute inset-x-0 top-0 bottom-[clamp(7.5rem,22cqh,12rem)] z-[3] bg-linear-to-b from-transparent from-50% via-navy-900/75 via-76% to-navy-900"
      />
      <m.div
        initial={false}
        animate={{ opacity: driving ? 0.25 : 1 }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[52%] bg-linear-to-b from-transparent via-navy-900/65 via-42% to-navy-900"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[30%] bg-[radial-gradient(ellipse_at_50%_110%,rgba(33,63,109,0.65),transparent_70%)]" />
      <Sparkles count={14} seed={2} className="z-[4] top-[45%]" />

      <m.div
        initial={false}
        animate={{ opacity: driving ? 0 : 1, y: driving ? 10 : 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`relative z-10 flex h-full flex-col items-center px-[1.4rem] text-center ${driving ? "pointer-events-none" : ""}`}
      >
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="safe-top-offset font-sans text-[0.82rem] font-semibold tracking-[0.06em] text-navy-900 [text-shadow:0_1px_10px_rgba(255,248,230,0.95)]"
        >
          Tap to Enter
        </m.p>

        <div className="flex-1" />

        <m.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 1.1, ease }}
          className="font-serif font-bold text-cream [text-shadow:0_2px_16px_rgba(5,13,30,0.92)]"
        >
          <span className="block text-[1.72rem] leading-[1.08]">25 Years.</span>
          <span className="mt-[0.2rem] block whitespace-nowrap text-[min(1.08rem,4.35cqw)] leading-[1.15]">
            Countless Memories. One Beautiful Journey.
          </span>
        </m.h1>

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
              beginDrive();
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
      </m.div>

      {/* subtle warm horizon shimmer right as the sunset portal opens */}
      <m.div
        initial={false}
        animate={{ opacity: bloom ? 0.45 : 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_42%,rgba(255,244,205,0.85),rgba(232,196,114,0.3)_40%,transparent_75%)]"
      />

      <AnimatePresence>
        {driving && (
          <m.button
            key="skip"
            type="button"
            data-no-drag
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.35 } }}
            exit={{ opacity: 0 }}
            whileTap={{ scale: 0.94 }}
            onClick={(e) => {
              e.stopPropagation();
              finish();
            }}
            className="absolute bottom-[max(1.2rem,calc(var(--safe-bottom,0px)+0.8rem))] right-[1.2rem] z-30 rounded-full border border-gold-300/60 bg-navy-900/75 px-[0.85rem] py-[0.35rem] font-sans text-[0.74rem] font-bold uppercase tracking-[0.1em] text-cream shadow-[0_4px_14px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:border-gold-200 hover:bg-navy-800/90"
          >
            Skip ›
          </m.button>
        )}
      </AnimatePresence>
    </div>
  );
}

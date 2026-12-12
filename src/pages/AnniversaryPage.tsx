import { useState } from "react";
import { m } from "framer-motion";
import { Pause, Play } from "lucide-react";
import road from "../assets/winding-road.webp";
import { CoverImage, Sparkles } from "../components/Visuals";
import { CompassRose, CornerFlourish, OrnamentDivider } from "../components/Ornaments";
import { FilmStrip } from "../components/FilmStrip";
import { MemoryLightbox } from "../components/MemoryLightbox";

const ease = [0.22, 1, 0.36, 1] as const;

export default function AnniversaryPage() {
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-900">
      <CoverImage
        src={road}
        aspect={720 / 1280}
        posY={0}
        className="inset-x-0 top-0 h-[66%]"
        motionClassName="kenburns-slow"
        originClassName="origin-[30%_35%]"
      >
        <div className="sun-glow" style={{ left: "18%", top: "28.5%", width: "62%", aspectRatio: "1" }} />
      </CoverImage>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[36%] bg-linear-to-b from-[#fff6df]/80 via-[#fff4da]/35 via-45% to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[66%] bg-linear-to-b from-transparent from-42% via-navy-900/75 via-74% to-navy-900" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%] bg-linear-to-b from-transparent via-navy-900/75 via-42% to-navy-900" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(33,63,109,0.6),transparent_70%)]" />
      <Sparkles count={20} seed={3} className="top-[42%]" />

      {/* golden frame around the lower half */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1.2 }}
        className="pointer-events-none absolute inset-x-[0.65rem] bottom-[0.65rem] top-[54%]"
      >
        <div className="absolute bottom-[3.2rem] left-[0.15rem] top-0 w-px bg-linear-to-b from-transparent to-gold-400/75" />
        <div className="absolute bottom-[3.2rem] right-[0.15rem] top-0 w-px bg-linear-to-b from-transparent to-gold-400/75" />
        <div className="absolute bottom-[0.15rem] left-[3.2rem] right-[3.2rem] h-px bg-linear-to-r from-gold-400/75 via-gold-300/30 to-gold-400/75" />
        <CornerFlourish flip="y" className="absolute bottom-0 left-0 w-[4.3rem]" />
        <CornerFlourish flip="xy" className="absolute bottom-0 right-0 w-[4.3rem]" />
      </m.div>

      <CompassRose className="spin-slower pointer-events-none absolute -right-[2.4rem] bottom-[1.2rem] w-[8.8rem] opacity-[0.2]" />

      <div className="relative z-10 flex h-full flex-col items-center text-center">
        <m.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 1.1, ease }}
          className="safe-top-offset font-serif text-[1.45rem] font-bold leading-[1.1] text-navy-900 [text-shadow:0_1px_14px_rgba(255,248,230,0.95)]"
        >
          25 Years...
          <br />
          Countless Memories...
          <br />
          One Beautiful Journey...
        </m.p>

        <div className="relative min-h-[9rem] w-full flex-1">
          <FilmStrip className="absolute inset-0 h-full w-full" onSelect={setOpen} paused={paused || open !== null} />
          <m.button
            type="button"
            data-no-drag
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 0.7 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play film reel" : "Pause film reel"}
            aria-pressed={paused}
            className="absolute bottom-[0.45rem] left-[0.85rem] z-20 flex items-center gap-[0.35rem] rounded-full border border-gold-300/55 bg-navy-900/82 px-[0.65rem] py-[0.26rem] font-sans text-[0.68rem] font-semibold tracking-[0.04em] text-cream shadow-[0_4px_12px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-gold-200 hover:bg-navy-800/90"
          >
            {paused ? <Play className="h-[0.72rem] w-[0.72rem] text-gold-200" /> : <Pause className="h-[0.72rem] w-[0.72rem] text-gold-200" />}
            {paused ? "Play reel · Tap frame" : "Tap any frame"}
          </m.button>
        </div>

        <div className="relative -mt-[0.4rem] flex flex-col items-center">
          <m.div
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 1.1, ease }}
            className="gold-glow relative"
          >
            <span className="text-gold-grad block px-[0.3rem] font-didone text-[6.3rem] font-bold leading-[0.92] tracking-[-0.02em]">
              25
            </span>
            <span className="text-gold-grad absolute -right-[2.35rem] top-[0.2rem] px-[0.45rem] py-[0.3rem] font-script text-[2.75rem] leading-none">
              th
            </span>
          </m.div>
          <m.div
            initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
            transition={{ delay: 1.35, duration: 1.4, ease: "easeInOut" }}
            className="gold-glow -mt-[0.1rem]"
          >
            <span className="text-gold-grad -my-[0.4rem] block px-[1.2rem] py-[0.4rem] font-script text-[3.35rem] leading-[1.02]">
              Anniversary
            </span>
          </m.div>
          <m.div
            initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
            transition={{ delay: 2.1, duration: 1.4, ease: "easeInOut" }}
            className="gold-glow -mt-[0.55rem] ml-[1.4rem]"
          >
            <span className="text-gold-grad -my-[0.4rem] block px-[1.2rem] py-[0.4rem] font-script text-[3.35rem] leading-[1.02]">
              Celebration
            </span>
          </m.div>
        </div>

        <m.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.7, duration: 1, ease }}
          className="mt-[0.7rem] font-sans text-[1.04rem] leading-[1.28] text-cream [text-shadow:0_2px_12px_rgba(5,13,30,0.9)]"
        >
          Join us as we travel down
          <br />
          memory lane once more!
        </m.p>

        <m.div
          initial={{ opacity: 0, scaleX: 0.2 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 3, duration: 1, ease }}
        >
          <OrnamentDivider className="mt-[0.45rem] w-[11.5rem]" />
        </m.div>

        <div className="safe-bottom-spacer shrink-0" />
      </div>

      <MemoryLightbox open={open} onChange={setOpen} />
    </div>
  );
}

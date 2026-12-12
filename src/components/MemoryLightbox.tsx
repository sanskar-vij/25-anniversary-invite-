import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { STOPS } from "../data";
import { cn } from "../utils/cn";

const LIKES_KEY = "travel-together-liked-stops";

function loadLikes(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(LIKES_KEY) || "{}");
  } catch {
    return {};
  }
}

/**
 * Interactive Polaroid lightbox for browsing journey stops, with keyboard
 * navigation, direct dot selection, and persistent heart reactions.
 */
export function MemoryLightbox({
  open,
  onChange,
}: {
  open: number | null;
  onChange: (index: number | null) => void;
}) {
  const [likes, setLikes] = useState<Record<string, boolean>>(loadLikes);
  const [heartPulse, setHeartPulse] = useState(0);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onChange(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onChange((open + STOPS.length - 1) % STOPS.length);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onChange((open + 1) % STOPS.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onChange]);

  const toggleLike = (no: string) => {
    setLikes((prev) => {
      const next = { ...prev, [no]: !prev[no] };
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      if (next[no]) setHeartPulse((p) => p + 1);
      return next;
    });
  };

  return (
    <AnimatePresence>
      {open !== null && (
        <m.div
          data-no-drag
          data-modal-open="true"
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={STOPS[open].title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
          className="absolute inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-[1.5rem] backdrop-blur-[3px]"
        >
          <m.div
            key={open}
            initial={{ scale: 0.8, rotate: -7, y: 30, opacity: 0 }}
            animate={{ scale: 1, rotate: -1.5, y: 0, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="paper-white relative w-full max-w-[20rem] p-[0.7rem] pb-[0.9rem] shadow-[0_25px_60px_rgba(0,0,0,0.7)]"
          >
            <div className="relative">
              <img src={STOPS[open].img} alt={STOPS[open].title} className="aspect-square w-full object-cover" />
              <m.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => toggleLike(STOPS[open].no)}
                aria-label={likes[STOPS[open].no] ? "Unlike memory" : "Love this memory"}
                aria-pressed={Boolean(likes[STOPS[open].no])}
                className={cn(
                  "absolute bottom-[0.45rem] right-[0.45rem] flex items-center gap-[0.3rem] rounded-full border px-[0.55rem] py-[0.28rem] font-sans text-[0.7rem] font-bold shadow-[0_3px_10px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-colors",
                  likes[STOPS[open].no]
                    ? "border-[#e07a6d] bg-[#fff5f2]/95 text-[#a83226]"
                    : "border-white/50 bg-navy-950/65 text-cream hover:bg-navy-950/85"
                )}
              >
                <m.span
                  key={`${STOPS[open].no}-${heartPulse}`}
                  animate={heartPulse > 0 && likes[STOPS[open].no] ? { scale: [1, 1.45, 1] } : undefined}
                  transition={{ duration: 0.35 }}
                  className="inline-flex"
                >
                  <Heart
                    className={cn(
                      "h-[0.82rem] w-[0.82rem]",
                      likes[STOPS[open].no] ? "fill-[#c94032] text-[#c94032]" : "text-cream"
                    )}
                  />
                </m.span>
                {likes[STOPS[open].no] ? "Loved" : "Love"}
              </m.button>
            </div>

            <div className="px-[0.2rem] pt-[0.65rem] text-center">
              <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700">
                Stop {STOPS[open].no} · {STOPS[open].year}
              </p>
              <p className="font-script text-[2.1rem] leading-[1.1] text-ink">{STOPS[open].title}</p>
              <p className="font-serif text-[1.02rem] font-semibold italic leading-[1.2] text-ink-soft">
                {STOPS[open].story}
              </p>
            </div>

            <div className="mt-[0.7rem] flex items-center justify-between">
              <button
                type="button"
                onClick={() => onChange((open + STOPS.length - 1) % STOPS.length)}
                className="grid h-[2.1rem] w-[2.1rem] place-items-center rounded-full border border-ink/30 text-ink transition-colors hover:bg-ink/10"
                aria-label="Previous memory"
              >
                <ChevronLeft className="h-[1rem] w-[1rem]" />
              </button>
              <div className="flex items-center gap-[0.35rem]">
                {STOPS.map((stop, k) => (
                  <button
                    key={stop.no}
                    type="button"
                    onClick={() => onChange(k)}
                    aria-label={`View memory ${k + 1}: ${stop.title}`}
                    className="grid h-[1.2rem] place-items-center px-[0.1rem]"
                  >
                    <span
                      className={cn(
                        "block h-[0.36rem] rounded-full transition-all",
                        k === open ? "w-[1.1rem] bg-gold-600" : "w-[0.36rem] bg-ink/30 hover:bg-ink/55"
                      )}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onChange((open + 1) % STOPS.length)}
                className="grid h-[2.1rem] w-[2.1rem] place-items-center rounded-full border border-ink/30 text-ink transition-colors hover:bg-ink/10"
                aria-label="Next memory"
              >
                <ChevronRight className="h-[1rem] w-[1rem]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onChange(null)}
              className="btn-gold absolute -right-[0.7rem] -top-[0.7rem] grid h-[2.1rem] w-[2.1rem] place-items-center rounded-full"
              aria-label="Close"
            >
              <X className="h-[1rem] w-[1rem]" strokeWidth={2.4} />
            </button>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

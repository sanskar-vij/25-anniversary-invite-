import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, LazyMotion, domDrag, m, useDragControls, type Variants } from "framer-motion";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Hand, MapPin, Music, Share2, Smartphone, VolumeX } from "lucide-react";
import desktopBg from "./assets/desktop-bg.webp";
import CoverPage from "./pages/CoverPage";
import { Dots, Sparkles } from "./components/Visuals";
import { EVENT, PAGE_LABELS, PAGE_NAMES, downloadCalendar, openMaps } from "./data";
import { music } from "./lib/music";
import { useMediaQuery } from "./lib/hooks";
import { cn } from "./utils/cn";

const loadAnniversaryPage = () => import("./pages/AnniversaryPage");
const loadInvitationPage = () => import("./pages/InvitationPage");
const loadJourneyPage = () => import("./pages/JourneyPage");
const loadRsvpPage = () => import("./pages/RsvpPage");

const AnniversaryPage = lazy(loadAnniversaryPage);
const InvitationPage = lazy(loadInvitationPage);
const JourneyPage = lazy(loadJourneyPage);
const RsvpPage = lazy(loadRsvpPage);

const TOTAL = 5;
type Custom = { dir: number; kind: "enter" | "slide" };
const EASE = [0.32, 0.72, 0, 1] as const;

const variants: Variants = {
  enter: (c: Custom) =>
    c.kind === "enter"
      ? {
          clipPath: "circle(0% at 50% 42%)",
          scale: 1.08,
          opacity: 1,
          x: 0,
          rotateY: 0,
          transformPerspective: 1200,
          zIndex: 2,
        }
      : {
          clipPath: "circle(150% at 50% 42%)",
          x: c.dir > 0 ? "100%" : "-42%",
          rotateY: c.dir > 0 ? 12 : -12,
          scale: 0.94,
          opacity: c.dir > 0 ? 1 : 0.35,
          transformPerspective: 1200,
          zIndex: c.dir > 0 ? 2 : 1,
        },
  center: (c: Custom) => ({
    clipPath: "circle(150% at 50% 42%)",
    x: 0,
    rotateY: 0,
    scale: 1,
    opacity: 1,
    transformPerspective: 1200,
    transition:
      c.kind === "enter"
        ? { duration: 1.15, ease: [0.22, 1, 0.36, 1] }
        : { duration: 0.72, ease: EASE },
  }),
  exit: (c: Custom) =>
    c.kind === "enter"
      ? {
          clipPath: "circle(150% at 50% 42%)",
          opacity: 0,
          scale: 1.08,
          zIndex: 1,
          transition: { duration: 1.1, ease: "easeOut" },
        }
      : {
          clipPath: "circle(150% at 50% 42%)",
          x: c.dir > 0 ? "-42%" : "100%",
          rotateY: c.dir > 0 ? -10 : 10,
          scale: 0.92,
          opacity: 0,
          transformPerspective: 1200,
          zIndex: c.dir > 0 ? 1 : 2,
          transition: { duration: 0.72, ease: EASE },
        },
};

function renderPage(p: number, onEnter: () => void, onStart: () => void, triggerPlay: number) {
  switch (p) {
    case 0:
      return <CoverPage onEnter={onEnter} onStart={onStart} triggerPlay={triggerPlay} />;
    case 1:
      return <AnniversaryPage />;
    case 2:
      return <InvitationPage />;
    case 3:
      return <JourneyPage />;
    default:
      return <RsvpPage />;
  }
}

export default function App() {
  const isDesktop = useMediaQuery("(min-width: 768px) and (min-height: 560px)");
  const [page, setPage] = useState(0);
  const [custom, setCustom] = useState<Custom>({ dir: 1, kind: "slide" });
  const [musicOn, setMusicOn] = useState(false);
  const [flash, setFlash] = useState(0);
  const [coverPlay, setCoverPlay] = useState(0);
  const [hint, setHint] = useState(false);
  const [hintDone, setHintDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const pageRef = useRef(0);
  const userMuted = useRef(false);
  const wasPlaying = useRef(false);
  const dragged = useRef(false);
  const controls = useDragControls();

  const startMusic = useCallback(async () => {
    if (userMuted.current) return;
    const ok = await music.start();
    setMusicOn(ok);
  }, []);

  const go = useCallback(
    (to: number) => {
      const from = pageRef.current;
      if (to < 0 || to >= TOTAL || to === from) return;
      if (to === 0) setCoverPlay(0);
      if (from === 0 && to > 0) {
        void startMusic();
        setFlash((f) => f + 1);
      }
      pageRef.current = to;
      setCustom({ dir: to > from ? 1 : -1, kind: from === 0 && to === 1 ? "enter" : "slide" });
      setPage(to);
    },
    [startMusic]
  );

  const triggerCoverVideo = useCallback(() => {
    if (pageRef.current === 0) setCoverPlay((c) => c + 1);
  }, []);

  const next = useCallback(() => {
    if (pageRef.current === 0) {
      triggerCoverVideo();
      return;
    }
    go(pageRef.current + 1);
  }, [go, triggerCoverVideo]);
  const prev = useCallback(() => go(pageRef.current - 1), [go]);
  const enter = useCallback(() => go(1), [go]);

  const toggleMusic = async () => {
    if (music.playing) {
      music.stop();
      userMuted.current = true;
      setMusicOn(false);
    } else {
      userMuted.current = false;
      const ok = await music.start();
      setMusicOn(ok);
    }
  };

  const share = async () => {
    const data = {
      title: "25th Anniversary Invitation",
      text: "Join us as we travel down memory lane once more!",
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelled */
    }
  };

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[data-modal-open="true"]')) return;
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      } else if ((e.key === "Enter" || e.key === " ") && pageRef.current === 0 && el?.tagName !== "BUTTON") {
        e.preventDefault();
        triggerCoverVideo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, triggerCoverVideo]);

  // pause music when the tab is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        if (music.playing) {
          music.stop();
          wasPlaying.current = true;
        }
      } else if (wasPlaying.current) {
        wasPlaying.current = false;
        void music.start().then((ok) => setMusicOn(ok));
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // prefetch next page chunk when navigating forward
  useEffect(() => {
    if (page === 1) void loadInvitationPage();
    else if (page === 2) void loadJourneyPage();
    else if (page === 3) void loadRsvpPage();
  }, [page]);

  // one-time swipe hint on the first inner page
  useEffect(() => {
    if (page >= 2) setHintDone(true);
  }, [page]);
  useEffect(() => {
    if (page !== 1 || hintDone) {
      setHint(false);
      return;
    }
    const t1 = window.setTimeout(() => setHint(true), 3200);
    const t2 = window.setTimeout(() => setHint(false), 8500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [page, hintDone]);

  const screen = (
    <Suspense fallback={<div className="absolute inset-0 bg-navy-900" />}>
      <AnimatePresence initial={false} custom={custom}>
        <m.div
          key={page}
          custom={custom}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          drag="x"
          dragListener={false}
          dragControls={controls}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          dragDirectionLock
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={(_, info) => {
            window.setTimeout(() => (dragged.current = false), 80);
            const { offset, velocity } = info;
            if (offset.x < -70 || velocity.x < -500) next();
            else if (offset.x > 70 || velocity.x > 500) prev();
          }}
          onPointerDown={(e) => {
            const t = e.target as HTMLElement;
            if (t.closest("input,select,textarea,[data-no-drag]")) return;
            controls.start(e);
          }}
          onClickCapture={(e) => {
            if (dragged.current) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
          className="absolute inset-0 overflow-hidden"
          style={{ touchAction: "pan-y", transformOrigin: page === 0 ? "50% 46%" : "50% 50%" }}
        >
          {renderPage(
            page,
            enter,
            () => {
              void startMusic();
              void loadAnniversaryPage();
            },
            coverPlay
          )}
        </m.div>
      </AnimatePresence>

      {/* expanding golden iris ring synced with sunset portal transition */}
      {flash > 0 && (
        <m.div
          key={`flash-${flash}`}
          className="pointer-events-none absolute left-1/2 top-[42%] z-[45] aspect-square w-[160%] rounded-full border-[3px] border-gold-200/80 shadow-[0_0_45px_rgba(242,217,152,0.75),inset_0_0_45px_rgba(242,217,152,0.45)]"
          initial={{ x: "-50%", y: "-50%", scale: 0.02, opacity: 0.95 }}
          animate={{ x: "-50%", y: "-50%", scale: 1.75, opacity: 0 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />
      )}

      {/* pagination */}
      <AnimatePresence>
        {page > 0 && (
          <m.div
            key="dots"
            data-no-drag
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.9, duration: 0.6 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="safe-bottom-dots absolute inset-x-0 z-40 flex items-center justify-center gap-[0.65rem]"
          >
            <button
              type="button"
              onClick={prev}
              aria-label="Previous page"
              className="grid h-[1.5rem] w-[1.5rem] place-items-center rounded-full border border-gold-300/35 bg-navy-900/65 text-cream/90 backdrop-blur-sm transition hover:border-gold-200 hover:text-gold-200 active:scale-90"
            >
              <ChevronLeft className="h-[0.85rem] w-[0.85rem]" />
            </button>
            <Dots count={TOTAL} active={page} onSelect={go} />
            <button
              type="button"
              onClick={next}
              disabled={page === TOTAL - 1}
              aria-label="Next page"
              className="grid h-[1.5rem] w-[1.5rem] place-items-center rounded-full border border-gold-300/35 bg-navy-900/65 text-cream/90 backdrop-blur-sm transition hover:border-gold-200 hover:text-gold-200 active:scale-90 disabled:cursor-default disabled:opacity-25"
            >
              <ChevronRight className="h-[0.85rem] w-[0.85rem]" />
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* music toggle */}
      <AnimatePresence>
        {page > 0 && (
          <m.button
            key="music"
            data-no-drag
            onClick={toggleMusic}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, transition: { delay: 1.1, type: "spring", stiffness: 300, damping: 18 } }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            whileTap={{ scale: 0.9 }}
            className="safe-top-music absolute right-[1.35rem] z-40 grid h-[2.3rem] w-[2.3rem] place-items-center rounded-full border border-gold-300/70 bg-navy-900/75 text-gold-200 shadow-[0_4px_14px_rgba(0,0,0,0.4)] backdrop-blur-md"
            aria-label={musicOn ? "Mute music" : "Play music"}
            title={musicOn ? "Mute music" : "Play music"}
          >
            {musicOn ? (
              <span className="flex h-[0.95rem] items-end gap-[0.13rem]">
                {[0, 1, 2, 3].map((i) => (
                  <m.span
                    key={i}
                    className="w-[0.14rem] rounded-full bg-gold-200"
                    initial={{ height: "35%" }}
                    animate={{ height: ["35%", "100%", "45%", "85%", "35%"] }}
                    transition={{ duration: 1.1 + i * 0.17, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }}
                  />
                ))}
              </span>
            ) : (
              <VolumeX className="h-[1rem] w-[1rem]" />
            )}
          </m.button>
        )}
      </AnimatePresence>

      {/* swipe hint */}
      <AnimatePresence>
        {hint && page === 1 && (
          <m.div
            key="hint"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className="pointer-events-none absolute right-[0.8rem] top-[46%] z-40 flex items-center gap-[0.45rem] rounded-full border border-gold-300/60 bg-navy-900/90 py-[0.45rem] pl-[0.65rem] pr-[0.9rem] font-sans text-[0.78rem] font-bold uppercase tracking-[0.12em] text-cream shadow-[0_6px_18px_rgba(0,0,0,0.5)] backdrop-blur-md"
          >
            <span className="relative block h-[1.1rem] w-[1.55rem] overflow-visible">
              <Hand className="swipe-hint absolute left-[0.22rem] top-0 h-[1.1rem] w-[1.1rem] text-gold-200" />
            </span>
            Swipe
          </m.div>
        )}
      </AnimatePresence>
    </Suspense>
  );

  if (!isDesktop) {
    return (
      <LazyMotion features={domDrag} strict>
        <div className="screen fixed inset-0 overflow-hidden bg-navy-900">
          {screen}
          <div className="rotate-hint absolute inset-0 z-[100] hidden flex-col items-center justify-center gap-[0.8rem] bg-navy-950 px-[2rem] text-center">
            <Smartphone className="rotate-phone h-[2.6rem] w-[2.6rem] text-gold-200" strokeWidth={1.4} />
            <p className="text-gold-soft font-display text-[1.2rem] font-semibold tracking-[0.04em]">Please Rotate Your Phone</p>
            <p className="font-sans text-[0.9rem] text-cream/90">Our journey is best enjoyed in portrait mode.</p>
          </div>
        </div>
      </LazyMotion>
    );
  }

  return (
    <LazyMotion features={domDrag} strict>
      <div className="fixed inset-0 overflow-hidden bg-navy-950 text-cream">
      <img src={desktopBg} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,transparent_35%,rgba(5,13,30,0.7)_100%)]" />
      <Sparkles count={34} seed={5} />

      <div className="relative flex h-full flex-col items-center pt-[16px]">
        <m.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="gold-glow px-[24px] text-center font-display text-[clamp(16px,2vw,32px)] font-bold leading-[1.15] tracking-[0.03em]"
        >
          <span className="text-gold-grad">25TH ANNIVERSARY DIGITAL INVITATION – TRAVEL TOGETHER</span>
        </m.h1>
        <div className="mt-[10px] h-px w-[min(560px,46vw)] bg-linear-to-r from-transparent via-gold-300/80 to-transparent" />

        <div className="mt-[14px] min-h-[22px] overflow-hidden px-[16px]">
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={page}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="text-center font-sans text-[15px] font-bold uppercase leading-[22px] tracking-[0.04em] text-cream [text-shadow:0_1px_8px_rgba(5,13,30,0.85)]"
            >
              {PAGE_LABELS[page]}
            </m.p>
          </AnimatePresence>
        </div>

        <div className="mt-[10px] flex items-center gap-[clamp(16px,3vw,48px)]">
          <NavArrow dir="left" disabled={page === 0} onClick={prev} />
          <PhoneFrame>{screen}</PhoneFrame>
          <NavArrow dir="right" disabled={page === TOTAL - 1} onClick={next} />
        </div>
      </div>

      {/* page list */}
      <nav className="absolute left-[clamp(24px,4.5vw,96px)] top-1/2 hidden -translate-y-1/2 flex-col gap-[16px] [text-shadow:0_1px_10px_rgba(5,13,30,0.95)] xl:flex">
        <p className="mb-[4px] font-display text-[12px] font-semibold tracking-[0.32em] text-gold-200">THE JOURNEY</p>
        {PAGE_NAMES.map((n, i) => (
          <button key={n} onClick={() => go(i)} className="group flex items-center gap-[12px] text-left">
            <span className={cn("font-display text-[13px] font-semibold transition-colors", i === page ? "text-gold-200" : "text-cream/75 group-hover:text-cream")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className={cn(
                "h-px transition-all duration-500",
                i === page ? "w-[36px] bg-gold-300" : "w-[16px] bg-cream/45 group-hover:w-[26px] group-hover:bg-cream/80"
              )}
            />
            <span
              className={cn(
                "font-sans text-[15px] uppercase tracking-[0.08em] transition-colors",
                i === page ? "font-semibold text-cream" : "text-cream/80 group-hover:text-cream"
              )}
            >
              {n}
            </span>
          </button>
        ))}
      </nav>

      {/* event quick actions */}
      <aside className="absolute right-[clamp(24px,4.5vw,96px)] top-1/2 hidden w-[230px] -translate-y-1/2 [text-shadow:0_1px_10px_rgba(5,13,30,0.95)] xl:block">
        <p className="font-display text-[12px] font-semibold tracking-[0.32em] text-gold-200">SAVE THE DATE</p>
        <p className="mt-[10px] font-serif text-[28px] font-bold leading-[1.05] text-cream">{EVENT.date}</p>
        <p className="mt-[6px] font-sans text-[15px] text-cream/90">
          {EVENT.time} · {EVENT.venue}, {EVENT.location}
        </p>
        <div className="mt-[18px] flex flex-col gap-[10px]">
          <SideButton onClick={downloadCalendar} icon={<CalendarPlus className="h-[16px] w-[16px]" />}>
            Add to Calendar
          </SideButton>
          <SideButton onClick={openMaps} icon={<MapPin className="h-[16px] w-[16px]" />}>
            Get Directions
          </SideButton>
          <SideButton onClick={share} icon={copied ? <Check className="h-[16px] w-[16px]" /> : <Share2 className="h-[16px] w-[16px]" />}>
            {copied ? "Link Copied!" : "Share Invitation"}
          </SideButton>
          <SideButton
            onClick={toggleMusic}
            icon={musicOn ? <Music className="h-[16px] w-[16px]" /> : <VolumeX className="h-[16px] w-[16px]" />}
          >
            {musicOn ? "Pause · Dekha Ek Khwab" : "Play · Dekha Ek Khwab"}
          </SideButton>
        </div>
        <p className="mt-[16px] font-sans text-[13px] leading-[1.45] text-cream/80">
          Tip: swipe the screen, tap the dots or use your ← → keys to travel through the invitation.
        </p>
      </aside>
      </div>
    </LazyMotion>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="phone-frame relative rounded-[calc(3.4rem+11px)] bg-[linear-gradient(145deg,#4c525e,#16191f_32%,#0c0e12_62%,#3d434e)] p-[11px] shadow-[0_40px_90px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.1),inset_0_0_0_1.5px_rgba(255,255,255,0.14),0_0_70px_rgba(232,196,114,0.14)]"
    >
      <span className="absolute -left-[3px] top-[17%] h-[4.5%] w-[3px] rounded-l-[2px] bg-[#2b3038]" />
      <span className="absolute -left-[3px] top-[25%] h-[8%] w-[3px] rounded-l-[2px] bg-[#2b3038]" />
      <span className="absolute -left-[3px] top-[35%] h-[8%] w-[3px] rounded-l-[2px] bg-[#2b3038]" />
      <span className="absolute -right-[3px] top-[27%] h-[11%] w-[3px] rounded-r-[2px] bg-[#2b3038]" />
      <div
        className="screen relative isolate overflow-hidden rounded-[3.4rem] bg-navy-900 [transform:translateZ(0)]"
        style={{ width: "24.375rem", height: "52.75rem" }}
      >
        {children}
        <div className="pointer-events-none absolute left-1/2 top-[0.62rem] z-[60] h-[1.75rem] w-[6.4rem] -translate-x-1/2 rounded-full bg-black">
          <span className="absolute right-[0.55rem] top-1/2 h-[0.5rem] w-[0.5rem] -translate-y-1/2 rounded-full bg-[#141c2a] shadow-[inset_0_0_2px_rgba(90,130,210,0.7)]" />
        </div>
      </div>
    </m.div>
  );
}

function NavArrow({ dir, disabled, onClick }: { dir: "left" | "right"; disabled: boolean; onClick: () => void }) {
  const Icon = dir === "left" ? ChevronLeft : ChevronRight;
  return (
    <m.button
      whileHover={disabled ? undefined : { scale: 1.08 }}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      onClick={onClick}
      disabled={disabled}
      className="grid h-[48px] w-[48px] shrink-0 place-items-center rounded-full border border-gold-300/50 bg-navy-900/50 text-gold-200 shadow-[0_6px_20px_rgba(0,0,0,0.4)] backdrop-blur-md transition-opacity hover:border-gold-200 disabled:cursor-default disabled:opacity-25"
      aria-label={dir === "left" ? "Previous page" : "Next page"}
    >
      <Icon className="h-[22px] w-[22px]" />
    </m.button>
  );
}

function SideButton({ onClick, icon, children }: { onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="btn-outline-gold flex items-center gap-[10px] rounded-[10px] px-[14px] py-[10px] font-sans text-[13px] font-bold uppercase tracking-[0.08em]"
    >
      <span className="text-gold-200">{icon}</span>
      {children}
    </button>
  );
}

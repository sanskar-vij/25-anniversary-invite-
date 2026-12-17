import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { CalendarPlus, Clock, Heart, MapPin, Navigation, RotateCcw } from "lucide-react";
import mapImg from "../assets/vintage-map.webp";
import roadImg from "../assets/winding-road.webp";
import heroImg from "../assets/hero-road.webp";
import { EVENT, PHOTOS, downloadCalendar, openMaps } from "../data";
import { Sparkles } from "../components/Visuals";
import { BrassCompass, CornerFlourish, Postmark, Stamp } from "../components/Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

export default function InvitationPage() {
  const [flipped, setFlipped] = useState(false);
  const [compassSpin, setCompassSpin] = useState(0);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  const rows = [
    {
      label: "Date",
      value: EVENT.date,
      icon: CalendarPlus,
      action: () => {
        downloadCalendar();
        notify("Calendar invite (.ics) saved");
      },
      hint: "Add to calendar",
    },
    {
      label: "Time",
      value: EVENT.time,
      icon: Clock,
      action: () => {
        downloadCalendar();
        notify("Calendar invite (.ics) saved");
      },
      hint: "Add to calendar",
    },
    {
      label: "Venue",
      value: EVENT.venue,
      icon: MapPin,
      action: () => {
        openMaps();
        notify(`Opening ${EVENT.venue} in Maps`);
      },
      hint: "Open in maps",
    },
    {
      label: "Location",
      value: EVENT.location,
      icon: Navigation,
      action: () => {
        openMaps();
        notify(`Directions to ${EVENT.location}`);
      },
      hint: "Get directions",
    },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-900">
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className="relative flex min-h-full flex-col items-center">
          {/* background */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(40,72,124,0.7),transparent_60%),radial-gradient(ellipse_at_50%_100%,rgba(28,54,96,0.6),transparent_60%)]" />
          <Sparkles count={10} seed={11} />

          <m.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease }}
            className="pointer-events-none absolute inset-x-[0.55rem] top-[0.55rem] flex justify-between"
          >
            <CornerFlourish className="w-[5.2rem]" />
            <CornerFlourish flip="x" className="w-[5.2rem]" />
          </m.div>

          <m.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 1, ease }}
            className="safe-top-offset relative font-serif text-[2.1rem] font-bold leading-none [filter:drop-shadow(0_2px_8px_rgba(0,0,0,0.65))]"
          >
            <span className="text-gold-soft px-[0.25rem]">You’re Invited!</span>
          </m.h1>

          {/* vintage map peeking behind the card */}
          <m.img
            src={mapImg}
            alt=""
            draggable={false}
            initial={{ opacity: 0, x: 40, rotate: 0 }}
            animate={{ opacity: 1, x: 0, rotate: -9 }}
            transition={{ delay: 0.7, duration: 1.1, ease }}
            className="pointer-events-none absolute bottom-[0.6rem] right-[-2.6rem] z-0 w-[10.5rem] rounded-[2px] shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
          />

          {/* the parchment card */}
          <m.div
            initial={{ opacity: 0, y: 50, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 0.25, duration: 1.1, ease }}
            className="safe-bottom-card relative z-10 mx-[1.05rem] mt-[0.95rem] flex flex-1 flex-col self-stretch drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]"
          >
            <div className="perforated parchment relative flex flex-1 flex-col justify-evenly px-[1.25rem] pb-[1.1rem] pt-[1.05rem] [--r:0.3rem]">
              <div className="pointer-events-none absolute inset-[0.5rem] rounded-[0.15rem] border-[2.5px] border-dotted border-ink/40" />
              <div className="pointer-events-none absolute inset-[0.95rem] border border-ink/25" />

              {/* flippable postcard */}
              <m.button
                type="button"
                data-no-drag
                onClick={() => setFlipped((f) => !f)}
                initial={{ opacity: 0, y: -24, rotate: -10 }}
                animate={{ opacity: 1, y: 0, rotate: -2.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ delay: 0.75, duration: 1, ease }}
                className="relative mx-auto mt-[0.35rem] w-[94%] [perspective:900px]"
                aria-label={flipped ? "Flip postcard to front" : "Flip postcard to read message"}
                aria-pressed={flipped}
              >
                <m.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.85, ease: [0.4, 0.1, 0.2, 1] }}
                  className="preserve-3d relative aspect-[1.62] w-full"
                >
                  {/* front */}
                  <div
                    className="backface-hidden paper-white absolute inset-0 flex gap-[0.55rem] p-[0.55rem] shadow-[0_6px_14px_rgba(60,40,15,0.35)]"
                    style={{ WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden" }}
                  >
                    <div className="relative w-[47%] rotate-[-3deg] bg-[#fbf7ee] p-[0.24rem] pb-[0.5rem] shadow-[0_3px_8px_rgba(0,0,0,0.3)]">
                      <img src={PHOTOS[0]} alt="Our wedding day" draggable={false} className="h-full w-full object-cover grayscale-[.25]" />
                    </div>
                    <div className="relative flex-1">
                      <Stamp img={mapImg} value="50" label="India" className="absolute right-0 top-0 h-[3rem] w-[2.55rem] rotate-[4deg]" />
                      <Postmark className="absolute right-[1.25rem] top-[0.75rem] w-[5.6rem] rotate-[-10deg]" />
                      <div className="absolute inset-x-[0.15rem] bottom-[1.15rem] space-y-[0.5rem]">
                        <div className="h-px bg-ink/45" />
                        <div className="h-px bg-ink/45" />
                        <div className="h-px bg-ink/45" />
                      </div>
                    </div>
                    <span className="absolute bottom-[0.22rem] right-[0.55rem] flex items-center gap-[0.25rem] font-sans text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink/80">
                      <RotateCcw className="h-[0.68rem] w-[0.68rem]" /> tap to flip
                    </span>
                  </div>
                  {/* back */}
                  <div
                    className="backface-hidden paper-white absolute inset-0 flex flex-col items-center justify-center px-[1rem] text-center shadow-[0_6px_14px_rgba(60,40,15,0.35)] [transform:rotateY(180deg)]"
                    style={{ WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden" }}
                  >
                    <p className="font-script text-[1.65rem] leading-none text-ink">With Love & Gratitude</p>
                    <p className="mt-[0.35rem] font-serif text-[0.92rem] font-semibold italic leading-[1.15] text-ink-soft">
                      Thank you for being part of our story — every single mile of it.
                    </p>
                    <Heart className="mt-[0.4rem] h-[0.95rem] w-[0.95rem] fill-[#b0392b] text-[#b0392b]" />
                    <span className="mt-[0.35rem] flex items-center gap-[0.25rem] font-sans text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink/75">
                      <RotateCcw className="h-[0.68rem] w-[0.68rem]" /> tap to flip back
                    </span>
                  </div>
                </m.div>
              </m.button>

              <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.05, duration: 0.9, ease }}
                className="relative mt-[0.8rem] space-y-[0.5rem] text-center font-sans text-[0.84rem] leading-[1.28] text-ink"
              >
                <p>
                  Twenty-five years ago, two hearts
                  <br />
                  began a beautiful journey.
                </p>
                <p>
                  Today, as we celebrate 25 wonderful years of love, laughter and togetherness, we would be delighted to
                  have you join us.
                </p>
                <p>
                  Let’s make another beautiful
                  <br />
                  memory together!
                </p>
              </m.div>

              <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3, duration: 0.9, ease }}
                className="relative mt-[0.75rem] rounded-[0.3rem] border border-ink/40 bg-[#faf3e2]/88 px-[0.7rem] py-[0.35rem]"
              >
                {rows.map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    data-no-drag
                    onClick={r.action}
                    title={r.hint}
                    className="group flex w-full items-center rounded-[0.2rem] py-[0.2rem] text-left font-sans text-[0.78rem] text-ink transition-colors hover:bg-gold-200/35 active:bg-gold-200/50"
                  >
                    <span className="w-[5.3rem] shrink-0 font-bold uppercase tracking-[0.02em]">{r.label}:</span>
                    <span className="flex-1">{r.value}</span>
                    <r.icon className="h-[0.82rem] w-[0.82rem] text-gold-700 opacity-85 transition-opacity group-hover:opacity-100" />
                  </button>
                ))}
              </m.div>

              <m.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 1 }}
                className="relative mt-[0.75rem] text-center font-sans text-[0.84rem] leading-[1.28] text-ink"
              >
                Your presence will make our
                <br />
                journey even more special.
              </m.p>
            </div>
          </m.div>

          {/* stamps on the right edge */}
          <m.div
            initial={{ opacity: 0, scale: 1.6, rotate: 30 }}
            animate={{ opacity: 1, scale: 1, rotate: 9 }}
            transition={{ delay: 1.1, duration: 0.6, ease: "backOut" }}
            className="pointer-events-none absolute right-[-0.85rem] top-[4.5rem] z-20"
          >
            <Stamp img={heroImg} value="5019" label="Travel" className="h-[3.9rem] w-[3.2rem]" imgClassName="object-[50%_65%]" />
          </m.div>
          <m.div
            initial={{ opacity: 0, scale: 1.6, rotate: -30 }}
            animate={{ opacity: 1, scale: 1, rotate: -7 }}
            transition={{ delay: 1.35, duration: 0.6, ease: "backOut" }}
            className="pointer-events-none absolute right-[-1.25rem] top-[15.5rem] z-20"
          >
            <Stamp img={roadImg} value="25" label="Post" className="h-[3.3rem] w-[2.8rem]" imgClassName="object-[50%_70%]" />
          </m.div>

          {/* brass compass (tap to spin) */}
          <m.button
            type="button"
            data-no-drag
            onClick={() => {
              setCompassSpin((s) => s + 1);
              notify(`Heading: ${EVENT.venue}, ${EVENT.location}`);
            }}
            aria-label="Spin compass toward venue"
            initial={{ opacity: 0, x: -30, rotate: -40 }}
            animate={{ opacity: 1, x: 0, rotate: -14 + compassSpin * 360 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            transition={{ delay: compassSpin === 0 ? 0.9 : 0, duration: 1.05, ease }}
            className="absolute bottom-[0.45rem] left-[-1.75rem] z-20 w-[5.1rem] cursor-pointer drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]"
          >
            <BrassCompass className="w-full" />
          </m.button>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <m.div
            key={toast}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none absolute inset-x-0 bottom-[2.6rem] z-30 flex justify-center px-[1rem]"
          >
            <span className="rounded-full border border-gold-300/70 bg-navy-900/92 px-[0.85rem] py-[0.35rem] font-sans text-[0.74rem] font-semibold tracking-[0.03em] text-gold-100 shadow-[0_8px_20px_rgba(0,0,0,0.5)] backdrop-blur-md">
              {toast}
            </span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

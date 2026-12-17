import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { CalendarPlus, Check, ChevronDown, Heart, Loader2, Pencil, Sparkles as SparkleIcon } from "lucide-react";
import carImg from "../assets/mountain-car.webp";
import { EVENT, downloadCalendar } from "../data";
import { CoverImage, Sparkles } from "../components/Visuals";
import { DottedHeart } from "../components/Ornaments";
import { cn } from "../utils/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const KEY = "travel-together-rsvp";

type Rsvp = { attending: "yes" | "no"; name: string; guests: string; note?: string; at: number };

function loadRsvp(): Rsvp | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

function Confetti({ seed }: { seed: number }) {
  const parts = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2 + (seed % 7) * 0.1;
        const dist = 70 + ((i * 37) % 90);
        return {
          x: Math.cos(a) * dist,
          y: Math.sin(a) * dist - 50,
          r: ((i * 53) % 360) - 180,
          heart: i % 3 === 0,
          size: 6 + ((i * 13) % 8),
          delay: (i % 5) * 0.03,
        };
      }),
    [seed]
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-30">
      {parts.map((p, i) => (
        <m.span
          key={i}
          className="absolute"
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 60], scale: [0, 1.2, 1], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: 1.9, delay: p.delay, ease: "easeOut" }}
        >
          {p.heart ? (
            <Heart className="fill-[#e9a7a0] text-[#e9a7a0]" style={{ width: p.size + 4, height: p.size + 4 }} />
          ) : (
            <span
              className="block rounded-[2px] bg-linear-to-b from-gold-100 to-gold-400"
              style={{ width: p.size, height: p.size * 0.55 }}
            />
          )}
        </m.span>
      ))}
    </div>
  );
}

export default function RsvpPage() {
  const initial = useMemo(loadRsvp, []);
  const [saved, setSaved] = useState<Rsvp | null>(initial);
  const [attending, setAttending] = useState<"yes" | "no">(initial?.attending ?? "yes");
  const [name, setName] = useState(initial?.name ?? "");
  const [guests, setGuests] = useState(initial?.guests && initial.guests !== "0" ? initial.guests : "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "done">(initial ? "done" : "idle");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [burst, setBurst] = useState(0);
  const submitTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimer.current) window.clearTimeout(submitTimer.current);
    };
  }, []);

  const fail = (msg: string) => {
    setError(msg);
    setShake((s) => s + 1);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return fail("Please enter your name so we know who's coming.");
    if (attending === "yes" && !guests) return fail("Please choose the number of guests.");
    setError("");
    setStatus("sending");
    if (submitTimer.current) window.clearTimeout(submitTimer.current);
    submitTimer.current = window.setTimeout(() => {
      const data: Rsvp = {
        attending,
        name: name.trim(),
        guests: attending === "yes" ? guests : "0",
        note: note.trim() || undefined,
        at: Date.now(),
      };
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        /* ignore */
      }
      setSaved(data);
      setStatus("done");
      setBurst((b) => b + 1);
    }, 1300);
  };

  const firstName = saved?.name.split(" ")[0] ?? "";

  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-900">
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className="relative flex min-h-full flex-col items-center px-[1.05rem] text-center">
          <CoverImage
            src={carImg}
            aspect={760 / 947}
            posY={0.88}
            className="inset-x-0 top-0 h-[max(18.5rem,calc(100cqh-23.5rem))]"
            originClassName="origin-[45%_75%]"
          >
            <div className="sun-glow" style={{ left: "60.5%", top: "47.3%", width: "48%", aspectRatio: "1" }} />
          </CoverImage>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[max(18.5rem,calc(100cqh-23.5rem))] bg-linear-to-b from-navy-900/72 via-transparent via-34% to-navy-900" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[11.5rem] bg-[radial-gradient(ellipse_at_50%_35%,rgba(10,23,48,0.72),rgba(10,23,48,0.32)_55%,transparent_75%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[max(18.5rem,calc(100cqh-23.5rem))] bg-linear-to-b from-transparent from-48% via-navy-900/80 via-76% to-navy-900" />
          <Sparkles count={16} seed={31} />

          <m.h1
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease }}
            className="safe-top-offset gold-glow relative font-display text-[1.62rem] font-semibold leading-[1.12] tracking-[0.02em]"
          >
            <span className="text-gold-grad">
              LET’S MAKE
              <br />
              ANOTHER MEMORY
            </span>
          </m.h1>

          <button
            type="button"
            data-no-drag
            onClick={() => setBurst((b) => b + 1)}
            aria-label="Send celebration confetti"
            className="relative mt-[0.3rem] cursor-pointer transition-transform hover:scale-105 active:scale-95"
          >
            <DottedHeart className="w-[7.8rem]" delay={0.5} />
          </button>

          <div className="min-h-[4rem] flex-1" />

          <m.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1, ease }}
            className="relative font-serif text-[1.45rem] font-bold leading-[1.08] text-cream [text-shadow:0_2px_16px_rgba(5,13,30,0.95)]"
          >
            Your Journey With Us
            <br />
            Would Mean Everything!
          </m.h2>
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="relative mt-[0.4rem] font-sans text-[0.82rem] leading-[1.28] text-cream/95 [text-shadow:0_2px_12px_rgba(5,13,30,0.9)]"
          >
            Come celebrate 25 wonderful years of
            <br />
            love, laughter and togetherness.
          </m.p>

          {/* RSVP card */}
          <m.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 1, duration: 1, ease }}
            className="relative mt-[0.8rem] w-full"
          >
            {burst > 0 && <Confetti key={burst} seed={burst} />}
            <m.div
              initial={false}
              animate={{ x: shake % 2 ? [0, -8, 8, -6, 6, -3, 0] : [0, 8, -8, 6, -6, 3, 0] }}
              transition={{ duration: 0.45 }}
              className="relative rounded-[0.85rem] border border-gold-300/70 bg-navy-900/82 px-[0.85rem] pb-[0.85rem] pt-[0.6rem] shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_0_30px_rgba(232,196,114,0.06)] backdrop-blur-md"
            >
              <AnimatePresence mode="wait" initial={false}>
                {status !== "done" || !saved ? (
                  <m.form
                    key="form"
                    onSubmit={submit}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    noValidate
                  >
                    <h3 className="font-serif text-[1.32rem] font-bold leading-tight text-cream">Will You Join Our Journey?</h3>

                    <div className="mt-[0.55rem] space-y-[0.5rem]">
                      {(
                        [
                          ["yes", "Yes, I’ll Be There"],
                          ["no", "Regretfully, Can’t Make It"],
                        ] as const
                      ).map(([val, label]) => (
                        <m.button
                          key={val}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            setAttending(val);
                            setError("");
                          }}
                          className={cn(
                            "relative flex w-full items-center justify-center gap-[0.4rem] rounded-[0.45rem] py-[0.55rem] font-sans text-[0.84rem] font-bold uppercase tracking-[0.03em]",
                            attending === val ? "btn-gold" : "btn-outline-gold"
                          )}
                          aria-pressed={attending === val}
                        >
                          <AnimatePresence>
                            {attending === val && (
                              <m.span
                                initial={{ scale: 0, width: 0 }}
                                animate={{ scale: 1, width: "auto" }}
                                exit={{ scale: 0, width: 0 }}
                                className="inline-flex"
                              >
                                {val === "yes" ? (
                                  <Check className="h-[0.95rem] w-[0.95rem]" strokeWidth={3} />
                                ) : (
                                  <Heart className="h-[0.85rem] w-[0.85rem]" strokeWidth={2.6} />
                                )}
                              </m.span>
                            )}
                          </AnimatePresence>
                          {label}
                        </m.button>
                      ))}
                    </div>

                    <div className="mt-[0.6rem] grid grid-cols-2 gap-[0.5rem]">
                      <input
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setError("");
                        }}
                        placeholder="Guest Name"
                        autoComplete="name"
                        className="h-[2.35rem] w-full min-w-0 rounded-[0.35rem] border border-gold-200/50 bg-[#fbf6ea] px-[0.6rem] font-sans text-[length:max(16px,0.85rem)] text-ink placeholder:text-[0.82rem] placeholder:text-ink/70 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-300/60"
                      />
                      <div className="relative">
                        <select
                          value={attending === "no" ? "" : guests}
                          disabled={attending === "no"}
                          onChange={(e) => {
                            setGuests(e.target.value);
                            setError("");
                          }}
                          aria-label="Number of guests"
                          className={cn(
                            "h-[2.35rem] w-full min-w-0 appearance-none rounded-[0.35rem] border border-gold-200/50 bg-[#fbf6ea] pl-[0.6rem] pr-[1.5rem] font-sans text-[length:max(16px,0.85rem)] outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-300/60 disabled:cursor-not-allowed disabled:bg-[#e4dbc8]",
                            guests && attending === "yes" ? "text-ink" : "text-transparent"
                          )}
                        >
                          <option value="" className="text-ink">
                            {attending === "no" ? "—" : "Number of Guests"}
                          </option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <option key={n} value={String(n)} className="text-ink">
                              {n} {n === 1 ? "Guest" : "Guests"}
                            </option>
                          ))}
                        </select>
                        {!(guests && attending === "yes") && (
                          <span
                            className={cn(
                              "pointer-events-none absolute left-[0.62rem] right-[1.45rem] top-1/2 -translate-y-1/2 truncate text-left font-sans text-[0.82rem]",
                              attending === "no" ? "text-ink/75" : "text-ink/70"
                            )}
                          >
                            {attending === "no" ? "Not attending" : "Number of Guests"}
                          </span>
                        )}
                        <ChevronDown className="pointer-events-none absolute right-[0.45rem] top-1/2 h-[0.9rem] w-[0.9rem] -translate-y-1/2 text-ink/75" />
                      </div>
                    </div>

                    <input
                      value={note}
                      maxLength={120}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Leave a blessing or song wish (optional)"
                      aria-label="Blessing or song wish"
                      className="mt-[0.5rem] h-[2.2rem] w-full rounded-[0.35rem] border border-gold-200/50 bg-[#fbf6ea] px-[0.6rem] font-sans text-[length:max(16px,0.82rem)] text-ink placeholder:text-[0.8rem] placeholder:text-ink/65 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-300/60"
                    />

                    <AnimatePresence>
                      {error && (
                        <m.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-[0.4rem] font-sans text-[0.78rem] font-medium text-[#ffc6b8]"
                        >
                          {error}
                        </m.p>
                      )}
                    </AnimatePresence>

                    <m.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      disabled={status === "sending"}
                      className="btn-gold shimmer mt-[0.6rem] flex w-full items-center justify-center gap-[0.45rem] rounded-[0.45rem] py-[0.6rem] font-sans text-[0.9rem] font-bold uppercase tracking-[0.04em] disabled:opacity-90"
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 className="h-[1rem] w-[1rem] animate-spin" /> Sending…
                        </>
                      ) : (
                        "Confirm RSVP"
                      )}
                    </m.button>
                  </m.form>
                ) : (
                  <m.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center py-[0.35rem]"
                  >
                    <m.button
                      type="button"
                      data-no-drag
                      onClick={() => setBurst((b) => b + 1)}
                      aria-label="Replay celebration confetti"
                      initial={{ scale: 0, rotate: -40 }}
                      animate={{ scale: 1, rotate: 0 }}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }}
                      className="btn-gold grid h-[3rem] w-[3rem] cursor-pointer place-items-center rounded-full"
                    >
                      {saved.attending === "yes" ? (
                        <Check className="h-[1.5rem] w-[1.5rem]" strokeWidth={3} />
                      ) : (
                        <Heart className="h-[1.3rem] w-[1.3rem] fill-[#7c2f26] text-[#7c2f26]" />
                      )}
                    </m.button>
                    <h3 className="mt-[0.5rem] font-serif text-[1.4rem] font-bold leading-tight text-cream">
                      {saved.attending === "yes" ? `Thank You, ${firstName}!` : `We’ll Miss You, ${firstName}!`}
                    </h3>
                    <p className="mt-[0.25rem] font-sans text-[0.82rem] leading-[1.3] text-cream/95">
                      {saved.attending === "yes" ? (
                        <>
                          Your seat on our journey is reserved for{" "}
                          <span className="font-bold text-gold-200">
                            {saved.guests} {saved.guests === "1" ? "guest" : "guests"}
                          </span>
                          . See you on {EVENT.date.replace("Sat, ", "")} at {EVENT.venue}, {EVENT.location}!
                        </>
                      ) : (
                        <>Thank you for letting us know — you’ll be in our hearts as we celebrate this beautiful milestone.</>
                      )}
                    </p>
                    {saved.note && (
                      <p className="mt-[0.45rem] w-full rounded-[0.4rem] border border-gold-300/35 bg-navy-950/50 px-[0.6rem] py-[0.35rem] font-serif text-[0.92rem] italic leading-[1.25] text-gold-100">
                        “{saved.note}”
                      </p>
                    )}
                    <div className="mt-[0.7rem] flex w-full gap-[0.5rem]">
                      {saved.attending === "yes" && (
                        <button
                          type="button"
                          onClick={downloadCalendar}
                          className="btn-gold flex flex-1 items-center justify-center gap-[0.35rem] rounded-[0.45rem] py-[0.55rem] font-sans text-[0.76rem] font-bold uppercase tracking-[0.03em]"
                        >
                          <CalendarPlus className="h-[0.9rem] w-[0.9rem]" /> Add to Calendar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="btn-outline-gold flex flex-1 items-center justify-center gap-[0.35rem] rounded-[0.45rem] py-[0.55rem] font-sans text-[0.76rem] font-bold uppercase tracking-[0.03em]"
                      >
                        <Pencil className="h-[0.8rem] w-[0.8rem]" /> Edit Response
                      </button>
                      <button
                        type="button"
                        onClick={() => setBurst((b) => b + 1)}
                        aria-label="Celebrate with confetti"
                        title="Celebrate!"
                        className="btn-outline-gold grid w-[2.3rem] shrink-0 place-items-center rounded-[0.45rem]"
                      >
                        <SparkleIcon className="h-[0.9rem] w-[0.9rem] text-gold-200" />
                      </button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </m.div>
          </m.div>

          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 1 }}
            className="safe-bottom-rsvp relative mt-[0.75rem] font-sans text-[0.78rem] leading-[1.3] text-cream/95 [text-shadow:0_1px_10px_rgba(5,13,30,0.9)]"
          >
            Here’s to the memories we’ve made and
            <br />
            the adventures still waiting ahead.
          </m.p>
        </div>
      </div>
    </div>
  );
}

import { useMemo, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { seeded } from "../lib/hooks";

/**
 * Renders an image with "object-fit: cover" behaviour, but exposes a wrapper
 * that has the exact aspect ratio of the image so overlays (SVG paths, glows)
 * can be positioned in image coordinates and stay perfectly aligned.
 */
export function CoverImage({
  src,
  aspect,
  posX = 0.5,
  posY = 0.5,
  className,
  imgClassName,
  motionClassName = "kenburns",
  originClassName,
  children,
  alt = "",
}: {
  src: string;
  aspect: number; // width / height
  posX?: number;
  posY?: number;
  className?: string;
  imgClassName?: string;
  motionClassName?: string;
  originClassName?: string;
  children?: ReactNode;
  alt?: string;
}) {
  const style: CSSProperties = {
    width: `max(100cqw, ${aspect * 100}cqh)`,
    aspectRatio: `${aspect}`,
    left: `${posX * 100}%`,
    top: `${posY * 100}%`,
    transform: `translate(-${posX * 100}%, -${posY * 100}%)`,
  };
  return (
    <div className={cn("pointer-events-none absolute overflow-hidden [container-type:size]", className)}>
      <div className="absolute" style={style}>
        <div className={cn("relative h-full w-full", motionClassName, originClassName)}>
          <img src={src} alt={alt} draggable={false} className={cn("absolute inset-0 h-full w-full select-none", imgClassName)} />
          {children}
        </div>
      </div>
    </div>
  );
}

export function Sparkles({ count = 16, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
  const items = useMemo(() => {
    const r = seeded(seed * 1013 + count);
    return Array.from({ length: count }, () => ({
      left: r() * 100,
      top: r() * 100,
      size: 2 + r() * 3,
      delay: r() * 7,
      dur: 4 + r() * 4,
    }));
  }, [count, seed]);
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {items.map((s, i) => (
        <span
          key={i}
          className="sparkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Pagination dots shown at the bottom of each page */
export function Dots({ count, active, onSelect, light }: { count: number; active: number; onSelect: (i: number) => void; light?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-[0.42rem]" data-no-drag>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          aria-label={`Go to page ${i + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(i);
          }}
          className="group grid h-[1.4rem] place-items-center px-[0.1rem]"
        >
          <span
            className={cn(
              "block h-[0.36rem] rounded-full transition-all duration-500",
              i === active
                ? "w-[1.15rem] bg-gradient-to-r from-gold-200 to-gold-400 shadow-[0_0_10px_rgba(232,196,114,0.8)]"
                : cn("w-[0.36rem] group-hover:bg-gold-200/85", light ? "bg-navy-900/50" : "bg-cream/65")
            )}
          />
        </button>
      ))}
    </div>
  );
}

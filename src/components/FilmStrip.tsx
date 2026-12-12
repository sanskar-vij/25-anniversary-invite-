import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { PHOTOS, STOPS } from "../data";
import { useSvgId } from "./Ornaments";

// S-curve rising from bottom-left to top-right (designed in a 390 x 280 box)
const PATH = "M -130 236 C 60 236, 160 222, 236 158 S 322 48, 530 28";
const SPEED = 22; // units / second
const FRAME = 84; // target spacing between frames

export function FilmStrip({
  className,
  onSelect,
  paused = false,
}: {
  className?: string;
  onSelect?: (index: number) => void;
  paused?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);
  const pid = useSvgId("film");
  const maskId = useSvgId("filmMask");
  const blurId = useSvgId("filmBlur");
  const sheen = useSvgId("filmSheen");

  useEffect(() => {
    if (pathRef.current) setLen(pathRef.current.getTotalLength());
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      if (paused) svg.pauseAnimations?.();
      else svg.unpauseAnimations?.();
    } catch {
      /* ignore */
    }
  }, [paused]);

  const n = len ? Math.floor(len / FRAME) : 0;
  const spacing = n ? len / n : FRAME;
  const dur = len / SPEED;
  const period = spacing / 5;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 390 280"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      style={{ overflow: "visible" }}
      aria-hidden={!onSelect || undefined}
    >
      <defs>
        <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-350" y="-250" width="1100" height="800">
          <m.path
            d={PATH}
            stroke="#fff"
            strokeWidth="140"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 0.45, ease: [0.45, 0, 0.2, 1] }}
          />
        </mask>
        {PHOTOS.map((p, i) => (
          <image
            key={i}
            id={`${pid}-ph${i}`}
            href={p}
            x={-36}
            y={-25}
            width={72}
            height={50}
            preserveAspectRatio="xMidYMid slice"
          />
        ))}
      </defs>

      <path id={pid} ref={pathRef} d={PATH} fill="none" stroke="none" />

      <g mask={`url(#${maskId})`}>
        {/* soft shadow */}
        <path
          d={PATH}
          stroke="#000"
          strokeOpacity="0.5"
          strokeWidth="96"
          fill="none"
          filter={`url(#${blurId})`}
          transform="translate(4 12)"
        />
        {/* film base */}
        <path d={PATH} stroke="#121212" strokeWidth="88" fill="none" />
        {/* sprocket holes (moving) */}
        {len > 0 && (
          <path d={PATH} stroke="#efe6d2" strokeWidth="74" fill="none" strokeDasharray={`${period / 2} ${period / 2}`}>
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to={`${-spacing}`}
              dur={`${spacing / SPEED}s`}
              repeatCount="indefinite"
            />
          </path>
        )}
        <path d={PATH} stroke="#121212" strokeWidth="58" fill="none" />

        {/* frames travelling along the reel */}
        {Array.from({ length: n }, (_, i) => {
          const photoIdx = i % PHOTOS.length;
          const interactive = Boolean(onSelect);
          return (
            <g
              key={i}
              data-no-drag={interactive ? "" : undefined}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={interactive ? `Open memory: ${STOPS[photoIdx].title}` : undefined}
              style={{ cursor: interactive ? "pointer" : undefined, pointerEvents: interactive ? "all" : undefined }}
              onClick={
                onSelect
                  ? (e) => {
                      e.stopPropagation();
                      onSelect(photoIdx);
                    }
                  : undefined
              }
              onKeyDown={
                onSelect
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        onSelect(photoIdx);
                      }
                    }
                  : undefined
              }
            >
              <animateMotion
                dur={`${dur}s`}
                begin={`${-(i * dur) / n}s`}
                repeatCount="indefinite"
                rotate="auto"
              >
                <mpath href={`#${pid}`} />
              </animateMotion>
              <rect x={-37.5} y={-26.5} width={75} height={53} fill="#262626" />
              <use href={`#${pid}-ph${photoIdx}`} />
              <rect x={-36} y={-25} width={72} height={50} fill={`url(#${sheen})`} />
              <rect
                x={-36}
                y={-25}
                width={72}
                height={50}
                fill="none"
                stroke={interactive ? "rgba(242,217,152,0.45)" : "rgba(255,255,255,0.2)"}
                strokeWidth={interactive ? "0.9" : "0.7"}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

import { cn } from "@/lib/utils";
import { useId } from "react";

type LogoProps = {
  className?: string;
  /** bars bounce like a live equalizer */
  animated?: boolean;
};

//* Five equalizer bars whose tops trace a "V" inside a saffron → rose squircle
const BARS = [
  { x: 9.5, h: 22 },
  { x: 16.25, h: 15 },
  { x: 23, h: 8 },
  { x: 29.75, h: 15 },
  { x: 36.5, h: 22 },
];
const BASELINE = 35;

export const Logo = ({ className, animated = false }: LogoProps) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Vibe Music"
      className={cn("size-10 shrink-0 drop-shadow-[0_6px_18px_rgba(247,144,30,0.35)]", className)}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fdd27a" />
          <stop offset="0.45" stopColor="#f7901e" />
          <stop offset="1" stopColor="#f43f5e" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="24" y1="0" x2="24" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* squircle */}
      <path
        d="M24 1.5c13.5 0 22.5 4.5 22.5 22.5S37.5 46.5 24 46.5 1.5 42 1.5 24 10.5 1.5 24 1.5Z"
        fill={`url(#${id}-bg)`}
      />
      <path
        d="M24 1.5c13.5 0 22.5 4.5 22.5 22.5 0 1-.03 2-.08 2.9C38 22 31 20.5 24 20.5S10 22 1.58 26.9A50 50 0 0 1 1.5 24C1.5 6 10.5 1.5 24 1.5Z"
        fill={`url(#${id}-shine)`}
      />
      {BARS.map((bar, i) => (
        <rect
          key={bar.x}
          x={bar.x - 2}
          y={BASELINE - bar.h}
          width="4"
          height={bar.h}
          rx="2"
          fill="#fff"
          className={animated ? "animate-eq" : undefined}
          style={
            animated
              ? {
                  transformBox: "fill-box",
                  transformOrigin: "bottom",
                  animationDelay: `${[0, 0.25, 0.5, 0.15, 0.4][i]}s`,
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
};

export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn("flex items-baseline gap-1 leading-none", className)}>
    <span className="heading-display text-[1.45rem] font-semibold italic text-white">vibe</span>
    <span className="text-[0.62rem] font-bold uppercase tracking-[0.32em] text-gradient">music</span>
  </span>
);

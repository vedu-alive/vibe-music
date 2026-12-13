import { cn } from "@/lib/utils";

//* small "now playing" bars; freezes when paused
const Equalizer = ({ className, paused = false }: { className?: string; paused?: boolean }) => (
  <span className={cn("inline-flex h-3.5 items-end gap-[2px]", className)} aria-label="Now playing" role="img">
    {[0, 0.3, 0.15, 0.45].map((delay) => (
      <span
        key={delay}
        className="w-[3px] h-full origin-bottom rounded-full bg-gradient-to-t from-saffron-500 to-rose-400 animate-eq"
        style={{ animationDelay: `${delay}s`, animationPlayState: paused ? "paused" : "running" }}
      />
    ))}
  </span>
);

export default Equalizer;

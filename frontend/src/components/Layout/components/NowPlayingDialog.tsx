import CoverArt from "@/components/CoverArt";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { formatTime } from "@/utils";
import { ListMusic, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentTime: number;
  duration: number;
  onSeek: (value: number[]) => void;
  onShowQueue: () => void;
};

const iconBtn = "flex size-12 items-center justify-center rounded-full text-stone-300 active:bg-white/10";

//* full player for phones, where the bottom bar only has room for play and next
const NowPlayingDialog = ({ open, onOpenChange, currentTime, duration, onSeek, onShowQueue }: Props) => {
  const { currentSong, isPlaying, togglePlay, playNext, playPrev, shuffle, repeat, toggleShuffle, cycleRepeat } =
    useAudioPlayerStore();

  if (!currentSong) return null;
  const repeatLabel = repeat === "off" ? "Enable repeat" : repeat === "all" ? "Repeat one" : "Disable repeat";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-5 rounded-3xl border-white/10 bg-ink-900/95 pt-12 backdrop-blur-2xl">
        <CoverArt
          src={currentSong.imageUrl}
          alt={currentSong.title}
          className="mx-auto aspect-square w-[min(100%,40dvh)] rounded-2xl shadow-2xl ring-1 ring-white/10"
        />
        <div className="min-w-0 text-center">
          <DialogTitle className="heading-display truncate text-2xl font-semibold leading-tight">
            {currentSong.title}
          </DialogTitle>
          <DialogDescription className="mt-1 truncate">{currentSong.artist}</DialogDescription>
        </div>
        <div>
          <Slider value={[currentTime]} max={duration || 100} step={1} aria-label="Seek" className="py-3" onValueChange={onSeek} />
          <div className="flex justify-between text-xs tabular-nums text-stone-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
            aria-pressed={shuffle}
            onClick={toggleShuffle}
            className={cn(iconBtn, shuffle && "text-saffron-400")}
          >
            <Shuffle className="size-5" />
          </button>
          <button type="button" aria-label="Previous" onClick={playPrev} className={iconBtn}>
            <SkipBack className="size-6 fill-current" />
          </button>
          <button
            type="button"
            aria-label={isPlaying ? "Pause" : "Play"}
            onClick={togglePlay}
            className="flex size-16 items-center justify-center rounded-full bg-white text-ink-950 active:scale-95"
          >
            {isPlaying ? <Pause className="size-7 fill-current" /> : <Play className="ml-1 size-7 fill-current" />}
          </button>
          <button type="button" aria-label="Next" onClick={playNext} className={iconBtn}>
            <SkipForward className="size-6 fill-current" />
          </button>
          <button
            type="button"
            aria-label={repeatLabel}
            onClick={cycleRepeat}
            className={cn(iconBtn, repeat !== "off" && "text-saffron-400")}
          >
            {repeat === "one" ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}
          </button>
        </div>
        <button
          type="button"
          onClick={onShowQueue}
          className="mx-auto inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-stone-300 active:bg-white/10"
        >
          <ListMusic className="size-4" /> Up next
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default NowPlayingDialog;

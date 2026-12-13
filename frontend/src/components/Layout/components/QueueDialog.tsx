import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const QueueDialog = ({ open, onOpenChange }: Props) => {
  const { queue, currentIndex, isPlaying, setCurrentSong } = useAudioPlayerStore();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-white/10 bg-ink-900/95 backdrop-blur-2xl">
        <DialogHeader>
          <DialogTitle className="heading-display text-2xl font-semibold">Up next</DialogTitle>
          <DialogDescription>
            {queue.length ? `${queue.length} songs` : "Nothing queued yet. Play a song or an album."}
          </DialogDescription>
        </DialogHeader>
        <div className="-mr-2 max-h-[60vh] overflow-y-auto pr-2">
          <ul className="space-y-1">
            {queue.map((song, index) => {
              const isCurrent = index === currentIndex;
              return (
                <li key={`${song._id}-${index}`}>
                  <button
                    type="button"
                    onClick={() => setCurrentSong(song)}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/[0.06]",
                      isCurrent && "bg-white/[0.07]"
                    )}
                  >
                    <CoverArt src={song.imageUrl} alt={song.title} className="size-11 shrink-0 rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className={cn("truncate font-medium", isCurrent ? "text-saffron-300" : "text-white")}>
                        {song.title}
                      </p>
                      <p className="truncate text-sm text-stone-400">{song.artist}</p>
                    </div>
                    {isCurrent && isPlaying && <Equalizer className="shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QueueDialog;

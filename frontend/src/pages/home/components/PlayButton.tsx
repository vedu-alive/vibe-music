import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { Song } from "@/types";
import { Pause, Play } from "lucide-react";

type Props = {
  song: Song;
  className?: string;
  size?: "sm" | "md";
};

const PlayButton = ({ song, className, size = "md" }: Props) => {
  const { currentSong, isPlaying, setCurrentSong, togglePlay } = useAudioPlayerStore();
  const isCurrentSong = currentSong?._id === song._id;
  const showPause = isPlaying && isCurrentSong;

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentSong) togglePlay();
    else setCurrentSong(song);
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label={showPause ? `Pause ${song.title}` : `Play ${song.title}`}
      className={cn(
        "btn-brand flex items-center justify-center rounded-full",
        size === "md" ? "size-12" : "size-9",
        "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100",
        //* there is no hover on touch screens, so keep it visible
        "touch:translate-y-0 touch:opacity-100",
        isCurrentSong && "translate-y-0 opacity-100",
        className
      )}
    >
      {showPause ? (
        <Pause className={cn("fill-current", size === "md" ? "size-5" : "size-4")} />
      ) : (
        <Play className={cn("ml-0.5 fill-current", size === "md" ? "size-5" : "size-4")} />
      )}
    </button>
  );
};

export default PlayButton;

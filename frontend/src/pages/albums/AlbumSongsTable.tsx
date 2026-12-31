import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useMusicStore } from "@/store/useMusicStore";
import { formatDuration } from "@/utils";
import { Pause, Play } from "lucide-react";

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";

const AlbumSongsTable = () => {
  const { currentAlbum } = useMusicStore();
  const { playAlbum, togglePlay, isPlaying, currentSong } = useAudioPlayerStore();

  if (!currentAlbum) return null;
  if (currentAlbum.songs.length === 0) {
    return <p className="px-4 py-6 text-sm text-stone-400">This album has no songs yet.</p>;
  }

  return (
    <>
      {currentAlbum.songs.map((song, index) => {
        const isCurrentSong = currentSong?._id === song._id;
        const handleClick = () => (isCurrentSong ? togglePlay() : playAlbum(currentAlbum.songs, index));
        return (
          <div
            key={song._id}
            role="button"
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), handleClick())}
            aria-label={`${isCurrentSong && isPlaying ? "Pause" : "Play"} ${song.title}`}
            className={cn(
              "group grid cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_3rem] md:grid-cols-[2rem_minmax(0,4fr)_minmax(0,2fr)_4rem] items-center gap-3 rounded-xl px-2 md:gap-4 md:px-4 py-2 text-sm text-stone-400 transition-colors hover:bg-white/[0.06]",
              isCurrentSong && "bg-white/[0.05]"
            )}
          >
            <div className="flex items-center justify-center">
              {isCurrentSong && isPlaying ? (
                <>
                  <Equalizer className="group-hover:hidden" />
                  <Pause className="hidden size-4 fill-current text-white group-hover:block" />
                </>
              ) : (
                <>
                  <span className={cn("tabular-nums group-hover:hidden", isCurrentSong && "text-saffron-300")}>
                    {index + 1}
                  </span>
                  <Play className="hidden size-4 fill-current text-white group-hover:block" />
                </>
              )}
            </div>

            <div className="flex min-w-0 items-center gap-3">
              <CoverArt src={song.imageUrl} alt={song.title} className="size-11 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <div className={cn("truncate font-semibold", isCurrentSong ? "text-saffron-300" : "text-white")}>
                  {song.title}
                </div>
                <div className="truncate text-xs">{song.artist}</div>
              </div>
            </div>
            <div className="hidden md:block">{formatDate(song.createdAt)}</div>
            <div className="text-right tabular-nums">{formatDuration(song.duration)}</div>
          </div>
        );
      })}
    </>
  );
};

export default AlbumSongsTable;

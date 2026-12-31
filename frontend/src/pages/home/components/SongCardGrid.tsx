import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { Song } from "@/types";
import PlayButton from "./PlayButton";

const SongCardGrid = ({ songs }: { songs: Song[] }) => {
  const currentId = useAudioPlayerStore((s) => s.currentSong?._id);
  const isPlaying = useAudioPlayerStore((s) => s.isPlaying);

  return (
    <div className="grid grid-cols-2 gap-1 sm:gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {songs.map((song, i) => {
        const isCurrent = currentId === song._id;
        return (
          <div
            key={song._id}
            className={cn(
              "group relative animate-fade-up rounded-2xl p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.05]",
              isCurrent && "bg-white/[0.05]"
            )}
            style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
          >
            <div className="relative mb-3">
              <CoverArt
                src={song.imageUrl}
                alt={song.title}
                className="aspect-square w-full rounded-xl shadow-[0_12px_30px_-10px_rgba(0,0,0,0.8)]"
                imgClassName="transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <PlayButton song={song} className="absolute bottom-2.5 right-2.5" />
            </div>
            <div className="flex items-center gap-2">
              <h3 className={cn("truncate text-sm font-semibold", isCurrent ? "text-saffron-300" : "text-white")}>
                {song.title}
              </h3>
              {isCurrent && isPlaying && <Equalizer className="shrink-0" />}
            </div>
            <p className="mt-0.5 truncate text-xs text-stone-400">{song.artist}</p>
          </div>
        );
      })}
    </div>
  );
};

export default SongCardGrid;

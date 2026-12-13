import FeaturedGridSkeleton from "@/components/Skeletons/FeatureGridSkeleton";
import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useMusicStore } from "@/store/useMusicStore";
import PlayButton from "./PlayButton";

//* compact "quick picks" tiles
const FeaturesSection = () => {
  const { featuredSongs, featuredError, isFeaturedLoading } = useMusicStore();
  const currentId = useAudioPlayerStore((s) => s.currentSong?._id);
  const isPlaying = useAudioPlayerStore((s) => s.isPlaying);

  if (isFeaturedLoading) return <FeaturedGridSkeleton />;
  if (featuredError) return <p className="mb-4 text-rose-400">{featuredError}</p>;
  if (featuredSongs.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="section-title mb-4">Quick picks</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {featuredSongs.map((song, i) => {
          const isCurrent = currentId === song._id;
          return (
            <div
              key={song._id}
              className={cn(
                "group relative flex animate-fade-up items-center gap-3 overflow-hidden rounded-xl border border-white/[0.05] bg-white/[0.04] pr-3 transition-all duration-300 hover:border-white/10 hover:bg-white/[0.08]",
                isCurrent && "border-saffron-400/25 bg-saffron-400/[0.06]"
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <CoverArt src={song.imageUrl} alt={song.title} className="size-16 shrink-0 sm:size-[4.5rem]" />
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-sm font-semibold", isCurrent ? "text-saffron-300" : "text-white")}>
                  {song.title}
                </p>
                <p className="truncate text-xs text-stone-400">{song.artist}</p>
              </div>
              {isCurrent && isPlaying && <Equalizer className="shrink-0 group-hover:hidden" />}
              <PlayButton song={song} size="sm" className="shrink-0" />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturesSection;

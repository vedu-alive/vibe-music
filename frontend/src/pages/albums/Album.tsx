import CoverArt from "@/components/CoverArt";
import { ScrollArea } from "@/components/ui/scroll-area";
import Topbar from "@/components/Topbar";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useMusicStore } from "@/store/useMusicStore.ts";
import { formatDuration } from "@/utils";
import { Clock3, Pause, Play, Shuffle } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import AlbumSongsTable from "./AlbumSongsTable";

const AlbumSkeleton = () => (
  <div className="p-5 sm:p-8">
    <div className="flex flex-col sm:flex-row sm:items-end gap-6">
      <div className="skeleton size-48 sm:size-52 rounded-2xl" />
      <div className="flex-1 space-y-3">
        <div className="skeleton h-4 w-20" />
        <div className="skeleton h-12 w-2/3 max-w-full" />
        <div className="skeleton h-4 w-1/3" />
      </div>
    </div>
    <div className="mt-10 space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton h-14 w-full rounded-xl" />
      ))}
    </div>
  </div>
);

const Albums = () => {
  const { albumId } = useParams();
  const { currentSong, isPlaying, togglePlay, playAlbum, shuffle, toggleShuffle } = useAudioPlayerStore();
  const { fetchAlbumById, currentAlbum, isAlbumLoading, albumError } = useMusicStore();

  useEffect(() => {
    if (albumId) fetchAlbumById(albumId);
  }, [albumId, fetchAlbumById]);

  if (isAlbumLoading) return <AlbumSkeleton />;

  if (albumError || !currentAlbum) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-stone-400">
        <p>{albumError ?? "Album not found"}</p>
        <Link to="/" className="text-sm font-semibold text-saffron-300 hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  const isAlbumActive = currentAlbum.songs.some((song) => song._id === currentSong?._id);
  const totalSeconds = currentAlbum.songs.reduce((sum, s) => sum + (s.duration || 0), 0);
  const totalMinutes = Math.round(totalSeconds / 60);

  const handlePlayAlbum = () => {
    if (isAlbumActive) togglePlay();
    else playAlbum(currentAlbum.songs, 0);
  };

  return (
    <div className="relative flex h-full flex-col">
      <Topbar transparent />
      <ScrollArea className="min-h-0 flex-1">
        <div className="relative">
          {/* artwork-tinted hero */}
          <div className="mask-fade-b absolute inset-x-0 top-0 h-[30rem] overflow-hidden" aria-hidden>
            <img
              src={currentAlbum.imageUrl}
              alt=""
              className="h-full w-full scale-150 object-cover opacity-50 blur-3xl saturate-150"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink-950/20 to-ink-950/60" />
          </div>

          <div className="relative z-10">
            <div className="flex flex-col gap-6 px-5 pb-8 pt-20 sm:flex-row sm:items-end sm:px-8">
              <div className="relative shrink-0 animate-fade-up">
                <div className="absolute -inset-3 rounded-[1.75rem] bg-brand opacity-25 blur-2xl" aria-hidden />
                <CoverArt
                  src={currentAlbum.imageUrl}
                  alt={currentAlbum.title}
                  className="relative size-48 rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/10 lg:size-60"
                />
              </div>
              <div className="min-w-0 animate-fade-up [animation-delay:80ms]">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-200">Album</p>
                <h1 className="heading-display mt-3 break-words text-4xl font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
                  {currentAlbum.title}
                </h1>
                <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-stone-300">
                  <span className="font-semibold text-white">{currentAlbum.artist}</span>
                  {currentAlbum.releaseYear && (
                    <>
                      <span className="text-stone-500">•</span>
                      {currentAlbum.releaseYear}
                    </>
                  )}
                  <span className="text-stone-500">•</span>
                  {currentAlbum.songs.length} {currentAlbum.songs.length === 1 ? "song" : "songs"}
                  {totalSeconds > 0 && (
                    <>
                      <span className="text-stone-500">•</span>
                      <span className="text-stone-400">
                        {totalMinutes >= 1 ? `${totalMinutes} min` : formatDuration(totalSeconds)}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 px-5 pb-4 sm:px-8">
              <button
                type="button"
                onClick={handlePlayAlbum}
                disabled={currentAlbum.songs.length === 0}
                aria-label={isPlaying && isAlbumActive ? "Pause album" : "Play album"}
                className="btn-brand flex size-14 items-center justify-center rounded-full hover:scale-105 disabled:opacity-50"
              >
                {isPlaying && isAlbumActive ? (
                  <Pause className="size-6 fill-current" />
                ) : (
                  <Play className="ml-0.5 size-6 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleShuffle}
                aria-pressed={shuffle}
                aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
                className={cn(
                  "rounded-full p-2 transition-colors hover:bg-white/[0.06]",
                  shuffle ? "text-saffron-400" : "text-stone-400 hover:text-white"
                )}
              >
                <Shuffle className="size-6" />
              </button>
            </div>

            <div className="px-3 pb-10 sm:px-5">
              <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_3rem] md:grid-cols-[2rem_minmax(0,4fr)_minmax(0,2fr)_4rem] gap-3 border-b border-white/[0.06] px-2 md:gap-4 md:px-4 py-2 text-xs font-medium uppercase tracking-wider text-stone-500">
                <div className="text-center">#</div>
                <div>Title</div>
                <div className="hidden md:block">Date added</div>
                <div className="flex justify-end">
                  <Clock3 className="size-4" aria-label="Duration" />
                </div>
              </div>
              <div className="space-y-1 py-3">
                <AlbumSongsTable />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Albums;

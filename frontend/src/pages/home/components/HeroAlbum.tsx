import CoverArt from "@/components/CoverArt";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useMusicStore } from "@/store/useMusicStore";
import { ArrowUpRight, Pause, Play, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { axiosInstance } from "@/lib/axios";
import { Album } from "@/types";
import toast from "react-hot-toast";

//* spotlight banner for the newest album
const HeroAlbum = () => {
  const albums = useMusicStore((s) => s.albums);
  const { currentSong, isPlaying, togglePlay, playAlbum } = useAudioPlayerStore();
  const [starting, setStarting] = useState(false);
  const album = albums[0];

  if (!album) return null;

  const songIds = album.songs as unknown as string[];
  const isThisAlbumPlaying = !!currentSong && currentSong.albumId === album._id;

  const handlePlay = async () => {
    if (isThisAlbumPlaying) return togglePlay();
    setStarting(true);
    try {
      const { data } = await axiosInstance.get<Album>(`/albums/${album._id}`);
      playAlbum(data.songs, 0);
    } catch {
      toast.error("Couldn't load this album");
    } finally {
      setStarting(false);
    }
  };

  return (
    <section className="relative mb-10 overflow-hidden rounded-3xl border border-white/[0.07] animate-fade-up">
      {/* blurred artwork backdrop */}
      <img
        src={album.imageUrl}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-150 object-cover opacity-50 blur-3xl saturate-150"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/70 to-ink-950/30" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(247,144,30,0.25),transparent_55%)]" />

      <div className="relative flex flex-col-reverse items-start gap-5 p-5 sm:flex-row sm:items-center sm:p-8 lg:p-10">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-300/30 bg-saffron-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron-200">
            <Sparkles className="size-3.5" /> Featured album
          </span>
          <h2 className="heading-display mt-4 break-words text-3xl font-semibold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
            {album.title}
          </h2>
          <p className="mt-3 text-sm text-stone-300">
            {album.artist}
            <span className="mx-2 text-stone-500">•</span>
            {songIds.length} {songIds.length === 1 ? "song" : "songs"}
            {album.releaseYear && (
              <>
                <span className="mx-2 text-stone-500">•</span>
                {album.releaseYear}
              </>
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePlay}
              disabled={starting || songIds.length === 0}
              className="btn-brand inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm sm:px-7 disabled:opacity-60"
            >
              {isThisAlbumPlaying && isPlaying ? (
                <>
                  <Pause className="size-4 fill-current" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4 fill-current" /> Play now
                </>
              )}
            </button>
            <Link
              to={`/albums/${album._id}`}
              className="inline-flex h-12 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-5 text-sm sm:px-6 font-semibold text-white backdrop-blur transition-colors hover:bg-white/[0.12]"
            >
              Open album <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="relative shrink-0">
          <div className="absolute -inset-4 rounded-[2rem] bg-brand opacity-30 blur-2xl" aria-hidden />
          <CoverArt
            src={album.imageUrl}
            alt={album.title}
            className="relative size-40 rotate-2 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/15 transition-transform duration-500 hover:rotate-0 hover:scale-[1.03] sm:size-48 lg:size-56"
          />
        </div>
      </div>
    </section>
  );
};

export default HeroAlbum;

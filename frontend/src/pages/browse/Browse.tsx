import Topbar from "@/components/Topbar";
import SectionGridSkeleton from "@/components/Skeletons/SectionGridSkeleton";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useMusicStore } from "@/store/useMusicStore";
import { Play, Search } from "lucide-react";
import { Link } from "react-router-dom";
import CoverArt from "@/components/CoverArt";
import { useEffect, useMemo, useState } from "react";
import SongCardGrid from "../home/components/SongCardGrid";

const Browse = () => {
  const { catalogue, isCatalogueLoading, catalogueError, fetchCatalogue } = useMusicStore();
  const albums = useMusicStore((s) => s.albums);
  const playAlbum = useAudioPlayerStore((s) => s.playAlbum);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchCatalogue();
  }, [fetchCatalogue]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogue;
    return catalogue.filter(
      (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [catalogue, query]);

  return (
    <main className="flex h-full flex-col">
      <Topbar />
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-8 px-5 pb-10 pt-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-300/90">Library</p>
              <h1 className="heading-display mt-2 text-3xl font-semibold sm:text-[2.6rem]">All songs</h1>
              {!isCatalogueLoading && (
                <p className="mt-1 text-sm text-stone-400">
                  {catalogue.length} {catalogue.length === 1 ? "track" : "tracks"}
                </p>
              )}
            </div>
            <div className="flex w-full items-center gap-3 md:w-auto">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs or artists"
                  aria-label="Search songs or artists"
                  className="h-11 w-full md:w-64 rounded-full border-white/10 bg-white/[0.05] pl-10 placeholder:text-stone-500 focus-visible:border-saffron-400/50 focus-visible:ring-0"
                />
              </div>
              <button
                type="button"
                onClick={() => playAlbum(filtered, 0)}
                disabled={filtered.length === 0}
                className="btn-brand inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 md:px-6 text-sm disabled:opacity-50"
              >
                <Play className="size-4 fill-current" /> Play all
              </button>
            </div>
          </div>

          {/* phones have no sidebar library, so list the albums here */}
          {albums.length > 0 && !query && (
            <section className="md:hidden">
              <h2 className="section-title mb-3">Albums</h2>
              <div className="scrollbar-none -mx-5 flex gap-4 overflow-x-auto px-5">
                {albums.map((album) => (
                  <Link key={album._id} to={`/albums/${album._id}`} className="w-32 shrink-0">
                    <CoverArt src={album.imageUrl} alt="" className="aspect-square w-full rounded-xl" />
                    <p className="mt-2 truncate text-sm font-semibold text-white">{album.title}</p>
                    <p className="truncate text-xs text-stone-400">{album.artist}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {catalogueError ? (
            <p className="text-rose-400">{catalogueError}</p>
          ) : isCatalogueLoading ? (
            <SectionGridSkeleton />
          ) : filtered.length === 0 ? (
            <p className="text-stone-400">{query ? "No songs match your search." : "No songs yet."}</p>
          ) : (
            <div className="-mx-3">
              <SongCardGrid songs={filtered} />
            </div>
          )}
        </div>
      </ScrollArea>
    </main>
  );
};

export default Browse;

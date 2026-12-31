import { Logo, Wordmark } from "@/assets/Logo";
import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";
import UnreadBadge from "@/components/UnreadBadge";
import PlaylistSkeleton from "@/components/Skeletons/PlaylistSkeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { selectTotalUnread, useChatStore } from "@/store/useChatStore";
import { useMusicStore } from "@/store/useMusicStore.ts";
import { SignedIn } from "@clerk/clerk-react";
import { Compass, Home, Library, MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";

const NAV = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/browse", label: "Browse", icon: Compass, end: false },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn("nav-item justify-center md:justify-start", isActive && "nav-item-active");

const LeftSidebar = () => {
  const { albums, fetchAlbums, isLoading } = useMusicStore();
  const currentAlbumId = useAudioPlayerStore((s) => s.currentSong?.albumId);
  const isPlaying = useAudioPlayerStore((s) => s.isPlaying);
  const unread = useChatStore(selectTotalUnread);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  return (
    <aside className="scrollbar-none flex h-full flex-col gap-2 overflow-y-auto">
      <div className="glass shrink-0 rounded-2xl p-3">
        <Link to="/" className="mb-3 flex items-center justify-center gap-2.5 px-2 pt-1 lg:justify-start">
          <Logo animated={isPlaying} className="size-9" />
          <Wordmark className="hidden lg:flex" />
        </Link>
        <nav className="space-y-1" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              <Icon className="size-[1.15rem] shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
          <SignedIn>
            <NavLink to="/chat" className={navClass}>
              <MessageCircle className="size-[1.15rem] shrink-0" />
              <span className="hidden md:inline">Messages</span>
              <UnreadBadge count={unread} className="ml-auto" />
            </NavLink>
          </SignedIn>
        </nav>
      </div>

      <div className="glass flex min-h-48 flex-1 flex-col rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-center gap-2 px-2 py-1.5 text-stone-300 md:justify-start">
          <Library className="size-[1.15rem]" />
          <span className="hidden text-sm font-semibold md:inline">Your Library</span>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-1">
            {isLoading ? (
              <PlaylistSkeleton />
            ) : albums.length === 0 ? (
              <p className="hidden px-2 text-sm text-stone-500 md:block">No albums yet</p>
            ) : (
              albums.map((album) => {
                const playingHere = isPlaying && currentAlbumId === album._id;
                return (
                  <NavLink
                    key={album._id}
                    to={`/albums/${album._id}`}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.05]",
                        isActive && "bg-white/[0.07]"
                      )
                    }
                  >
                    <CoverArt
                      src={album.imageUrl}
                      alt={album.title}
                      className="size-12 shrink-0 rounded-lg shadow-lg shadow-black/40"
                      imgClassName="transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="hidden min-w-0 flex-1 md:block">
                      <p className={cn("truncate text-sm font-semibold", playingHere ? "text-saffron-300" : "text-white")}>
                        {album.title}
                      </p>
                      <p className="truncate text-xs text-stone-400">Album · {album.artist}</p>
                    </div>
                    {playingHere && <Equalizer className="hidden md:inline-flex" />}
                  </NavLink>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
};

export default LeftSidebar;

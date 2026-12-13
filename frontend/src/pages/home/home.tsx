import Topbar from "@/components/Topbar";
import { useMusicStore } from "@/store/useMusicStore";
import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import SectionGrid from "./components/SectionGrid";
import FeaturesSection from "./components/FeaturesSection";
import HeroAlbum from "./components/HeroAlbum";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useUser } from "@clerk/clerk-react";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return "Good Night";
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

const Home = () => {
  const {
    fetchFeaturedSongs,
    fetchMadeForYouSongs,
    fetchTrendingSongs,
    madeForYouSongs,
    trendingSongs,
    featuredSongs,
    isFeaturedLoading,
    isTrendingLoading,
    isMadeForYouLoading,
    trendingError,
    madeForYouError,
  } = useMusicStore();
  const initializeQueue = useAudioPlayerStore((s) => s.initializeQueue);
  const { user } = useUser();

  useEffect(() => {
    fetchFeaturedSongs();
    fetchMadeForYouSongs();
    fetchTrendingSongs();
  }, [fetchFeaturedSongs, fetchMadeForYouSongs, fetchTrendingSongs]);

  //* seed the player with whatever loaded once every section has settled
  useEffect(() => {
    if (isFeaturedLoading || isMadeForYouLoading || isTrendingLoading) return;
    const seen = new Set<string>();
    const songs = [...featuredSongs, ...madeForYouSongs, ...trendingSongs].filter(
      (s) => !seen.has(s._id) && seen.add(s._id)
    );
    if (songs.length) initializeQueue(songs);
  }, [
    initializeQueue,
    featuredSongs,
    madeForYouSongs,
    trendingSongs,
    isFeaturedLoading,
    isMadeForYouLoading,
    isTrendingLoading,
  ]);

  return (
    <main className="flex h-full flex-col">
      <Topbar />
      <ScrollArea className="min-h-0 flex-1">
        <div className="px-5 pb-10 pt-6 sm:px-8">
          <header className="mb-8 animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-300/90">{getGreeting()}</p>
            <h1 className="heading-display mt-2 text-3xl font-semibold text-white sm:text-[2.6rem] sm:leading-tight">
              {user?.firstName ? (
                <>
                  Welcome back, <span className="text-gradient italic">{user.firstName}</span>
                </>
              ) : (
                <>
                  Music that sets <span className="text-gradient italic">the vibe</span>
                </>
              )}
            </h1>
          </header>
          <HeroAlbum />
          <FeaturesSection />
          <SectionGrid
            title="Made for you"
            subtitle="A little something picked just for you"
            songs={madeForYouSongs}
            loading={isMadeForYouLoading}
            error={madeForYouError}
          />
          <SectionGrid
            title="Trending now"
            subtitle="What everyone is listening to"
            songs={trendingSongs}
            loading={isTrendingLoading}
            error={trendingError}
          />
        </div>
      </ScrollArea>
    </main>
  );
};

export default Home;

import { Outlet, useLocation } from "react-router-dom";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../ui/resizable";
import LeftSidebar from "./components/LeftSidebar";
import FriendsActivity from "./components/FriendsActivity";
import AudioPlayer from "./components/AudioPlayer";
import PlaybackControles from "./components/PlaybackControles";
import MobileNav from "./components/MobileNav";
import { useEffect, useState } from "react";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useChatStore } from "@/store/useChatStore";
import { useMusicStore } from "@/store/useMusicStore";

//* soft aurora + the current cover, blurred, tint the whole app
const AmbientBackdrop = () => {
  const cover = useAudioPlayerStore((s) => s.currentSong?.imageUrl);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {cover && (
        <img
          key={cover}
          src={cover}
          alt=""
          className="absolute inset-0 h-full w-full scale-125 object-cover opacity-[0.18] blur-[90px] saturate-150 animate-in fade-in duration-1000"
        />
      )}
      <div className="absolute -left-40 -top-40 size-[38rem] rounded-full bg-saffron-500/[0.13] blur-[120px] animate-aurora" />
      <div
        className="absolute -right-32 top-1/3 size-[34rem] rounded-full bg-rose-600/[0.12] blur-[120px] animate-aurora"
        style={{ animationDelay: "-8s" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,rgba(11,9,8,0.65)_70%)]" />
    </div>
  );
};

const PHONE_WIDTH = 768;
const FRIENDS_WIDTH = 1024;

const MainLayout = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < PHONE_WIDTH);
  const [showFriends, setShowFriends] = useState(() => window.innerWidth >= FRIENDS_WIDTH);
  const { pathname } = useLocation();
  const inConversation = useChatStore((s) => !!s.selectedUser) && pathname === "/chat";
  const fetchAlbums = useMusicStore((s) => s.fetchAlbums);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < PHONE_WIDTH);
      //* the activity panel needs room; hide it on tablets
      setShowFriends(window.innerWidth >= FRIENDS_WIDTH);
    };
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  //* the sidebar loads the albums on larger screens; phones have no sidebar
  useEffect(() => {
    if (isMobile) fetchAlbums();
  }, [isMobile, fetchAlbums]);

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-ink-950 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] text-white">
      <AmbientBackdrop />
      <AudioPlayer />
      {isMobile ? (
        <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </div>
      ) : (
        <ResizablePanelGroup direction="horizontal" className="relative z-10 flex h-full flex-1 overflow-hidden p-2 pb-0">
          <ResizablePanel id="sidebar" order={1} defaultSize={19} minSize={13} maxSize={28}>
            <LeftSidebar />
          </ResizablePanel>
          <ResizableHandle className="w-2 bg-transparent transition-colors data-[resize-handle-state=hover]:bg-white/5" />
          <ResizablePanel id="content" order={2} defaultSize={showFriends ? 61 : 81}>
            <div className="glass h-full overflow-hidden rounded-2xl">
              <Outlet />
            </div>
          </ResizablePanel>
          {showFriends && (
            <>
              <ResizableHandle className="w-2 bg-transparent transition-colors data-[resize-handle-state=hover]:bg-white/5" />
              <ResizablePanel id="friends" order={3} defaultSize={20} minSize={0} maxSize={26} collapsedSize={0} collapsible>
                <FriendsActivity />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      )}
      <PlaybackControles />
      {/* an open conversation has its own back button and needs the height */}
      {isMobile && !inConversation && (
        <div className="relative z-20">
          <MobileNav />
        </div>
      )}
    </div>
  );
};

export default MainLayout;

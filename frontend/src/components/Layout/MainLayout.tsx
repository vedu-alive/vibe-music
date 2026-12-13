import { Outlet } from "react-router-dom";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../ui/resizable";
import LeftSidebar from "./components/LeftSidebar";
import FriendsActivity from "./components/FriendsActivity";
import AudioPlayer from "./components/AudioPlayer";
import PlaybackControles from "./components/PlaybackControles";
import { useEffect, useState } from "react";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";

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

const MainLayout = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [showFriends, setShowFriends] = useState(true);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      //* the activity panel needs room; hide it on tablets
      setShowFriends(window.innerWidth >= 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="relative flex h-screen flex-col bg-ink-950 text-white">
      <AmbientBackdrop />
      <AudioPlayer />
      <ResizablePanelGroup direction="horizontal" className="relative z-10 flex h-full flex-1 overflow-hidden p-2 pb-0">
        <ResizablePanel defaultSize={isMobile ? 18 : 19} minSize={isMobile ? 14 : 13} maxSize={28}>
          <LeftSidebar />
        </ResizablePanel>
        <ResizableHandle className="w-2 bg-transparent transition-colors data-[resize-handle-state=hover]:bg-white/5" />
        <ResizablePanel defaultSize={showFriends ? 61 : isMobile ? 82 : 81}>
          <div className="glass h-full overflow-hidden rounded-2xl">
            <Outlet />
          </div>
        </ResizablePanel>
        {showFriends && (
          <>
            <ResizableHandle className="w-2 bg-transparent transition-colors data-[resize-handle-state=hover]:bg-white/5" />
            <ResizablePanel defaultSize={20} minSize={0} maxSize={26} collapsedSize={0} collapsible>
              <FriendsActivity />
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
      <PlaybackControles />
    </div>
  );
};

export default MainLayout;

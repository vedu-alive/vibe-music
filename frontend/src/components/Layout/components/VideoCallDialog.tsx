import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useCallStore } from "@/store/useCallStore";
import { Maximize2, Mic, MicOff, Minimize2, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const StreamVideo = ({
  stream,
  muted = false,
  mirrored = false,
  className,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  mirrored?: boolean;
  className?: string;
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={cn("bg-ink-950 object-cover", mirrored && "-scale-x-100", className)}
    />
  );
};

const STATUS_TEXT = {
  idle: "",
  calling: "Calling…",
  ringing: "Incoming call",
  connecting: "Connecting…",
  "in-call": "In call",
} as const;

const VideoCallDialog = () => {
  const {
    status,
    peerName,
    peerImage,
    localStream,
    remoteStream,
    isMuted,
    isCameraOff,
    isVideo,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleCamera,
  } = useCallStore();

  const open = status !== "idle";
  const isRinging = status === "ringing";
  const [expanded, setExpanded] = useState(false);

  //* leaving browser full screen (Esc, back gesture) also shrinks the call
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const collapse = () => {
    setExpanded(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const expand = () => {
    setExpanded(true);
    //* the whole page goes full screen (not just the dialog) so toasts stay
    //* visible. iPhones don't support this; there the call fills the page instead
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    if (!open) collapse();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && endCall()}>
      <DialogContent
        className={cn(
          "border-white/10 bg-ink-900/95 backdrop-blur-2xl",
          expanded
            ? //* "End call" is the only way to hang up here, so hide the dialog's X
              "left-0 top-0 block h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none border-0 bg-ink-950 p-0 sm:p-0 [&>button]:hidden"
            : "max-w-3xl rounded-3xl"
        )}
        //* don't drop a call because of a stray click outside the dialog
        onInteractOutside={(e) => e.preventDefault()}
        //* Esc leaves full screen first instead of hanging up
        onEscapeKeyDown={(e) => {
          if (!expanded) return;
          e.preventDefault();
          collapse();
        }}
      >
        <DialogHeader
          className={cn(
            expanded &&
              "pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/70 to-transparent pb-10 pl-[max(1.25rem,env(safe-area-inset-left))] pr-20 pt-[max(1.25rem,env(safe-area-inset-top))] text-left"
          )}
        >
          <DialogTitle className="heading-display text-2xl font-semibold">{peerName ?? "Call"}</DialogTitle>
          <DialogDescription>
            {isRinging ? `Incoming ${isVideo ? "video" : "voice"} call` : STATUS_TEXT[status]}
          </DialogDescription>
        </DialogHeader>

        {isRinging ? (
          <div className="flex flex-col items-center gap-6 py-6">
            <Avatar className="size-28 ring-4 ring-saffron-400/50 shadow-[0_0_60px_-10px_rgba(247,144,30,0.7)] animate-pulse">
              <AvatarImage src={peerImage ?? undefined} />
              <AvatarFallback>{peerName?.[0] ?? "?"}</AvatarFallback>
            </Avatar>
            <div className="flex gap-8">
              <Button
                size="icon"
                aria-label="Decline call"
                className="size-16 rounded-full bg-rose-500 shadow-lg shadow-rose-500/30 hover:bg-rose-600"
                onClick={rejectCall}
              >
                <PhoneOff />
              </Button>
              <Button
                size="icon"
                aria-label="Accept call"
                className="size-16 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30 hover:bg-emerald-600"
                onClick={acceptCall}
              >
                {isVideo ? <Video /> : <Phone />}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className={cn(
                "overflow-hidden bg-ink-950",
                expanded
                  ? "absolute inset-0"
                  : "relative aspect-[3/4] max-h-[min(55dvh,calc(100dvh-14rem))] w-full rounded-2xl ring-1 ring-white/10 sm:aspect-video"
              )}>
              {/* also plays the sound, so voice calls need it too */}
              {remoteStream && (
                <StreamVideo
                  stream={remoteStream}
                  className={cn("absolute inset-0 h-full w-full", expanded && "md:object-contain", !isVideo && "opacity-0")}
                />
              )}
              {(!remoteStream || !isVideo) && (
                <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 text-stone-400">
                  <Avatar className={isVideo ? "size-20" : "size-28 ring-4 ring-saffron-400/40"}>
                    <AvatarImage src={peerImage ?? undefined} />
                    <AvatarFallback>{peerName?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>
                  <span>{STATUS_TEXT[status]}</span>
                </div>
              )}
              {localStream && isVideo && (
                <StreamVideo
                  stream={localStream}
                  muted
                  mirrored
                  className={cn(
                    "absolute right-3 aspect-[3/4] w-24 rounded-xl border border-white/15 shadow-2xl sm:aspect-video sm:w-1/4 sm:min-w-[120px] sm:max-w-[240px]",
                    expanded
                      ? "bottom-[calc(6.5rem+env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))]"
                      : "bottom-3",
                    isCameraOff && "opacity-0"
                  )}
                />
              )}
              <Button
                size="icon"
                variant="secondary"
                aria-label={expanded ? "Exit full screen" : "Expand to full screen"}
                title={expanded ? "Exit full screen" : "Full screen"}
                className={cn(
                  "absolute right-3 top-3 z-20 size-11 rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70",
                  expanded &&
                    "right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))]"
                )}
                onClick={expanded ? collapse : expand}
              >
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </Button>
            </div>

            <div
              className={cn(
                "flex items-center justify-center gap-4",
                expanded &&
                  "absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 to-transparent pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10"
              )}
            >
              <Button
                size="icon"
                variant="secondary"
                aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                className="size-12 rounded-full bg-white/[0.08] text-white hover:bg-white/[0.14]"
                onClick={toggleMute}
                disabled={!localStream}
              >
                {isMuted ? <MicOff /> : <Mic />}
              </Button>
              {isVideo && (
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
                  className="size-12 rounded-full bg-white/[0.08] text-white hover:bg-white/[0.14]"
                  onClick={toggleCamera}
                  disabled={!localStream}
                >
                  {isCameraOff ? <VideoOff /> : <Video />}
                </Button>
              )}
              <Button
                size="icon"
                aria-label="End call"
                className="size-12 rounded-full bg-rose-500 shadow-lg shadow-rose-500/30 hover:bg-rose-600"
                onClick={endCall}
              >
                <PhoneOff />
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VideoCallDialog;

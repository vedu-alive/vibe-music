import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useCallStore } from "@/store/useCallStore";
import { Mic, MicOff, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";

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
  ringing: "is calling you",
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
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleCamera,
  } = useCallStore();

  const open = status !== "idle";
  const isRinging = status === "ringing";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && endCall()}>
      <DialogContent
        className="max-w-3xl rounded-3xl border-white/10 bg-ink-900/95 backdrop-blur-2xl"
        //* don't drop a call because of a stray click outside the dialog
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="heading-display text-2xl font-semibold">{peerName ?? "Video call"}</DialogTitle>
          <DialogDescription>{STATUS_TEXT[status]}</DialogDescription>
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
                <Phone />
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink-950 ring-1 ring-white/10">
              {remoteStream ? (
                <StreamVideo stream={remoteStream} className="h-full w-full" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-stone-400">
                  <Avatar className="size-20">
                    <AvatarImage src={peerImage ?? undefined} />
                    <AvatarFallback>{peerName?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>
                  <span>{STATUS_TEXT[status]}</span>
                </div>
              )}
              {localStream && (
                <StreamVideo
                  stream={localStream}
                  muted
                  mirrored
                  className={cn(
                    "absolute bottom-3 right-3 w-1/4 min-w-[120px] aspect-video rounded-xl border border-white/15 shadow-2xl",
                    isCameraOff && "opacity-0"
                  )}
                />
              )}
            </div>

            <div className="flex items-center justify-center gap-4">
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

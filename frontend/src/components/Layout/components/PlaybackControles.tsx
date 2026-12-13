import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { audioElementRef } from "@/lib/audioElement";
import { cn } from "@/lib/utils";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { formatTime } from "@/utils";
import {
  ListMusic,
  LucideVolume2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  VolumeOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import QueueDialog from "./QueueDialog";
import CoverArt from "@/components/CoverArt";
import Equalizer from "@/components/Equalizer";

const VOLUME_KEY = "vibe-music:volume";

const PlaybackControles = () => {
  const {
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    currentSong,
    shuffle,
    repeat,
    toggleShuffle,
    cycleRepeat,
  } = useAudioPlayerStore();
  const [volume, setVolume] = useState(() => {
    const saved = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(saved) && localStorage.getItem(VOLUME_KEY) !== null ? saved : 75;
  });
  const lastVolumeRef = useRef(volume || 75);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queueOpen, setQueueOpen] = useState(false);

  //* keep the audio element's volume in sync with the slider
  useEffect(() => {
    if (audioElementRef.current) audioElementRef.current.volume = volume / 100;
    localStorage.setItem(VOLUME_KEY, String(volume));
  }, [volume]);

  useEffect(() => {
    const audio = audioElementRef.current;
    if (!audio) return;
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    updateTime();
    updateDuration();
    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("loadedmetadata", updateDuration);
    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("loadedmetadata", updateDuration);
    };
  }, [currentSong]);

  const handleSeek = (value: number[]) => {
    if (audioElementRef.current) {
      audioElementRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const toggleMute = () => {
    if (volume === 0) {
      setVolume(lastVolumeRef.current || 75);
    } else {
      lastVolumeRef.current = volume;
      setVolume(0);
    }
  };

  const repeatLabel = repeat === "off" ? "Enable repeat" : repeat === "all" ? "Repeat one" : "Disable repeat";

  const iconBtn = "rounded-full text-stone-400 hover:bg-white/[0.06] hover:text-white";

  return (
    <footer className="relative z-20 p-2">
      <QueueDialog open={queueOpen} onOpenChange={setQueueOpen} />
      <div className="glass-strong mx-auto flex h-[4.75rem] items-center justify-between gap-4 rounded-2xl px-3 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.7)] sm:h-[5.25rem] sm:px-4">
        {/* Currently playing song */}
        <div className="hidden w-[30%] min-w-[180px] items-center gap-3 sm:flex">
          {currentSong ? (
            <>
              <div className="relative">
                <CoverArt
                  src={currentSong.imageUrl}
                  alt={currentSong.title}
                  className={cn(
                    "size-14 rounded-xl shadow-lg shadow-black/50 ring-1 ring-white/10 transition-transform duration-500",
                    isPlaying && "scale-[1.03]"
                  )}
                />
                {isPlaying && (
                  <span className="absolute -inset-1 -z-10 rounded-2xl bg-brand opacity-40 blur-md" aria-hidden />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-white">{currentSong.title}</span>
                  {isPlaying && <Equalizer className="shrink-0" />}
                </div>
                <div className="truncate text-xs text-stone-400">{currentSong.artist}</div>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone-500">Pick something to play</p>
          )}
        </div>

        {/* Player controls */}
        <div className="flex max-w-full flex-1 flex-col items-center gap-1 sm:max-w-[45%]">
          <div className="flex items-center gap-3 sm:gap-4">
            <Button
              size="icon"
              variant="ghost"
              aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
              aria-pressed={shuffle}
              title={shuffle ? "Disable shuffle" : "Enable shuffle"}
              onClick={toggleShuffle}
              className={cn("relative hidden sm:inline-flex", iconBtn, shuffle && "text-saffron-400 hover:text-saffron-300")}
            >
              <Shuffle className="h-4 w-4" />
              {shuffle && <span className="absolute bottom-0.5 size-1 rounded-full bg-saffron-400" />}
            </Button>
            <Button size="icon" variant="ghost" aria-label="Previous" className={iconBtn} onClick={playPrev} disabled={!currentSong}>
              <SkipBack className="h-5 w-5 fill-current" />
            </Button>
            <Button
              size="icon"
              aria-label={isPlaying ? "Pause" : "Play"}
              className="size-11 rounded-full bg-white text-ink-950 shadow-[0_6px_24px_-4px_rgba(255,255,255,0.35)] transition-transform hover:scale-105 hover:bg-white active:scale-95 [&_svg]:size-5"
              onClick={togglePlay}
              disabled={!currentSong}
            >
              {isPlaying ? <Pause className="fill-current" /> : <Play className="ml-0.5 fill-current" />}
            </Button>
            <Button size="icon" variant="ghost" aria-label="Next" className={iconBtn} onClick={playNext} disabled={!currentSong}>
              <SkipForward className="h-5 w-5 fill-current" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={repeatLabel}
              title={repeatLabel}
              onClick={cycleRepeat}
              className={cn("relative hidden sm:inline-flex", iconBtn, repeat !== "off" && "text-saffron-400 hover:text-saffron-300")}
            >
              {repeat === "one" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
              {repeat !== "off" && <span className="absolute bottom-0.5 size-1 rounded-full bg-saffron-400" />}
            </Button>
          </div>
          <div className="hidden w-full items-center gap-2.5 sm:flex">
            <div className="w-10 text-right text-[11px] tabular-nums text-stone-400">{formatTime(currentTime)}</div>
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={1}
              aria-label="Seek"
              className="w-full"
              onValueChange={handleSeek}
              disabled={!currentSong}
            />
            <div className="w-10 text-[11px] tabular-nums text-stone-400">{formatTime(duration)}</div>
          </div>
        </div>

        <div className="hidden w-[30%] min-w-[180px] items-center justify-end gap-2 sm:flex">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Show queue"
            title="Queue"
            className={iconBtn}
            onClick={() => setQueueOpen(true)}
          >
            <ListMusic className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className={iconBtn}
            onClick={toggleMute}
          >
            {volume === 0 ? <VolumeOff className="h-4 w-4" /> : <LucideVolume2 className="h-4 w-4" />}
          </Button>
          <Slider
            value={[volume]}
            max={100}
            step={1}
            aria-label="Volume"
            className="w-24"
            onValueChange={(value) => setVolume(value[0])}
          />
        </div>
      </div>
    </footer>
  );
};

export default PlaybackControles;

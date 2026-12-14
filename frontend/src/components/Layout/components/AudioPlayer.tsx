import { audioElementRef } from "@/lib/audioElement";
import { useAudioPlayerStore } from "@/store/useAudioPlayerStore";
import { useEffect, useRef } from "react";

const AudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const prevSongRef = useRef<string | null>(null);
  const currentSong = useAudioPlayerStore((s) => s.currentSong);
  const isPlaying = useAudioPlayerStore((s) => s.isPlaying);

  useEffect(() => {
    audioElementRef.current = audioRef.current;
    return () => {
      audioElementRef.current = null;
    };
  }, []);

  //* song change: load the new source
  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong || !audio) return;
    if (prevSongRef.current !== currentSong.audioUrl) {
      audio.src = currentSong.audioUrl;
      audio.currentTime = 0;
      prevSongRef.current = currentSong.audioUrl;
    }
  }, [currentSong]);

  //* play / pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;
    if (isPlaying) {
      audio.play().catch((err) => {
        //* autoplay blocked or source failed: reflect reality in the UI
        if (err.name !== "AbortError") useAudioPlayerStore.setState({ isPlaying: false });
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong]);

  //* end of track: honour repeat-one, otherwise advance
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => {
      const { repeat, playNext } = useAudioPlayerStore.getState();
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        playNext();
      }
    };
    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, []);

  //* crossOrigin lets the call mix in the song (Web Audio can't read untrusted
  //* cross-origin media); song hosts (same origin, Cloudinary) send CORS headers
  return <audio ref={audioRef} preload="metadata" crossOrigin="anonymous" />;
};

export default AudioPlayer;

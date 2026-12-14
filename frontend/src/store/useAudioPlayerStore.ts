import { create } from "zustand";
import { Song } from "@/types";
import { useChatStore } from "./useChatStore";
import { audioElementRef } from "@/lib/audioElement";

export type RepeatMode = "off" | "all" | "one";

interface AudioPlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
  //* indexes played before the current one, so "previous" works while shuffled
  history: number[];
  playAlbum: (songs: Song[], index?: number) => void;
  initializeQueue: (songs: Song[]) => void;
  setCurrentSong: (song: Song | null) => void;
  togglePlay: () => void;
  pause: () => void;
  playNext: () => void;
  playPrev: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
}

const broadcastActivity = (song: Song | null, playing: boolean) => {
  useChatStore
    .getState()
    .updateActivity(playing && song ? `Playing ${song.title} by ${song.artist}` : "Idle");
};

const restartCurrentSong = () => {
  const audio = audioElementRef.current;
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
};

const randomOtherIndex = (length: number, current: number) => {
  if (length <= 1) return 0;
  const offset = 1 + Math.floor(Math.random() * (length - 1));
  return (current + offset) % length;
};

export const useAudioPlayerStore = create<AudioPlayerStore>((set, get) => {
  const playIndex = (index: number, history = get().history) => {
    const { queue, currentSong } = get();
    const song = queue[index];
    if (!song) return;
    if (song._id === currentSong?._id) restartCurrentSong();
    set({ currentSong: song, currentIndex: index, isPlaying: true, history });
    broadcastActivity(song, true);
  };

  return {
    currentSong: null,
    isPlaying: false,
    queue: [],
    currentIndex: -1,
    shuffle: false,
    repeat: "off",
    history: [],

    initializeQueue: (songs) => {
      //* don't hijack a queue the user has started (e.g. an album)
      if (get().currentSong) return;
      set({ queue: songs, currentIndex: songs.length ? 0 : -1, currentSong: songs[0] ?? null, history: [] });
    },

    playAlbum: (songs, index = 0) => {
      if (songs.length === 0) return;
      set({ queue: songs, history: [] });
      playIndex(index, []);
    },

    setCurrentSong: (song) => {
      if (!song) return;
      const { queue, currentIndex, history } = get();
      let songIdx = queue.findIndex((s) => s._id === song._id);
      if (songIdx === -1) {
        //* song from outside the queue: play it next in the current queue
        const insertAt = currentIndex + 1;
        set({ queue: [...queue.slice(0, insertAt), song, ...queue.slice(insertAt)] });
        songIdx = insertAt;
      }
      playIndex(songIdx, currentIndex >= 0 ? [...history, currentIndex] : history);
    },

    togglePlay: () => {
      const { isPlaying, currentSong } = get();
      if (!currentSong) return;
      set({ isPlaying: !isPlaying });
      broadcastActivity(currentSong, !isPlaying);
    },

    pause: () => {
      if (!get().isPlaying) return;
      set({ isPlaying: false });
      broadcastActivity(get().currentSong, false);
    },

    playNext: () => {
      const { queue, currentIndex, shuffle, repeat, history } = get();
      if (queue.length === 0) return;

      let nextIndex: number;
      if (shuffle) {
        nextIndex = randomOtherIndex(queue.length, currentIndex);
      } else if (currentIndex + 1 < queue.length) {
        nextIndex = currentIndex + 1;
      } else if (repeat !== "off") {
        nextIndex = 0;
      } else {
        //* end of the queue
        set({ isPlaying: false });
        broadcastActivity(null, false);
        return;
      }
      playIndex(nextIndex, [...history, currentIndex].slice(-100));
    },

    playPrev: () => {
      const { currentIndex, history } = get();
      //* restart the current song if it has been playing for a few seconds
      if ((audioElementRef.current?.currentTime ?? 0) > 3) {
        restartCurrentSong();
        return;
      }
      if (history.length > 0) {
        playIndex(history[history.length - 1], history.slice(0, -1));
        return;
      }
      if (currentIndex > 0) {
        playIndex(currentIndex - 1, []);
        return;
      }
      restartCurrentSong();
    },

    toggleShuffle: () => set({ shuffle: !get().shuffle }),

    cycleRepeat: () => {
      const order: RepeatMode[] = ["off", "all", "one"];
      set({ repeat: order[(order.indexOf(get().repeat) + 1) % order.length] });
    },
  };
});

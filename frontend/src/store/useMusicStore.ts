import { axiosInstance, getErrorMessage } from "@/lib/axios";
import { Album, Song, Stats } from "@/types";
import { create } from "zustand";
import toast from "react-hot-toast";

interface MusicStoreInterface {
  //* data
  albums: Album[];
  songs: Song[];
  catalogue: Song[];
  currentAlbum: Album | null;
  madeForYouSongs: Song[];
  featuredSongs: Song[];
  trendingSongs: Song[];
  stats: Stats;
  //* loading states
  isLoading: boolean;
  isAlbumLoading: boolean;
  isFeaturedLoading: boolean;
  isMadeForYouLoading: boolean;
  isTrendingLoading: boolean;
  isStatsLoading: boolean;
  isSongsLoading: boolean;
  isCatalogueLoading: boolean;
  //* errors
  error: string | null;
  albumError: string | null;
  featuredError: string | null;
  madeForYouError: string | null;
  trendingError: string | null;
  statsError: string | null;
  songsError: string | null;
  catalogueError: string | null;
  //* actions
  fetchAlbums: () => Promise<void>;
  fetchAlbumById: (albumId: string) => Promise<void>;
  fetchFeaturedSongs: () => Promise<void>;
  fetchMadeForYouSongs: () => Promise<void>;
  fetchTrendingSongs: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchSongs: () => Promise<void>;
  fetchCatalogue: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  deleteSong: (songId: string) => Promise<void>;
  deleteAlbum: (albumId: string) => Promise<void>;
}

export const useMusicStore = create<MusicStoreInterface>((set, get) => ({
  albums: [],
  songs: [],
  catalogue: [],
  featuredSongs: [],
  madeForYouSongs: [],
  trendingSongs: [],
  stats: {
    totalAlbums: 0,
    totalArtists: 0,
    totalSongs: 0,
    totalUsers: 0,
  },
  isLoading: false,
  isSongsLoading: false,
  isStatsLoading: false,
  isAlbumLoading: false,
  isCatalogueLoading: false,
  isFeaturedLoading: false,
  isMadeForYouLoading: false,
  isTrendingLoading: false,
  error: null,
  albumError: null,
  currentAlbum: null,
  featuredError: null,
  madeForYouError: null,
  statsError: null,
  songsError: null,
  trendingError: null,
  catalogueError: null,

  fetchAlbums: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/albums");
      set({ albums: response.data });
    } catch (error) {
      set({ error: getErrorMessage(error) });
    } finally {
      set({ isLoading: false });
    }
  },
  fetchAlbumById: async (albumId: string) => {
    set({ isAlbumLoading: true, albumError: null });
    try {
      const response = await axiosInstance.get(`/albums/${albumId}`);
      set({ currentAlbum: response.data });
    } catch (error) {
      set({ currentAlbum: null, albumError: getErrorMessage(error) });
    } finally {
      set({ isAlbumLoading: false });
    }
  },
  fetchFeaturedSongs: async () => {
    set({ isFeaturedLoading: true, featuredError: null });
    try {
      const res = await axiosInstance.get("/songs/featured");
      set({ featuredSongs: res.data });
    } catch (error) {
      set({ featuredError: getErrorMessage(error) });
    } finally {
      set({ isFeaturedLoading: false });
    }
  },
  fetchMadeForYouSongs: async () => {
    set({ isMadeForYouLoading: true, madeForYouError: null });
    try {
      const res = await axiosInstance.get("/songs/made-for-you");
      set({ madeForYouSongs: res.data });
    } catch (error) {
      set({ madeForYouError: getErrorMessage(error) });
    } finally {
      set({ isMadeForYouLoading: false });
    }
  },
  fetchTrendingSongs: async () => {
    set({ isTrendingLoading: true, trendingError: null });
    try {
      const res = await axiosInstance.get("/songs/trending");
      set({ trendingSongs: res.data });
    } catch (error) {
      set({ trendingError: getErrorMessage(error) });
    } finally {
      set({ isTrendingLoading: false });
    }
  },
  fetchSongs: async () => {
    set({ songsError: null, isSongsLoading: true });
    try {
      const res = await axiosInstance.get("/songs");
      set({ songs: res.data });
    } catch (error) {
      set({ songsError: getErrorMessage(error) });
    } finally {
      set({ isSongsLoading: false });
    }
  },
  fetchCatalogue: async () => {
    set({ catalogueError: null, isCatalogueLoading: get().catalogue.length === 0 });
    try {
      const res = await axiosInstance.get("/songs/all");
      set({ catalogue: res.data });
    } catch (error) {
      set({ catalogueError: getErrorMessage(error) });
    } finally {
      set({ isCatalogueLoading: false });
    }
  },
  fetchStats: async () => {
    set({ isStatsLoading: true, statsError: null });
    try {
      const res = await axiosInstance.get("/stats");
      set({ stats: res.data });
    } catch (error) {
      set({ statsError: getErrorMessage(error) });
    } finally {
      set({ isStatsLoading: false });
    }
  },
  refreshAdminData: async () => {
    const { fetchAlbums, fetchSongs, fetchStats } = get();
    await Promise.all([fetchAlbums(), fetchSongs(), fetchStats()]);
  },
  deleteSong: async (songId: string) => {
    try {
      await axiosInstance.delete(`/admin/songs/${songId}`);
      toast.success("Song deleted successfully");
      //* album song counts and stats change too
      await get().refreshAdminData();
    } catch (error) {
      toast.error(`Error deleting song: ${getErrorMessage(error)}`);
      console.error(error);
    }
  },
  deleteAlbum: async (albumId: string) => {
    try {
      await axiosInstance.delete(`/admin/albums/${albumId}`);
      toast.success("Album deleted successfully");
      //* the backend also deletes the album's songs
      await get().refreshAdminData();
    } catch (error) {
      toast.error(`Error deleting album: ${getErrorMessage(error)}`);
      console.error(error);
    }
  },
}));

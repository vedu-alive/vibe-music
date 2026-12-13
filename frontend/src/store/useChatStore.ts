import { axiosInstance, getAuthToken, getErrorMessage } from "@/lib/axios";
import { Message, User } from "@/types";
import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import toast from "react-hot-toast";

interface ChatStore {
  users: User[];
  isLoading: boolean;
  error: string | null;
  socket: Socket;
  currentUserId: string | null;
  isConnected: boolean;
  messageLoading: boolean;
  onlineUsers: Set<string>;
  userActivities: Map<string, string>;
  messages: Message[];
  selectedUser: User | null;
  fetchUsers: () => Promise<void>;
  initializeSocket: (userId: string) => void;
  sendMessage: (receiverId: string, content: string) => void;
  updateActivity: (activity: string) => void;
  disconnectSocket: () => void;
  fetchMessages: (userId: string) => Promise<void>;
  setSelectedUser: (user: User | null) => void;
}

const CHAT_EVENTS = [
  "users_online",
  "activities",
  "user_connected",
  "user_disconnected",
  "new_message",
  "message_sent",
  "message_error",
  "activity_updated",
  "connect_error",
];

const baseUrl = import.meta.env.MODE === "development" ? "http://localhost:9000" : "/";
const socket = io(baseUrl, {
  autoConnect: false, //* only connect once the user is authenticated
  withCredentials: true,
  //* evaluated on every (re)connect, so an expired token is never reused
  auth: (cb) => {
    getAuthToken()
      .then((token) => cb({ token }))
      .catch(() => cb({}));
  },
});

export const useChatStore = create<ChatStore>((set, get) => {
  //* only show messages that belong to the conversation that is open
  const appendIfInConversation = (message: Message) => {
    const { selectedUser, currentUserId, messages } = get();
    if (!selectedUser || !currentUserId) return;
    const participants = [message.senderId, message.receiverId];
    if (!participants.includes(selectedUser.clerkId) || !participants.includes(currentUserId)) return;
    if (messages.some((m) => m._id === message._id)) return;
    set({ messages: [...messages, message] });
  };

  return {
    users: [],
    isLoading: false,
    error: null,
    socket,
    currentUserId: null,
    isConnected: false,
    messageLoading: false,
    onlineUsers: new Set(),
    userActivities: new Map(),
    messages: [],
    selectedUser: null,
    fetchUsers: async () => {
      set({ isLoading: get().users.length === 0, error: null });
      try {
        const response = await axiosInstance.get("/users");
        set({ users: response.data });
      } catch (error) {
        set({ error: getErrorMessage(error) });
        console.error(error);
      } finally {
        set({ isLoading: false });
      }
    },
    initializeSocket: (userId) => {
      if (get().isConnected) return;
      set({ currentUserId: userId, isConnected: true });

      socket.on("users_online", (users: string[]) => {
        set({ onlineUsers: new Set(users) });
      });

      socket.on("activities", (activities: [string, string][]) => {
        set({ userActivities: new Map(activities) });
      });

      socket.on("user_connected", (id: string) => {
        set({ onlineUsers: new Set([...get().onlineUsers, id]) });
      });

      socket.on("user_disconnected", (id: string) => {
        const onlineUsers = new Set(get().onlineUsers);
        onlineUsers.delete(id);
        const userActivities = new Map(get().userActivities);
        userActivities.delete(id);
        set({ onlineUsers, userActivities });
      });

      socket.on("new_message", appendIfInConversation);
      socket.on("message_sent", appendIfInConversation);
      socket.on("message_error", (message: string) => toast.error(message));

      socket.on("activity_updated", ({ userId: id, activity }: { userId: string; activity: string }) => {
        set({ userActivities: new Map([...get().userActivities, [id, activity]]) });
      });

      socket.on("connect_error", (err) => console.error("socket connect_error", err.message));

      socket.connect();
    },
    disconnectSocket: () => {
      if (!get().isConnected) return;
      CHAT_EVENTS.forEach((event) => socket.off(event));
      socket.disconnect();
      set({
        isConnected: false,
        currentUserId: null,
        onlineUsers: new Set(),
        userActivities: new Map(),
        messages: [],
        selectedUser: null,
      });
    },
    sendMessage: (receiverId, content) => {
      const text = content.trim();
      if (!text) return;
      socket.emit("send_message", { receiverId, content: text });
    },
    updateActivity: (activity) => {
      if (socket.connected) socket.emit("update_activity", { activity });
    },
    fetchMessages: async (userId: string) => {
      set({ messageLoading: true, error: null, messages: [] });
      try {
        const response = await axiosInstance.get(`/users/messages/${userId}`);
        //* ignore a stale response if the user switched conversations meanwhile
        if (get().selectedUser?.clerkId === userId) set({ messages: response.data });
      } catch (error) {
        set({ error: getErrorMessage(error) });
        console.error(error);
      } finally {
        set({ messageLoading: false });
      }
    },
    setSelectedUser: (user) => {
      set({ selectedUser: user });
    },
  };
});

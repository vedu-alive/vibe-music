import { create } from "zustand";
import toast from "react-hot-toast";
import type { Socket } from "socket.io-client";
import { useChatStore } from "./useChatStore";
import type { User } from "@/types";

export type CallStatus = "idle" | "calling" | "ringing" | "connecting" | "in-call";

const RING_TIMEOUT_MS = 30_000;

const buildIceServers = (): RTCIceServer[] => {
  const servers: RTCIceServer[] = [
    { urls: ["stun:stun.l.google.com:19302", "stun:global.stun.twilio.com:3478"] },
  ];
  //* STUN alone fails behind symmetric NATs; configure a TURN server for those
  const turnUrl = import.meta.env.VITE_TURN_URL;
  if (turnUrl) {
    servers.push({
      urls: turnUrl,
      username: import.meta.env.VITE_TURN_USERNAME,
      credential: import.meta.env.VITE_TURN_CREDENTIAL,
    });
  }
  return servers;
};

interface IncomingCall {
  from: string;
  fromName: string;
  fromImage: string | null;
  offer: RTCSessionDescriptionInit;
}

interface CallStore {
  status: CallStatus;
  peerUserId: string | null;
  peerName: string | null;
  peerImage: string | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isCameraOff: boolean;
  startCall: (user: User) => Promise<void>;
  acceptCall: () => Promise<void>;
  rejectCall: () => void;
  endCall: () => void;
  toggleMute: () => void;
  toggleCamera: () => void;
  bindSocket: (socket: Socket) => () => void;
}

//* WebRTC objects are not serialisable state, keep them outside the store
let pc: RTCPeerConnection | null = null;
let pendingOffer: RTCSessionDescriptionInit | null = null;
let pendingCandidates: RTCIceCandidateInit[] = [];
let ringTimer: ReturnType<typeof setTimeout> | null = null;

const getSocket = () => useChatStore.getState().socket;

const getMedia = () => navigator.mediaDevices.getUserMedia({ video: true, audio: true });

const mediaErrorMessage = (error: unknown) =>
  error instanceof DOMException && error.name === "NotAllowedError"
    ? "Camera / microphone permission was denied"
    : "Could not access camera or microphone";

const initialState = {
  status: "idle" as CallStatus,
  peerUserId: null,
  peerName: null,
  peerImage: null,
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isCameraOff: false,
};

export const useCallStore = create<CallStore>((set, get) => {
  const cleanup = () => {
    if (ringTimer) clearTimeout(ringTimer);
    ringTimer = null;
    get().localStream?.getTracks().forEach((t) => t.stop());
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.onconnectionstatechange = null;
      pc.close();
    }
    pc = null;
    pendingOffer = null;
    pendingCandidates = [];
    set({ ...initialState });
  };

  const startRingTimer = (onTimeout: () => void) => {
    if (ringTimer) clearTimeout(ringTimer);
    ringTimer = setTimeout(onTimeout, RING_TIMEOUT_MS);
  };

  const createPeer = (peerUserId: string, localStream: MediaStream) => {
    const peer = new RTCPeerConnection({ iceServers: buildIceServers() });
    localStream.getTracks().forEach((track) => peer.addTrack(track, localStream));

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        getSocket().emit("call:ice-candidate", { to: peerUserId, candidate: event.candidate.toJSON() });
      }
    };
    peer.ontrack = (event) => {
      const stream = event.streams[0] ?? get().remoteStream ?? new MediaStream();
      if (!event.streams[0]) stream.addTrack(event.track);
      set({ remoteStream: stream });
    };
    peer.onconnectionstatechange = () => {
      if (peer !== pc) return;
      if (peer.connectionState === "connected") {
        if (ringTimer) clearTimeout(ringTimer);
        set({ status: "in-call" });
      } else if (peer.connectionState === "failed") {
        toast.error("Call connection failed");
        get().endCall();
      }
    };
    return peer;
  };

  const flushCandidates = async () => {
    if (!pc) return;
    const candidates = pendingCandidates;
    pendingCandidates = [];
    for (const candidate of candidates) {
      await pc.addIceCandidate(candidate).catch((e) => console.warn("addIceCandidate", e));
    }
  };

  //* ---------- signalling handlers ----------
  const onIncoming = (call: IncomingCall) => {
    if (get().status !== "idle") {
      getSocket().emit("call:reject", { to: call.from }); //* busy
      return;
    }
    pendingOffer = call.offer;
    pendingCandidates = [];
    set({ status: "ringing", peerUserId: call.from, peerName: call.fromName, peerImage: call.fromImage });
    startRingTimer(() => get().status === "ringing" && get().rejectCall());
  };

  const onAnswered = async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
    if (!pc || from !== get().peerUserId || get().status !== "calling") return;
    try {
      await pc.setRemoteDescription(answer);
      await flushCandidates();
      set({ status: "connecting" });
    } catch (error) {
      console.error(error);
      toast.error("Could not connect the call");
      get().endCall();
    }
  };

  const onIceCandidate = async ({ from, candidate }: { from: string; candidate: RTCIceCandidateInit }) => {
    if (from !== get().peerUserId) return;
    if (pc?.remoteDescription) {
      await pc.addIceCandidate(candidate).catch((e) => console.warn("addIceCandidate", e));
    } else {
      pendingCandidates.push(candidate); //* arrived before the offer/answer was applied
    }
  };

  const onRejected = ({ from }: { from: string }) => {
    if (from !== get().peerUserId) return;
    toast(`${get().peerName ?? "User"} declined the call`);
    cleanup();
  };

  const onEnded = ({ from }: { from: string }) => {
    if (from !== get().peerUserId) return;
    const wasRinging = get().status === "ringing";
    toast(wasRinging ? "Missed call" : "Call ended");
    cleanup();
  };

  const onUnavailable = ({ reason }: { reason: string }) => {
    toast.error(reason || "User is unavailable");
    cleanup();
  };

  return {
    ...initialState,

    startCall: async (user) => {
      if (get().status !== "idle") return;
      set({ status: "calling", peerUserId: user.clerkId, peerName: user.fullName, peerImage: user.imageUrl });
      try {
        const localStream = await getMedia();
        if (get().status !== "calling") {
          localStream.getTracks().forEach((t) => t.stop()); //* cancelled meanwhile
          return;
        }
        set({ localStream });
        pc = createPeer(user.clerkId, localStream);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        getSocket().emit("call:offer", { to: user.clerkId, offer });
        startRingTimer(() => {
          if (get().status === "calling") {
            toast(`${user.fullName} didn't answer`);
            get().endCall();
          }
        });
      } catch (error) {
        console.error(error);
        toast.error(mediaErrorMessage(error));
        cleanup();
      }
    },

    acceptCall: async () => {
      const { status, peerUserId } = get();
      if (status !== "ringing" || !peerUserId || !pendingOffer) return;
      if (ringTimer) clearTimeout(ringTimer);
      set({ status: "connecting" });
      try {
        const localStream = await getMedia();
        set({ localStream });
        pc = createPeer(peerUserId, localStream);
        await pc.setRemoteDescription(pendingOffer);
        await flushCandidates();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        getSocket().emit("call:answer", { to: peerUserId, answer });
        pendingOffer = null;
      } catch (error) {
        console.error(error);
        toast.error(mediaErrorMessage(error));
        get().rejectCall();
      }
    },

    rejectCall: () => {
      const { peerUserId } = get();
      if (peerUserId) getSocket().emit("call:reject", { to: peerUserId });
      cleanup();
    },

    endCall: () => {
      const { peerUserId, status } = get();
      if (status === "ringing") return get().rejectCall();
      if (peerUserId) getSocket().emit("call:end", { to: peerUserId });
      cleanup();
    },

    toggleMute: () => {
      const isMuted = !get().isMuted;
      get().localStream?.getAudioTracks().forEach((t) => (t.enabled = !isMuted));
      set({ isMuted });
    },

    toggleCamera: () => {
      const isCameraOff = !get().isCameraOff;
      get().localStream?.getVideoTracks().forEach((t) => (t.enabled = !isCameraOff));
      set({ isCameraOff });
    },

    bindSocket: (socket) => {
      socket.on("call:incoming", onIncoming);
      socket.on("call:answered", onAnswered);
      socket.on("call:ice-candidate", onIceCandidate);
      socket.on("call:rejected", onRejected);
      socket.on("call:ended", onEnded);
      socket.on("call:unavailable", onUnavailable);
      return () => {
        socket.off("call:incoming", onIncoming);
        socket.off("call:answered", onAnswered);
        socket.off("call:ice-candidate", onIceCandidate);
        socket.off("call:rejected", onRejected);
        socket.off("call:ended", onEnded);
        socket.off("call:unavailable", onUnavailable);
      };
    },
  };
});

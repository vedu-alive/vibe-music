import { create } from "zustand";
import toast from "react-hot-toast";
import type { Socket } from "socket.io-client";
import { useChatStore } from "./useChatStore";
import { useAudioPlayerStore } from "./useAudioPlayerStore";
import { createCallAudioMix, startTone, stopTone, type CallAudioMix } from "@/lib/callAudio";
import type { User } from "@/types";

export type CallStatus = "idle" | "calling" | "ringing" | "connecting" | "in-call";

const RING_TIMEOUT_MS = 30_000;
//* time allowed between the callee accepting and the media actually connecting
//* (covers the camera/mic permission prompt and ICE negotiation)
const CONNECT_TIMEOUT_MS = 45_000;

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
  /** false for voice calls */
  isVideo: boolean;
  startCall: (user: User, video: boolean) => Promise<void>;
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
//* mic + currently playing song, mixed into the single audio track we send
let audioMix: CallAudioMix | null = null;
//* ICE candidates can reach us before "call:incoming" (the server looks up the
//* caller's profile before forwarding the offer), so hold them until it arrives
let earlyCandidates = new Map<string, RTCIceCandidateInit[]>();
const MAX_EARLY_CANDIDATES = 50;

//* Opus defaults to a ~32 kbps mono voice profile. The call carries music too,
//* so ask for stereo at a moderate 64 kbps, with in-band FEC to ride out packet
//* loss. Each side writes these into its own description, which tells the peer
//* what it is happy to receive.
const OPUS_PARAMS: Record<string, string> = {
  stereo: "1",
  "sprop-stereo": "1",
  maxaveragebitrate: "64000",
  useinbandfec: "1",
};

const tuneOpus = (sdp = "") => {
  const match = sdp.match(/a=rtpmap:(\d+) opus\/48000\/2/i);
  if (!match) return sdp;
  const pt = match[1];
  const fmtpRe = new RegExp(`^a=fmtp:${pt} (.*)$`, "m");
  const fmtp = sdp.match(fmtpRe);
  const params = new Map<string, string>();
  fmtp?.[1].split(";").forEach((kv) => {
    const [k, v = ""] = kv.trim().split("=");
    if (k) params.set(k, v);
  });
  Object.entries(OPUS_PARAMS).forEach(([k, v]) => params.set(k, v));
  const line = `a=fmtp:${pt} ${Array.from(params, ([k, v]) => `${k}=${v}`).join(";")}`;
  if (fmtp) return sdp.replace(fmtpRe, line);
  return sdp.replace(match[0], `${match[0]}\r\n${line}`);
};

const tuned = (desc: RTCSessionDescriptionInit): RTCSessionDescriptionInit => ({
  type: desc.type,
  sdp: tuneOpus(desc.sdp),
});

const getSocket = () => useChatStore.getState().socket;

//* a call interrupts the music; the user can press play again during the call
//* and the song is then streamed to the other person
const pauseMusic = () => useAudioPlayerStore.getState().pause();

const getMedia = (video: boolean) => navigator.mediaDevices.getUserMedia({ video, audio: true });

//* a voice call's offer has no video section, so the call type needs no extra signalling
const offersVideo = (offer: RTCSessionDescriptionInit) => /^m=video /m.test(offer.sdp ?? "");

const mediaErrorMessage = (error: unknown, video: boolean) =>
  error instanceof DOMException && error.name === "NotAllowedError"
    ? `${video ? "Camera / microphone" : "Microphone"} permission was denied`
    : `Could not access ${video ? "camera or microphone" : "microphone"}`;

const initialState = {
  status: "idle" as CallStatus,
  peerUserId: null,
  peerName: null,
  peerImage: null,
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isCameraOff: false,
  isVideo: true,
};

export const useCallStore = create<CallStore>((set, get) => {
  const cleanup = () => {
    if (ringTimer) clearTimeout(ringTimer);
    ringTimer = null;
    stopTone();
    audioMix?.dispose();
    audioMix = null;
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
    earlyCandidates = new Map();
    set({ ...initialState });
  };

  const startRingTimer = (onTimeout: () => void, ms = RING_TIMEOUT_MS) => {
    if (ringTimer) clearTimeout(ringTimer);
    ringTimer = setTimeout(onTimeout, ms);
  };

  const createPeer = (peerUserId: string, localStream: MediaStream) => {
    const peer = new RTCPeerConnection({ iceServers: buildIceServers() });
    localStream.getVideoTracks().forEach((track) => peer.addTrack(track, localStream));
    audioMix?.dispose();
    audioMix = createCallAudioMix(localStream);
    if (audioMix) peer.addTrack(audioMix.track, localStream);
    else localStream.getAudioTracks().forEach((track) => peer.addTrack(track, localStream));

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
        stopTone();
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
    pendingCandidates = earlyCandidates.get(call.from) ?? [];
    earlyCandidates = new Map();
    set({
      status: "ringing",
      peerUserId: call.from,
      peerName: call.fromName,
      peerImage: call.fromImage,
      isVideo: offersVideo(call.offer),
    });
    pauseMusic();
    startTone("incoming");
    startRingTimer(() => get().status === "ringing" && get().rejectCall());
  };

  const onAccepting = ({ from }: { from: string }) => {
    if (from !== get().peerUserId || get().status !== "calling") return;
    //* the callee picked up: stop the "no answer" timer and wait for the answer
    stopTone();
    set({ status: "connecting" });
    startRingTimer(() => {
      if (get().status === "connecting") {
        toast.error("Call could not be connected");
        get().endCall();
      }
    }, CONNECT_TIMEOUT_MS);
  };

  const onAnswered = async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
    const { status, peerUserId } = get();
    if (!pc || from !== peerUserId || (status !== "calling" && status !== "connecting")) return;
    if (pc.remoteDescription) return; //* answer already applied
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
    if (from !== get().peerUserId) {
      if (get().status === "idle") {
        const list = earlyCandidates.get(from) ?? [];
        if (list.length < MAX_EARLY_CANDIDATES) list.push(candidate);
        earlyCandidates.set(from, list);
      }
      return;
    }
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

    startCall: async (user, video) => {
      if (get().status !== "idle") return;
      set({
        status: "calling",
        peerUserId: user.clerkId,
        peerName: user.fullName,
        peerImage: user.imageUrl,
        isVideo: video,
      });
      pauseMusic();
      startTone("outgoing");
      try {
        const localStream = await getMedia(video);
        if (get().status !== "calling") {
          localStream.getTracks().forEach((t) => t.stop()); //* cancelled meanwhile
          return;
        }
        set({ localStream });
        pc = createPeer(user.clerkId, localStream);
        const offer = tuned(await pc.createOffer());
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
        toast.error(mediaErrorMessage(error, video));
        cleanup();
      }
    },

    acceptCall: async () => {
      const { status, peerUserId, isVideo } = get();
      if (status !== "ringing" || !peerUserId || !pendingOffer) return;
      const offer = pendingOffer;
      stopTone();
      set({ status: "connecting" });
      //* tell the caller right away so their ring timer doesn't hang up while we
      //* wait for camera/mic permission
      getSocket().emit("call:accepting", { to: peerUserId });
      startRingTimer(() => {
        if (get().status === "connecting") {
          toast.error("Call could not be connected");
          get().endCall();
        }
      }, CONNECT_TIMEOUT_MS);
      //* the call may be cancelled while we await; bail out instead of answering
      const stillAccepting = () => get().status === "connecting" && get().peerUserId === peerUserId;
      try {
        const localStream = await getMedia(isVideo);
        if (!stillAccepting()) {
          localStream.getTracks().forEach((t) => t.stop());
          return;
        }
        set({ localStream });
        const peer = createPeer(peerUserId, localStream);
        pc = peer;
        await peer.setRemoteDescription(offer);
        await flushCandidates();
        const answer = tuned(await peer.createAnswer());
        await peer.setLocalDescription(answer);
        if (pc !== peer || !stillAccepting()) return;
        getSocket().emit("call:answer", { to: peerUserId, answer });
        pendingOffer = null;
      } catch (error) {
        if (!stillAccepting()) return;
        console.error(error);
        toast.error(mediaErrorMessage(error, isVideo));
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
      //* callee hasn't answered yet (still ringing, or accepting) -> decline
      if (status === "ringing" || (status === "connecting" && pendingOffer)) return get().rejectCall();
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
      socket.on("call:accepting", onAccepting);
      socket.on("call:answered", onAnswered);
      socket.on("call:ice-candidate", onIceCandidate);
      socket.on("call:rejected", onRejected);
      socket.on("call:ended", onEnded);
      socket.on("call:unavailable", onUnavailable);
      return () => {
        socket.off("call:incoming", onIncoming);
        socket.off("call:accepting", onAccepting);
        socket.off("call:answered", onAnswered);
        socket.off("call:ice-candidate", onIceCandidate);
        socket.off("call:rejected", onRejected);
        socket.off("call:ended", onEnded);
        socket.off("call:unavailable", onUnavailable);
      };
    },
  };
});

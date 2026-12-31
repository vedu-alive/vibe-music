import { audioElementRef } from "./audioElement";

//* one AudioContext for ringtones and for mixing the music into a call
let ctx: AudioContext | null = null;
let musicSource: MediaElementAudioSourceNode | null = null;

const getContext = () => {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

//* ---------- ringtones ----------
type ToneKind = "incoming" | "outgoing";

let toneTimer: ReturnType<typeof setInterval> | null = null;
let toneGain: GainNode | null = null;
let currentTone: ToneKind | null = null;

const beep = (ac: AudioContext, out: AudioNode, freqs: number[], start: number, duration: number, volume: number) => {
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.setValueAtTime(volume, start + duration - 0.05);
  gain.gain.linearRampToValueAtTime(0, start + duration);
  gain.connect(out);
  for (const freq of freqs) {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(gain);
    osc.start(start);
    osc.stop(start + duration);
  }
};

const playToneCycle = (ac: AudioContext, out: AudioNode, kind: ToneKind) => {
  const t = ac.currentTime + 0.05;
  if (kind === "incoming") {
    //* a bright rising chime, twice
    [0, 0.9].forEach((offset) => {
      beep(ac, out, [659.25], t + offset, 0.18, 0.35);
      beep(ac, out, [783.99], t + offset + 0.2, 0.18, 0.35);
      beep(ac, out, [1046.5], t + offset + 0.4, 0.3, 0.35);
    });
  } else {
    //* classic ringback: dual tone, 1s on
    beep(ac, out, [440, 480], t, 1, 0.12);
  }
};

const TONE_PERIOD_MS: Record<ToneKind, number> = { incoming: 2500, outgoing: 3000 };

export const startTone = (kind: ToneKind) => {
  if (currentTone === kind) return;
  stopTone();
  const ac = getContext();
  currentTone = kind;
  toneGain = ac.createGain();
  toneGain.connect(ac.destination);
  const out = toneGain;
  playToneCycle(ac, out, kind);
  toneTimer = setInterval(() => playToneCycle(ac, out, kind), TONE_PERIOD_MS[kind]);
};

export const stopTone = () => {
  if (toneTimer) clearInterval(toneTimer);
  toneTimer = null;
  //* disconnecting the gain silences any beeps already scheduled
  toneGain?.disconnect();
  toneGain = null;
  currentTone = null;
};

//* short two-note chime for a new message
export const playMessageChime = () => {
  //* browsers block sound until the user has interacted with the page
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  const ac = getContext();
  const t = ac.currentTime + 0.05;
  beep(ac, ac.destination, [880], t, 0.12, 0.2);
  beep(ac, ac.destination, [1174.66], t + 0.13, 0.2, 0.2);
};

//* ---------- mic + music mix sent to the peer ----------
const getMusicSource = (ac: AudioContext) => {
  const audio = audioElementRef.current;
  if (!audio) return null;
  if (!musicSource) {
    //* once captured, the element only plays through the context, so keep it
    //* routed to the speakers for good
    musicSource = ac.createMediaElementSource(audio);
    musicSource.connect(ac.destination);
  }
  return musicSource;
};

export interface CallAudioMix {
  track: MediaStreamTrack;
  dispose: () => void;
}

//* returns one audio track carrying the mic plus whatever the player is playing.
//* Muting still works by disabling the mic track in the original stream.
export const createCallAudioMix = (micStream: MediaStream): CallAudioMix | null => {
  try {
    const ac = getContext();
    const dest = ac.createMediaStreamDestination();
    const mic = micStream.getAudioTracks().length ? ac.createMediaStreamSource(micStream) : null;
    mic?.connect(dest);
    const music = getMusicSource(ac);
    music?.connect(dest);
    const [track] = dest.stream.getAudioTracks();
    return {
      track,
      dispose: () => {
        track.stop();
        mic?.disconnect();
        try {
          music?.disconnect(dest);
        } catch {
          /* already disconnected */
        }
      },
    };
  } catch (error) {
    console.warn("Could not mix music into the call, sending mic only", error);
    return null;
  }
};

import type { SupportedLanguage } from '../types/studySphere';

export const STUDIO_SPEECH_LANG_MAP: Record<SupportedLanguage, string> = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Telugu: 'te-IN',
  Tamil: 'ta-IN',
  Kannada: 'kn-IN',
  Marathi: 'mr-IN',
  Bengali: 'bn-IN',
  Gujarati: 'gu-IN',
  Malayalam: 'ml-IN',
  Punjabi: 'pa-IN',
  Odia: 'or-IN',
};

export type StudioVoiceId = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface StudioVoiceOption {
  id: StudioVoiceId;
  label: string;
  role: string;
  pitchHint: number;
  preferredGender: 'female' | 'male';
}

export const STUDIO_AI_VOICES: StudioVoiceOption[] = [
  { id: 'Kore', label: 'Kore · Warm Teacher', role: 'Calm female educator', pitchHint: 1.0, preferredGender: 'female' },
  { id: 'Puck', label: 'Puck · Viggi Guide', role: 'Playful friendly buddy', pitchHint: 1.12, preferredGender: 'male' },
  { id: 'Charon', label: 'Charon · Deep Mentor', role: 'Steady deep voice', pitchHint: 0.88, preferredGender: 'male' },
  { id: 'Fenrir', label: 'Fenrir · Exam Coach', role: 'Confident energetic guide', pitchHint: 0.94, preferredGender: 'male' },
  { id: 'Zephyr', label: 'Zephyr · Storyteller', role: 'Gentle expressive voice', pitchHint: 1.06, preferredGender: 'female' },
];

export function getStudioVoiceOption(voiceName?: string): StudioVoiceOption {
  return STUDIO_AI_VOICES.find((v) => v.id === voiceName) || STUDIO_AI_VOICES[0];
}

interface CachedTtsEntry {
  blobUrl: string;
  arrayBuffer: ArrayBuffer;
  mimeType: string;
}

const ttsMemoryCache = new Map<string, CachedTtsEntry>();
const inFlightTts = new Map<string, Promise<CachedTtsEntry | null>>();

function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  const binary = window.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function fetchStudioTtsEntry(
  text: string,
  language: SupportedLanguage | string,
  timeoutMs = 12_000,
  voiceName: StudioVoiceId = 'Kore'
): Promise<CachedTtsEntry | null> {
  const trimmed = text.trim().slice(0, 1150);
  if (!trimmed || typeof window === 'undefined') return null;

  const key = `${language}|${voiceName}|${trimmed}`;
  const cached = ttsMemoryCache.get(key);
  if (cached) return cached;

  const existingFlight = inFlightTts.get(key);
  if (existingFlight) return existingFlight;

  const promise = (async (): Promise<CachedTtsEntry | null> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, language, voiceName }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) return null;

      const bytes = base64ToUint8Array(data.audioBase64);
      const mimeType = data.mimeType || 'audio/wav';
      const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const entry: CachedTtsEntry = { blobUrl, arrayBuffer, mimeType };

      if (ttsMemoryCache.size > 40) {
        const firstKey = ttsMemoryCache.keys().next().value;
        if (firstKey) {
          const old = ttsMemoryCache.get(firstKey);
          if (old) URL.revokeObjectURL(old.blobUrl);
          ttsMemoryCache.delete(firstKey);
        }
      }
      ttsMemoryCache.set(key, entry);
      return entry;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
      inFlightTts.delete(key);
    }
  })();

  inFlightTts.set(key, promise);
  return promise;
}

export function prefetchStudioTts(
  text: string | undefined,
  language: SupportedLanguage | string,
  voiceName: StudioVoiceId = 'Kore'
): void {
  if (!text) return;
  void fetchStudioTtsEntry(text, language, 12_000, voiceName);
}

export function selectNaturalBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLangCode: string,
  voiceName?: StudioVoiceId
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const exact = targetLangCode.toLowerCase();
  const prefix = exact.slice(0, 2);
  const voicePref = getStudioVoiceOption(voiceName);

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    let score = 0;
    const vl = v.lang.toLowerCase();
    const vn = v.name.toLowerCase();
    if (vl === exact) score += 50;
    else if (vl.startsWith(prefix)) score += 30;
    else return -1;

    if (vn.includes('natural') || vn.includes('neural') || vn.includes('online')) score += 25;
    if (vn.includes('google')) score += 20;
    if (vn.includes('microsoft') || vn.includes('apple')) score += 12;

    const looksFemale =
      vn.includes('neerja') ||
      vn.includes('heera') ||
      vn.includes('samantha') ||
      vn.includes('aria') ||
      vn.includes('kalpana') ||
      vn.includes('shruti') ||
      vn.includes('swara') ||
      vn.includes('female') ||
      vn.includes('zira');
    const looksMale =
      vn.includes('rishi') ||
      vn.includes('prabhat') ||
      vn.includes('madhur') ||
      vn.includes('mohan') ||
      vn.includes('daniel') ||
      vn.includes('alex') ||
      vn.includes('male') ||
      vn.includes('david');

    if (voicePref.preferredGender === 'female' && looksFemale) score += 14;
    if (voicePref.preferredGender === 'male' && looksMale) score += 14;
    return score;
  };

  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

export function applyPitchPreservation(audio: HTMLAudioElement): void {
  const anyAudio = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  if ('preservesPitch' in anyAudio) anyAudio.preservesPitch = true;
  if ('mozPreservesPitch' in anyAudio) anyAudio.mozPreservesPitch = true;
  if ('webkitPreservesPitch' in anyAudio) anyAudio.webkitPreservesPitch = true;
}

let sharedStudioCtx: AudioContext | null = null;

function getSharedStudioAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedStudioCtx || sharedStudioCtx.state === 'closed') {
    sharedStudioCtx = new Ctor();
  }
  if (sharedStudioCtx.state === 'suspended') {
    void sharedStudioCtx.resume().catch(() => undefined);
  }
  return sharedStudioCtx;
}

export function connectStudioVocalEnhancer(audio: HTMLAudioElement): () => void {
  try {
    const ctx = getSharedStudioAudioContext();
    if (!ctx) return () => undefined;
    const source = ctx.createMediaElementSource(audio);

    // Gentle high-pass removes low rumble
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 85;

    // Gentle vocal presence clarity boost around 2.8kHz
    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2800;
    presence.Q.value = 1.1;
    presence.gain.value = 2.5;

    // Warm dynamics compressor for even volume & zero distortion
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 16;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.16;

    source.connect(highpass);
    highpass.connect(presence);
    presence.connect(compressor);
    compressor.connect(ctx.destination);

    return () => {
      try {
        source.disconnect();
        highpass.disconnect();
        presence.disconnect();
        compressor.disconnect();
      } catch {
        // Ignore cleanup issues
      }
    };
  } catch {
    return () => undefined;
  }
}

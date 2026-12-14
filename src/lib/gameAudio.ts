const MUTE_STORAGE_KEY = 'ss_game_sound_muted';

let sharedCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (isSoundMuted()) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage error
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Ignore audio context edge errors
  }
}

export function playClickSound(): void {
  playTone(520, 0.055, 'triangle', 0.04);
}

export function playCorrectSound(combo = 1): void {
  const pitchBoost = Math.min(combo - 1, 6) * 38;
  playTone(523.25 + pitchBoost, 0.11, 'triangle', 0.08, 0);
  playTone(659.25 + pitchBoost, 0.14, 'triangle', 0.08, 0.07);
}

export function playWrongSound(): void {
  playTone(210, 0.12, 'sawtooth', 0.045, 0);
  playTone(165, 0.18, 'sawtooth', 0.04, 0.09);
}

export function playPowerupSound(): void {
  playTone(440, 0.08, 'sine', 0.07, 0);
  playTone(587.33, 0.08, 'sine', 0.07, 0.06);
  playTone(880, 0.15, 'sine', 0.07, 0.12);
}

export function playVictorySound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.34 : 0.12, 'triangle', 0.09, idx * 0.085);
  });
}

export function playCrowdCheerSound(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    // Harmonic stadium horn chord + celebratory shimmer
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      playTone(freq, 0.28, 'triangle', 0.045, i * 0.045);
    });
    const sampleRate = ctx.sampleRate;
    const duration = 0.55;
    const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.Q.setValueAtTime(1.1, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context edge errors
  }
}

export function playCinemaFanfareSound(): void {
  const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.42 : 0.11, 'sine', 0.075, idx * 0.075);
  });
}

export type FocusSoundscapeKind = 'off' | 'rain' | 'brown' | 'cosmic';

let activeSoundscapeStopper: (() => void) | null = null;

export function stopFocusSoundscape(): void {
  if (activeSoundscapeStopper) {
    try {
      activeSoundscapeStopper();
    } catch {
      // Ignore stop cleanup issues
    }
    activeSoundscapeStopper = null;
  }
}

export function startFocusSoundscape(kind: FocusSoundscapeKind): boolean {
  stopFocusSoundscape();
  if (kind === 'off' || typeof window === 'undefined') return false;

  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return false;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  const ctx = sharedCtx;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  try {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(kind === 'cosmic' ? 0.045 : 0.06, ctx.currentTime + 0.6);
    master.connect(ctx.destination);

    if (kind === 'cosmic') {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(110, ctx.currentTime);
      oscB.frequency.setValueAtTime(164.81, ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, ctx.currentTime);
      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(master);
      oscA.start();
      oscB.start();

      activeSoundscapeStopper = () => {
        try {
          oscA.stop();
          oscB.stop();
          oscA.disconnect();
          oscB.disconnect();
          filter.disconnect();
          master.disconnect();
        } catch {
          // Ignore cleanup
        }
      };
      return true;
    }

    const bufferSeconds = 3;
    const len = ctx.sampleRate * bufferSeconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const channel = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        channel[i] = lastOut * 2.2;
      } else {
        // Gentle filtered rainfall texture
        lastOut = (lastOut + 0.09 * white) / 1.09;
        channel[i] = lastOut * 1.15;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'brown' ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(kind === 'brown' ? 280 : 950, ctx.currentTime);
    if (kind === 'rain') {
      filter.Q.setValueAtTime(0.55, ctx.currentTime);
    }

    src.connect(filter);
    filter.connect(master);
    src.start();

    activeSoundscapeStopper = () => {
      try {
        src.stop();
        src.disconnect();
        filter.disconnect();
        master.disconnect();
      } catch {
        // Ignore cleanup
      }
    };
    return true;
  } catch {
    return false;
  }
}

export function playFocusBellSound(): void {
  const ctx = sharedCtx || getAudioCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    [528, 792, 1056].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      g.gain.setValueAtTime(0.001, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.08 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.95);
    });
  } catch {
    // Ignore
  }
}

export function playWheelTickSound(speedFactor = 1): void {
  const pitch = 680 + Math.min(350, Math.max(0, speedFactor * 160));
  playTone(pitch, 0.032, 'triangle', 0.045, 0);
}

export function playVaultDialSound(): void {
  playTone(290, 0.04, 'square', 0.035, 0);
  playTone(460, 0.05, 'triangle', 0.04, 0.03);
}

export function playVaultUnlockSound(): void {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.36 : 0.1, 'triangle', 0.075, idx * 0.065);
  });
}

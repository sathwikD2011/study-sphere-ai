// src/lib/gameAudio.ts
var MUTE_STORAGE_KEY = "ss_game_sound_muted";
var sharedCtx = null;
function getAudioCtx() {
	if (typeof window === "undefined") return null;
	if (isSoundMuted()) return null;
	const Ctor = window.AudioContext || window.webkitAudioContext;
	if (!Ctor) return null;
	if (!sharedCtx) sharedCtx = new Ctor();
	if (sharedCtx.state === "suspended") sharedCtx.resume().catch(() => {});
	return sharedCtx;
}
function isSoundMuted() {
	try {
		return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
	} catch {
		return false;
	}
}
function setSoundMuted(muted) {
	try {
		localStorage.setItem(MUTE_STORAGE_KEY, muted ? "true" : "false");
	} catch {}
}
function playTone(freq, durationSec, type = "sine", gainPeak = .08, delaySec = 0) {
	const ctx = getAudioCtx();
	if (!ctx) return;
	try {
		const start = ctx.currentTime + delaySec;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = type;
		osc.frequency.setValueAtTime(freq, start);
		gain.gain.setValueAtTime(1e-4, start);
		gain.gain.exponentialRampToValueAtTime(gainPeak, start + .015);
		gain.gain.exponentialRampToValueAtTime(1e-4, start + durationSec);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(start);
		osc.stop(start + durationSec + .02);
	} catch {}
}
function playClickSound() {
	playTone(520, .055, "triangle", .04);
}
function playCorrectSound(combo = 1) {
	const pitchBoost = Math.min(combo - 1, 6) * 38;
	playTone(523.25 + pitchBoost, .11, "triangle", .08, 0);
	playTone(659.25 + pitchBoost, .14, "triangle", .08, .07);
}
function playWrongSound() {
	playTone(210, .12, "sawtooth", .045, 0);
	playTone(165, .18, "sawtooth", .04, .09);
}
function playPowerupSound() {
	playTone(440, .08, "sine", .07, 0);
	playTone(587.33, .08, "sine", .07, .06);
	playTone(880, .15, "sine", .07, .12);
}
function playVictorySound() {
	const notes = [
		523.25,
		659.25,
		783.99,
		1046.5
	];
	notes.forEach((n, idx) => {
		playTone(n, idx === notes.length - 1 ? .34 : .12, "triangle", .09, idx * .085);
	});
}
function playCrowdCheerSound() {
	const ctx = getAudioCtx();
	if (!ctx) return;
	try {
		[
			440,
			554.37,
			659.25,
			880
		].forEach((freq, i) => {
			playTone(freq, .28, "triangle", .045, i * .045);
		});
		const sampleRate = ctx.sampleRate;
		const duration = .55;
		const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) {
			const env = Math.sin(i / data.length * Math.PI);
			data[i] = (Math.random() * 2 - 1) * env * .14;
		}
		const noise = ctx.createBufferSource();
		noise.buffer = buffer;
		const filter = ctx.createBiquadFilter();
		filter.type = "bandpass";
		filter.frequency.setValueAtTime(1100, ctx.currentTime);
		filter.Q.setValueAtTime(1.1, ctx.currentTime);
		const gain = ctx.createGain();
		gain.gain.setValueAtTime(.08, ctx.currentTime);
		noise.connect(filter);
		filter.connect(gain);
		gain.connect(ctx.destination);
		noise.start();
		noise.stop(ctx.currentTime + duration);
	} catch {}
}
function playCinemaFanfareSound() {
	const notes = [
		392,
		493.88,
		587.33,
		783.99,
		987.77
	];
	notes.forEach((n, idx) => {
		playTone(n, idx === notes.length - 1 ? .42 : .11, "sine", .075, idx * .075);
	});
}
var activeSoundscapeStopper = null;
function stopFocusSoundscape() {
	if (activeSoundscapeStopper) {
		try {
			activeSoundscapeStopper();
		} catch {}
		activeSoundscapeStopper = null;
	}
}
function startFocusSoundscape(kind) {
	stopFocusSoundscape();
	if (kind === "off" || typeof window === "undefined") return false;
	const Ctor = window.AudioContext || window.webkitAudioContext;
	if (!Ctor) return false;
	if (!sharedCtx) sharedCtx = new Ctor();
	const ctx = sharedCtx;
	if (ctx.state === "suspended") ctx.resume().catch(() => {});
	try {
		const master = ctx.createGain();
		master.gain.setValueAtTime(.001, ctx.currentTime);
		master.gain.linearRampToValueAtTime(kind === "cosmic" ? .045 : .06, ctx.currentTime + .6);
		master.connect(ctx.destination);
		if (kind === "cosmic") {
			const oscA = ctx.createOscillator();
			const oscB = ctx.createOscillator();
			const filter = ctx.createBiquadFilter();
			oscA.type = "sine";
			oscB.type = "triangle";
			oscA.frequency.setValueAtTime(110, ctx.currentTime);
			oscB.frequency.setValueAtTime(164.81, ctx.currentTime);
			filter.type = "lowpass";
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
				} catch {}
			};
			return true;
		}
		const len = ctx.sampleRate * 3;
		const buf = ctx.createBuffer(1, len, ctx.sampleRate);
		const channel = buf.getChannelData(0);
		let lastOut = 0;
		for (let i = 0; i < len; i++) {
			const white = Math.random() * 2 - 1;
			if (kind === "brown") {
				lastOut = (lastOut + .02 * white) / 1.02;
				channel[i] = lastOut * 2.2;
			} else {
				lastOut = (lastOut + .09 * white) / 1.09;
				channel[i] = lastOut * 1.15;
			}
		}
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.loop = true;
		const filter = ctx.createBiquadFilter();
		filter.type = kind === "brown" ? "lowpass" : "bandpass";
		filter.frequency.setValueAtTime(kind === "brown" ? 280 : 950, ctx.currentTime);
		if (kind === "rain") filter.Q.setValueAtTime(.55, ctx.currentTime);
		src.connect(filter);
		filter.connect(master);
		src.start();
		activeSoundscapeStopper = () => {
			try {
				src.stop();
				src.disconnect();
				filter.disconnect();
				master.disconnect();
			} catch {}
		};
		return true;
	} catch {
		return false;
	}
}
function playFocusBellSound() {
	const ctx = sharedCtx || getAudioCtx();
	if (!ctx) return;
	try {
		if (ctx.state === "suspended") ctx.resume().catch(() => {});
		const now = ctx.currentTime;
		[
			528,
			792,
			1056
		].forEach((freq, i) => {
			const osc = ctx.createOscillator();
			const g = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now + i * .08);
			g.gain.setValueAtTime(.001, now + i * .08);
			g.gain.exponentialRampToValueAtTime(.06, now + i * .08 + .03);
			g.gain.exponentialRampToValueAtTime(1e-4, now + i * .08 + .9);
			osc.connect(g);
			g.connect(ctx.destination);
			osc.start(now + i * .08);
			osc.stop(now + i * .08 + .95);
		});
	} catch {}
}
function playWheelTickSound(speedFactor = 1) {
	playTone(680 + Math.min(350, Math.max(0, speedFactor * 160)), .032, "triangle", .045, 0);
}
function playVaultDialSound() {
	playTone(290, .04, "square", .035, 0);
	playTone(460, .05, "triangle", .04, .03);
}
function playVaultUnlockSound() {
	const notes = [
		440,
		554.37,
		659.25,
		880,
		1108.73
	];
	notes.forEach((n, idx) => {
		playTone(n, idx === notes.length - 1 ? .36 : .1, "triangle", .075, idx * .065);
	});
}
export { playCrowdCheerSound as a, playVaultDialSound as c, playWheelTickSound as d, playWrongSound as f, stopFocusSoundscape as h, playCorrectSound as i, playVaultUnlockSound as l, startFocusSoundscape as m, playCinemaFanfareSound as n, playFocusBellSound as o, setSoundMuted as p, playClickSound as r, playPowerupSound as s, isSoundMuted as t, playVictorySound as u };

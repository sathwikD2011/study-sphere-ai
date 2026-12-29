import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { D as TriangleAlert, Dn as Eye, E as Trophy, H as SkipBack, Ht as LoaderCircle, Ln as Compass, Mn as Earth, Mr as require_react, Nn as Download, V as SkipForward, Xt as Layers, Z as Send, Zt as Languages, an as Heart, ct as Plus, et as Save, g as WandSparkles, gr as BookOpen, in as History, it as RefreshCw, k as Trash2, l as require_jsx_runtime, lt as Play, mt as Pause, nt as RotateCcw, ot as Printer, pt as PenLine, q as ShieldCheck, qn as CircleCheck, tn as ImagePlus, un as GitBranch, v as Volume2, wr as Award, xn as Film, yr as BookImage, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { F as STUDIO_SPEECH_LANG_MAP, R as fetchStudioTtsEntry, V as selectNaturalBrowserVoice, wt as LANGUAGE_OPTIONS } from "./index-5vbXhW2x.js";
import { a as deleteDoc, c as getDocs, d as orderBy, f as query, h as updateDoc, l as limit, m as setDoc, o as getDoc, v as collection, x as serverTimestamp, y as doc } from "./vendor-firebase-DHUIBZzk.js";
import { r as db } from "./firebase-C_T8Wmhd.js";
// src/lib/comicVideoExporter.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var COMIC_THEME_PALETTES = {
	lab_day: {
		skyTop: "#E0F2FE",
		skyBottom: "#BAE6FD",
		accent: "#0284C7",
		ground: "#CBD5E1",
		label: "Science Lab"
	},
	space_cosmos: {
		skyTop: "#0F172A",
		skyBottom: "#1E1B4B",
		accent: "#818CF8",
		ground: "#312E81",
		label: "Deep Space"
	},
	city_dusk: {
		skyTop: "#1E293B",
		skyBottom: "#7C2D12",
		accent: "#F59E0B",
		ground: "#0F172A",
		label: "City Dusk"
	},
	library_warm: {
		skyTop: "#FEF3C7",
		skyBottom: "#FDE68A",
		accent: "#B45309",
		ground: "#92400E",
		label: "Warm Library"
	},
	forest_bright: {
		skyTop: "#DCFCE7",
		skyBottom: "#86EFAC",
		accent: "#15803D",
		ground: "#14532D",
		label: "Bright Forest"
	},
	ancient_temple: {
		skyTop: "#FFEDD5",
		skyBottom: "#FDBA74",
		accent: "#9A3412",
		ground: "#78350F",
		label: "Ancient Era"
	},
	ocean_deep: {
		skyTop: "#0C4A6E",
		skyBottom: "#082F49",
		accent: "#38BDF8",
		ground: "#0F172A",
		label: "Ocean Deep"
	},
	stage_spotlight: {
		skyTop: "#311042",
		skyBottom: "#111827",
		accent: "#E879F9",
		ground: "#1F2937",
		label: "Spotlight Stage"
	},
	notebook_grid: {
		skyTop: "#FFFBEB",
		skyBottom: "#F8FAFC",
		accent: "#2563EB",
		ground: "#E2E8F0",
		label: "Notebook Grid"
	}
};
function playComicSfx(kind, externalCtx, destination) {
	if (kind === "none" || typeof window === "undefined") return;
	try {
		const Ctor = window.AudioContext || window.webkitAudioContext;
		if (!Ctor && !externalCtx) return;
		const ctx = externalCtx || new Ctor();
		const target = destination || ctx.destination;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.connect(gain);
		gain.connect(target);
		if (kind === "pop") {
			osc.type = "triangle";
			osc.frequency.setValueAtTime(280, now);
			osc.frequency.exponentialRampToValueAtTime(620, now + .08);
			gain.gain.setValueAtTime(.14, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + .14);
			osc.start(now);
			osc.stop(now + .15);
		} else if (kind === "whoosh") {
			osc.type = "sine";
			osc.frequency.setValueAtTime(520, now);
			osc.frequency.exponentialRampToValueAtTime(140, now + .25);
			gain.gain.setValueAtTime(.11, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + .27);
			osc.start(now);
			osc.stop(now + .28);
		} else if (kind === "chime" || kind === "sparkle") (kind === "sparkle" ? [
			659,
			880,
			1175
		] : [523, 659]).forEach((f, idx) => {
			const o = ctx.createOscillator();
			const g = ctx.createGain();
			o.type = "sine";
			o.frequency.setValueAtTime(f, now + idx * .06);
			g.gain.setValueAtTime(.001, now + idx * .06);
			g.gain.exponentialRampToValueAtTime(.08, now + idx * .06 + .02);
			g.gain.exponentialRampToValueAtTime(1e-4, now + idx * .06 + .35);
			o.connect(g);
			g.connect(target);
			o.start(now + idx * .06);
			o.stop(now + idx * .06 + .36);
		});
		else if (kind === "zap") {
			osc.type = "sawtooth";
			osc.frequency.setValueAtTime(740, now);
			osc.frequency.exponentialRampToValueAtTime(120, now + .16);
			gain.gain.setValueAtTime(.09, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + .18);
			osc.start(now);
			osc.stop(now + .19);
		} else if (kind === "thunder") {
			osc.type = "sawtooth";
			osc.frequency.setValueAtTime(95, now);
			osc.frequency.exponentialRampToValueAtTime(42, now + .45);
			gain.gain.setValueAtTime(.14, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + .48);
			osc.start(now);
			osc.stop(now + .5);
		}
		if (!externalCtx) window.setTimeout(() => {
			if (ctx.state !== "closed") ctx.close().catch(() => void 0);
		}, 800);
	} catch {}
}
function wrapLines(ctx, text, maxW) {
	const words = (text || "").split(/\s+/).filter(Boolean);
	const lines = [];
	let line = "";
	for (const w of words) {
		const candidate = line ? `${line} ${w}` : w;
		if (ctx.measureText(candidate).width <= maxW) line = candidate;
		else {
			if (line) lines.push(line);
			line = w;
		}
	}
	if (line) lines.push(line);
	return lines;
}
function hashColorFromName(name) {
	const palette = [
		"#2563EB",
		"#D97706",
		"#059669",
		"#7C3AED",
		"#DC2626",
		"#0891B2"
	];
	let h = 0;
	for (let i = 0; i < name.length; i++) h = h * 31 + name.charCodeAt(i) | 0;
	return palette[Math.abs(h) % palette.length];
}
function drawCharacterOnCanvas(ctx, name, cx, baseY, scale, trait) {
	const skin = trait?.skinTone || "#D9A077";
	const hair = trait?.hairColor || "#1E293B";
	const outfit = trait?.outfitColor || hashColorFromName(name);
	const accent = trait?.accentColor || "#FACC15";
	ctx.save();
	ctx.translate(cx, baseY);
	ctx.scale(scale, scale);
	if (trait?.accessory === "cape") {
		ctx.fillStyle = accent;
		ctx.beginPath();
		ctx.moveTo(-48, -110);
		ctx.lineTo(48, -110);
		ctx.lineTo(74, 0);
		ctx.lineTo(-74, 0);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 3;
		ctx.stroke();
	}
	ctx.fillStyle = outfit;
	ctx.strokeStyle = "#0F172A";
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.roundRect(-42, -115, 84, 118, 24);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = accent;
	ctx.fillRect(-10, -108, 20, 74);
	ctx.fillStyle = skin;
	ctx.beginPath();
	ctx.arc(0, -155, 42, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = hair;
	ctx.beginPath();
	ctx.arc(0, -168, 43, Math.PI, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#0F172A";
	ctx.beginPath();
	ctx.arc(-14, -154, 4.5, 0, Math.PI * 2);
	ctx.arc(14, -154, 4.5, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(0, -142, 12, .15 * Math.PI, .85 * Math.PI);
	ctx.stroke();
	if (trait?.accessory === "glasses" || trait?.accessory === "lab_goggles") {
		ctx.strokeStyle = trait.accessory === "lab_goggles" ? accent : "#0F172A";
		ctx.lineWidth = 3.5;
		ctx.strokeRect(-27, -164, 22, 18);
		ctx.strokeRect(5, -164, 22, 18);
		ctx.beginPath();
		ctx.moveTo(-5, -155);
		ctx.lineTo(5, -155);
		ctx.stroke();
	}
	ctx.fillStyle = "rgba(15,23,42,0.85)";
	ctx.beginPath();
	ctx.roundRect(-56, -24, 112, 24, 6);
	ctx.fill();
	ctx.fillStyle = "#FFFFFF";
	ctx.font = "700 13px system-ui, sans-serif";
	ctx.textAlign = "center";
	ctx.fillText(name.slice(0, 14), 0, -7);
	ctx.restore();
}
function drawComicPanelFrame(ctx, panel, w, h, progress, characters = [], customImg) {
	const pal = COMIC_THEME_PALETTES[panel.backgroundTheme] || COMIC_THEME_PALETTES.lab_day;
	ctx.save();
	let scale = 1;
	let offsetX = 0;
	let offsetY = 0;
	if (panel.motion === "ken_burns") {
		scale = 1 + progress * .08;
		offsetX = -progress * 18;
	} else if (panel.motion === "pan_right") {
		scale = 1.08;
		offsetX = -24 + progress * 48;
	} else if (panel.motion === "pulse") scale = 1 + Math.sin(progress * Math.PI * 2) * .025;
	else if (panel.motion === "shake") {
		offsetX = Math.sin(progress * Math.PI * 16) * 5;
		offsetY = Math.cos(progress * Math.PI * 12) * 3;
	}
	ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
	ctx.scale(scale, scale);
	ctx.translate(-w / 2, -h / 2);
	if (customImg) ctx.drawImage(customImg, 0, 0, w, h);
	else {
		const grad = ctx.createLinearGradient(0, 0, 0, h);
		grad.addColorStop(0, pal.skyTop);
		grad.addColorStop(1, pal.skyBottom);
		ctx.fillStyle = grad;
		ctx.fillRect(-30, -30, w + 60, h + 60);
		ctx.fillStyle = "rgba(15, 23, 42, 0.07)";
		if (panel.backgroundTheme === "notebook_grid") {
			ctx.strokeStyle = "rgba(37, 99, 235, 0.14)";
			ctx.lineWidth = 1;
			for (let gx = 0; gx < w; gx += 40) {
				ctx.beginPath();
				ctx.moveTo(gx, 0);
				ctx.lineTo(gx, h);
				ctx.stroke();
			}
			for (let gy = 0; gy < h; gy += 40) {
				ctx.beginPath();
				ctx.moveTo(0, gy);
				ctx.lineTo(w, gy);
				ctx.stroke();
			}
		} else if (panel.backgroundTheme === "space_cosmos") {
			ctx.fillStyle = "rgba(255,255,255,0.75)";
			for (let i = 0; i < 42; i++) {
				const sx = i * 197 % w;
				const sy = i * 113 % (h * .72);
				ctx.beginPath();
				ctx.arc(sx, sy, i % 3 + 1.2, 0, Math.PI * 2);
				ctx.fill();
			}
		} else for (let dx = 20; dx < w; dx += 44) for (let dy = 20; dy < h * .65; dy += 44) {
			ctx.beginPath();
			ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = pal.ground;
		ctx.fillRect(-30, h * .72, w + 60, h * .35);
		const names = panel.characterNames?.length ? panel.characterNames.slice(0, 3) : ["Guide"];
		names.forEach((name, idx) => {
			const slotX = names.length === 1 ? w * .5 : w * (.28 + idx * (.44 / (names.length - 1)));
			const trait = characters.find((c) => c.name.toLowerCase() === name.toLowerCase());
			drawCharacterOnCanvas(ctx, name, slotX, h * .86, Math.min(w, h) / 560, trait);
		});
	}
	ctx.restore();
	ctx.strokeStyle = "#0F172A";
	ctx.lineWidth = 10;
	ctx.strokeRect(18, 18, w - 36, h - 36);
	if (panel.caption) {
		ctx.font = "600 22px system-ui, sans-serif";
		const capLines = wrapLines(ctx, panel.caption, w * .66).slice(0, 2);
		const boxH = capLines.length * 28 + 20;
		ctx.fillStyle = "#FEF3C7";
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.roundRect(38, 36, Math.min(w * .7, 780), boxH, 8);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#0F172A";
		ctx.textAlign = "left";
		capLines.forEach((ln, i) => ctx.fillText(ln, 54, 64 + i * 28));
	}
	if (panel.sfxText) {
		ctx.save();
		ctx.translate(w - 150, 88);
		ctx.rotate(-.14);
		const popScale = 1 + Math.sin(Math.min(1, progress * 3) * Math.PI) * .14;
		ctx.scale(popScale, popScale);
		ctx.font = "900 40px system-ui, sans-serif";
		ctx.textAlign = "center";
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 7;
		ctx.strokeText(panel.sfxText.toUpperCase(), 0, 0);
		ctx.fillStyle = "#FACC15";
		ctx.fillText(panel.sfxText.toUpperCase(), 0, 0);
		ctx.restore();
	}
	panel.bubbles.forEach((bub, bIdx) => {
		if (progress < bIdx * .22) return;
		const bx = Math.max(210, Math.min(w - 210, bub.xPct / 100 * w));
		const by = Math.max(155, Math.min(h - 170, bub.yPct / 100 * h + 30));
		ctx.font = "600 20px system-ui, sans-serif";
		const lines = wrapLines(ctx, `${bub.speaker}: ${bub.text}`, 330).slice(0, 4);
		const bw = 360;
		const bh = lines.length * 26 + 24;
		ctx.fillStyle = bub.kind === "shout" ? "#FEF08A" : bub.kind === "thought" ? "#E0F2FE" : "#FFFFFF";
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = bub.kind === "shout" ? 4 : 3;
		ctx.beginPath();
		ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, bub.kind === "thought" ? 28 : 16);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#0F172A";
		ctx.textAlign = "left";
		lines.forEach((ln, li) => ctx.fillText(ln, bx - bw / 2 + 16, by - bh / 2 + 30 + li * 26));
	});
	if (panel.narrationText) {
		ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
		ctx.fillRect(28, h - 78, w - 56, 48);
		ctx.fillStyle = "#F8FAFC";
		ctx.font = "500 20px system-ui, sans-serif";
		ctx.textAlign = "center";
		ctx.fillText(panel.narrationText.slice(0, 96), w / 2, h - 46);
	}
}
async function exportComicToWebM(book, options = {}) {
	if (typeof window === "undefined" || typeof MediaRecorder === "undefined") throw new Error("Browser video recording (MediaRecorder) is unavailable here. Try Chrome, Edge, or Firefox.");
	const allPanels = book.pages.flatMap((p) => p.panels);
	if (!allPanels.length) throw new Error("This comic book has no panels to animate.");
	const width = 1280;
	const height = 720;
	const fps = 24;
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx || typeof canvas.captureStream !== "function") throw new Error("Canvas stream capture is not supported in this browser.");
	const imgMap = {};
	if (options.customImages) for (const [k, url] of Object.entries(options.customImages)) try {
		const im = new Image();
		await new Promise((res, rej) => {
			im.onload = () => res();
			im.onerror = () => rej();
			im.src = url;
		});
		imgMap[k] = im;
	} catch {}
	let audioCtx = null;
	let audioDest = null;
	const decodedAudio = allPanels.map(() => null);
	try {
		const Ctor = window.AudioContext || window.webkitAudioContext;
		if (Ctor) {
			audioCtx = new Ctor();
			if (audioCtx.state === "suspended") await audioCtx.resume().catch(() => void 0);
			audioDest = audioCtx.createMediaStreamDestination();
			for (let i = 0; i < allPanels.length; i++) {
				const p = allPanels[i];
				const spoken = p.narrationText || p.bubbles.map((b) => `${b.speaker}: ${b.text}`).join(". ");
				options.onProgress?.(Math.round(i / allPanels.length * 20), `Preparing audio for panel ${i + 1}/${allPanels.length}...`);
				if (spoken) {
					const entry = await fetchStudioTtsEntry(spoken, options.language || book.language, 8e3, options.voiceName || "Kore");
					if (entry && audioCtx) try {
						decodedAudio[i] = await audioCtx.decodeAudioData(entry.arrayBuffer.slice(0));
					} catch {
						decodedAudio[i] = null;
					}
				}
			}
		}
	} catch {
		audioCtx = null;
		audioDest = null;
	}
	const videoStream = canvas.captureStream(fps);
	const combined = new MediaStream([...videoStream.getVideoTracks(), ...audioDest ? audioDest.stream.getAudioTracks() : []]);
	const mime = [
		"video/webm;codecs=vp9,opus",
		"video/webm;codecs=vp8,opus",
		"video/webm"
	].find((m) => MediaRecorder.isTypeSupported(m));
	const recorder = new MediaRecorder(combined, mime ? {
		mimeType: mime,
		videoBitsPerSecond: 26e5
	} : void 0);
	const chunks = [];
	recorder.ondataavailable = (ev) => {
		if (ev.data && ev.data.size > 0) chunks.push(ev.data);
	};
	const stopPromise = new Promise((resolve, reject) => {
		recorder.onstop = () => resolve(new Blob(chunks, { type: mime || "video/webm" }));
		recorder.onerror = () => reject(/* @__PURE__ */ new Error("Failed to encode comic animation video."));
	});
	recorder.start(250);
	const panelDurations = allPanels.map((p, i) => {
		const ab = decodedAudio[i];
		if (ab && ab.duration > 1.2) return Math.min(18, Math.max(3.5, ab.duration + .5));
		return Math.min(10, Math.max(3.2, p.durationSec || 4.5));
	});
	const totalFrames = Math.max(1, panelDurations.reduce((a, s) => a + Math.round(s * fps), 0));
	let doneFrames = 0;
	for (let i = 0; i < allPanels.length; i++) {
		const panel = allPanels[i];
		const frames = Math.max(24, Math.round(panelDurations[i] * fps));
		if (audioCtx && audioDest) {
			playComicSfx(panel.sfxSound, audioCtx, audioDest);
			const ab = decodedAudio[i];
			if (ab) try {
				const src = audioCtx.createBufferSource();
				src.buffer = ab;
				src.connect(audioDest);
				src.start(audioCtx.currentTime + .12);
			} catch {}
		}
		const cImg = panel.customImageKey ? imgMap[panel.customImageKey] : void 0;
		for (let f = 0; f < frames; f++) {
			drawComicPanelFrame(ctx, panel, width, height, f / frames, options.characters || [], cImg);
			doneFrames++;
			if (f % 8 === 0) options.onProgress?.(20 + Math.round(doneFrames / totalFrames * 80), `Rendering panel ${i + 1}/${allPanels.length}: ${panel.title}`);
			await new Promise((r) => window.setTimeout(r, Math.round(1e3 / fps)));
		}
	}
	recorder.stop();
	const blob = await stopPromise;
	if (audioCtx && audioCtx.state !== "closed") audioCtx.close().catch(() => void 0);
	return {
		blob,
		filename: `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "comic-animation"}.webm`,
		mimeType: mime || "video/webm"
	};
}
// src/lib/comicsStorageService.ts
var IDB_NAME = "studysphere_comics_v1";
var IDB_VERSION = 1;
var STORE_IMAGES = "panel_images";
var STORE_VERSIONS = "version_history";
var DRAFT_KEY_PREFIX = "ss_comic_autosave_";
var LOCAL_BOOKS_PREFIX = "ss_comic_books_";
var LOCAL_UNIVERSES_PREFIX = "ss_comic_universes_";
var LOCAL_COLLECTION_PREFIX = "ss_comic_collection_";
var LOCAL_PUBLISHED_KEY = "ss_comic_published_demo";
var LOCAL_CHALLENGES_KEY = "ss_comic_challenges_demo";
function openComicsDb() {
	if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
			req.onupgradeneeded = () => {
				const database = req.result;
				if (!database.objectStoreNames.contains(STORE_IMAGES)) database.createObjectStore(STORE_IMAGES);
				if (!database.objectStoreNames.contains(STORE_VERSIONS)) database.createObjectStore(STORE_VERSIONS);
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function savePanelImageLocal(imageKey, dataUrl) {
	const database = await openComicsDb();
	if (!database) return false;
	return new Promise((resolve) => {
		try {
			const tx = database.transaction(STORE_IMAGES, "readwrite");
			tx.objectStore(STORE_IMAGES).put(dataUrl, imageKey);
			tx.oncomplete = () => resolve(true);
			tx.onerror = () => resolve(false);
		} catch {
			resolve(false);
		}
	});
}
async function loadPanelImageLocal(imageKey) {
	const database = await openComicsDb();
	if (!database) return null;
	return new Promise((resolve) => {
		try {
			const req = database.transaction(STORE_IMAGES, "readonly").objectStore(STORE_IMAGES).get(imageKey);
			req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : null);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
function compressImageFileToDataUrl(file, maxWidth = 760, quality = .78) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, maxWidth / Math.max(1, img.width));
				const w = Math.max(1, Math.round(img.width * scale));
				const h = Math.max(1, Math.round(img.height * scale));
				const canvas = document.createElement("canvas");
				canvas.width = w;
				canvas.height = h;
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(/* @__PURE__ */ new Error("Canvas unavailable"));
				ctx.drawImage(img, 0, 0, w, h);
				resolve(canvas.toDataURL("image/webp", quality));
			};
			img.onerror = () => reject(/* @__PURE__ */ new Error("Could not decode uploaded image"));
			img.src = String(reader.result || "");
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read uploaded image"));
		reader.readAsDataURL(file);
	});
}
async function saveComicVersionSnapshot(book, label) {
	const snap = {
		versionId: `ver_${Date.now().toString(36)}`,
		label: label.slice(0, 80),
		savedAtMs: Date.now(),
		title: book.title,
		pageCount: book.pages.length,
		snapshotJson: JSON.stringify(book)
	};
	const database = await openComicsDb();
	if (!database) return snap;
	const key = `versions_${book.id}`;
	return new Promise((resolve) => {
		try {
			const tx = database.transaction(STORE_VERSIONS, "readwrite");
			const store = tx.objectStore(STORE_VERSIONS);
			const getReq = store.get(key);
			getReq.onsuccess = () => {
				const existing = Array.isArray(getReq.result) ? getReq.result : [];
				const next = [snap, ...existing].slice(0, 12);
				store.put(next, key);
			};
			tx.oncomplete = () => resolve(snap);
			tx.onerror = () => resolve(snap);
		} catch {
			resolve(snap);
		}
	});
}
async function loadComicVersionSnapshots(bookId) {
	const database = await openComicsDb();
	if (!database) return [];
	return new Promise((resolve) => {
		try {
			const req = database.transaction(STORE_VERSIONS, "readonly").objectStore(STORE_VERSIONS).get(`versions_${bookId}`);
			req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
			req.onerror = () => resolve([]);
		} catch {
			resolve([]);
		}
	});
}
function saveComicAutosaveDraft(uid, book) {
	try {
		const payload = JSON.stringify({
			savedAtMs: Date.now(),
			book
		});
		localStorage.setItem(`${DRAFT_KEY_PREFIX}${uid}`, payload);
	} catch {}
}
function loadComicAutosaveDraft(uid) {
	try {
		const raw = localStorage.getItem(`${DRAFT_KEY_PREFIX}${uid}`);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed?.book?.id) return null;
		return {
			savedAtMs: Number(parsed.savedAtMs) || Date.now(),
			book: parsed.book
		};
	} catch {
		return null;
	}
}
function clearComicAutosaveDraft(uid) {
	try {
		localStorage.removeItem(`${DRAFT_KEY_PREFIX}${uid}`);
	} catch {}
}
function buildComicStoryDigest(book) {
	const lines = [
		`Title: ${book.title}`,
		`Subject: ${book.subject} | Chapter: ${book.chapterTitle}`,
		`Intro: ${book.introduction}`
	];
	book.pages.forEach((pg) => {
		lines.push(`\n--- Page ${pg.pageNumber}: ${pg.chapterTitle} ---`);
		pg.panels.forEach((pnl) => {
			const bubs = pnl.bubbles.map((b) => `${b.speaker}: "${b.text}"`).join(" | ");
			lines.push(`[${pnl.id}] ${pnl.title} (Characters: ${pnl.characterNames.join(", ")}) | Caption: ${pnl.caption} | Dialogue: ${bubs} | Fact: ${pnl.factCheckNote || ""}`);
		});
	});
	lines.push(`\nEnding: ${book.endingNote}`);
	return lines.join("\n").slice(0, 4400);
}
function exportComicJsonDownload(book) {
	const blob = new Blob([JSON.stringify(book, null, 2)], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	const slug = book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 42) || "comic-book";
	a.href = url;
	a.download = `${slug}.studysphere-comic.json`;
	a.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function escapeHtml(s) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function printComicEdition(book, bilingualLang) {
	const trans = bilingualLang && book.translations ? book.translations[bilingualLang] : void 0;
	const pagesHtml = book.pages.map((pg) => {
		const panelsHtml = pg.panels.map((pnl) => {
			const pt = trans?.panelTranslations?.[pnl.id];
			const bubHtml = pnl.bubbles.map((b) => {
				const bt = pt?.bubbles?.find((x) => x.id === b.id)?.text;
				return `<div class="bubble"><strong>${escapeHtml(b.speaker)}:</strong> ${escapeHtml(b.text)}${bt ? `<div class="trans">${escapeHtml(bt)}</div>` : ""}</div>`;
			}).join("");
			return `<div class="panel">
            <div class="panel-head">${escapeHtml(pnl.title)} ${pnl.sfxText ? `<span class="sfx">${escapeHtml(pnl.sfxText)}</span>` : ""}</div>
            <div class="caption">${escapeHtml(pnl.caption)}${pt?.caption ? `<div class="trans">${escapeHtml(pt.caption)}</div>` : ""}</div>
            <div class="scene">${escapeHtml(pnl.sceneDescription)}</div>
            ${bubHtml}
            ${pnl.factCheckNote ? `<div class="fact">Fact check: ${escapeHtml(pnl.factCheckNote)}</div>` : ""}
          </div>`;
		}).join("");
		return `<section class="page">
        <div class="pg-meta"><span>Chapter ${pg.chapterNumber}: ${escapeHtml(pg.chapterTitle)}</span><span>Page ${pg.pageNumber}</span></div>
        <div class="grid">${panelsHtml}</div>
      </section>`;
	}).join("");
	const tocHtml = book.tableOfContents.map((t) => `<li>Ch. ${t.chapterNumber}: ${escapeHtml(t.title)} — Page ${t.startPage}</li>`).join("");
	const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${escapeHtml(book.title)}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#111;margin:28px;line-height:1.45;}
    .cover{border:3px solid #111;padding:36px;margin-bottom:24px;page-break-after:always;text-align:center;}
    h1{margin:0 0 8px;font-size:32px;} h2{margin:8px 0 16px;font-size:18px;color:#334155;}
    .toc{text-align:left;max-width:460px;margin:24px auto;border-top:1px solid #cbd5e1;padding-top:16px;}
    .page{page-break-after:always;margin-bottom:28px;}
    .pg-meta{display:flex;justify-content:space-between;font-weight:700;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:14px;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
    .panel{border:2px solid #111;padding:12px;border-radius:8px;break-inside:avoid;}
    .panel-head{font-weight:700;display:flex;justify-content:space-between;margin-bottom:6px;}
    .sfx{font-style:italic;color:#b45309;}
    .caption{background:#fef3c7;border:1px solid #d97706;padding:6px 8px;font-size:13px;margin-bottom:8px;}
    .scene{font-size:12px;color:#475569;margin-bottom:8px;}
    .bubble{border:1px solid #1e293b;border-radius:10px;padding:6px 10px;margin:6px 0;font-size:13px;background:#f8fafc;}
    .trans{font-size:12px;color:#1d4ed8;margin-top:3px;}
    .fact{font-size:11px;color:#065f46;margin-top:8px;border-top:1px dashed #cbd5e1;padding-top:4px;}
    .footer{border-top:1px solid #cbd5e1;padding-top:12px;font-size:12px;color:#475569;}
    @media print { .no-print{display:none;} }
  </style></head><body>
    <div class="cover">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#4f46e5;">Study Sphere Printable Comic Edition</div>
      <h1>${escapeHtml(book.title)}</h1>
      <h2>${escapeHtml(book.subtitle)}</h2>
      <p>${escapeHtml(book.coverDescription)}</p>
      <p style="font-size:13px;"><strong>Author:</strong> ${escapeHtml(book.authorName)} · Class ${escapeHtml(book.classLevel)} ${escapeHtml(book.subject)} (${escapeHtml(book.board)})</p>
      <p style="margin-top:16px;text-align:left;max-width:540px;margin-inline:auto;">${escapeHtml(book.introduction)}</p>
      <div class="toc"><strong>Table of Contents</strong><ul>${tocHtml}</ul></div>
      <div class="footer">${escapeHtml(book.copyrightNotice)}<br/>${escapeHtml(book.ownershipDeclaration)}</div>
    </div>
    ${pagesHtml}
    <div class="footer"><strong>Ending Note:</strong> ${escapeHtml(book.endingNote)}<br/>${escapeHtml(book.copyrightNotice)}</div>
    <div class="no-print" style="margin-top:20px;text-align:center;"><button onclick="window.print()" style="padding:10px 20px;font-size:14px;cursor:pointer;">Print / Save as PDF</button></div>
  </body></html>`;
	const win = window.open("", "_blank", "noopener,noreferrer");
	if (win) {
		win.document.open();
		win.document.write(html);
		win.document.close();
	}
}
function stripUndefined(obj) {
	return JSON.parse(JSON.stringify(obj));
}
async function loadComicBooks(uid, isDemo) {
	if (isDemo) try {
		const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	try {
		const q = query(collection(db, "users", uid, "comicProjects"), orderBy("updatedAtMs", "desc"), limit(30));
		return (await getDocs(q)).docs.map((d) => d.data());
	} catch {
		try {
			const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	}
}
async function saveComicBook(uid, book, isDemo) {
	const cleanBook = stripUndefined({
		...book,
		uid,
		updatedAtMs: Date.now()
	});
	try {
		const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
		const next = [cleanBook, ...(raw ? JSON.parse(raw) : []).filter((b) => b.id !== cleanBook.id)].slice(0, 25);
		localStorage.setItem(`${LOCAL_BOOKS_PREFIX}${uid}`, JSON.stringify(next));
	} catch {}
	if (isDemo) return;
	try {
		const ref = doc(db, "users", uid, "comicProjects", cleanBook.id);
		if ((await getDoc(ref)).exists()) await updateDoc(ref, {
			...cleanBook,
			updatedAt: serverTimestamp()
		});
		else await setDoc(ref, {
			...cleanBook,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch {}
}
async function deleteComicBook(uid, bookId, isDemo) {
	try {
		const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
		const list = raw ? JSON.parse(raw) : [];
		localStorage.setItem(`${LOCAL_BOOKS_PREFIX}${uid}`, JSON.stringify(list.filter((b) => b.id !== bookId)));
	} catch {}
	if (isDemo) return;
	try {
		await deleteDoc(doc(db, "users", uid, "comicProjects", bookId));
	} catch {}
}
async function loadComicUniverses(uid, isDemo) {
	if (isDemo) try {
		const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	try {
		const q = query(collection(db, "users", uid, "comicUniverses"), orderBy("updatedAtMs", "desc"), limit(20));
		return (await getDocs(q)).docs.map((d) => d.data());
	} catch {
		try {
			const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	}
}
async function saveComicUniverse(uid, universe, isDemo) {
	const cleanU = stripUndefined({
		...universe,
		uid,
		updatedAtMs: Date.now()
	});
	try {
		const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
		const list = raw ? JSON.parse(raw) : [];
		localStorage.setItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`, JSON.stringify([cleanU, ...list.filter((u) => u.id !== cleanU.id)].slice(0, 15)));
	} catch {}
	if (isDemo) return;
	try {
		const ref = doc(db, "users", uid, "comicUniverses", cleanU.id);
		if ((await getDoc(ref)).exists()) await updateDoc(ref, {
			...cleanU,
			updatedAt: serverTimestamp()
		});
		else await setDoc(ref, {
			...cleanU,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch {}
}
async function deleteComicUniverse(uid, universeId, isDemo) {
	try {
		const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
		const list = raw ? JSON.parse(raw) : [];
		localStorage.setItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`, JSON.stringify(list.filter((u) => u.id !== universeId)));
	} catch {}
	if (isDemo) return;
	try {
		await deleteDoc(doc(db, "users", uid, "comicUniverses", universeId));
	} catch {}
}
async function loadComicCollectionState(uid, isDemo) {
	const empty = {
		uid,
		favoriteBookIds: [],
		readingHistory: [],
		folders: [],
		updatedAtMs: Date.now()
	};
	if (isDemo) try {
		const raw = localStorage.getItem(`${LOCAL_COLLECTION_PREFIX}${uid}`);
		return raw ? JSON.parse(raw) : empty;
	} catch {
		return empty;
	}
	try {
		const ref = doc(db, "users", uid, "comicCollection", "state");
		const snap = await getDoc(ref);
		return snap.exists() ? snap.data() : empty;
	} catch {
		return empty;
	}
}
async function saveComicCollectionState(uid, state, isDemo) {
	const clean = stripUndefined({
		...state,
		uid,
		updatedAtMs: Date.now()
	});
	try {
		localStorage.setItem(`${LOCAL_COLLECTION_PREFIX}${uid}`, JSON.stringify(clean));
	} catch {}
	if (isDemo) return;
	try {
		await setDoc(doc(db, "users", uid, "comicCollection", "state"), {
			...clean,
			updatedAt: serverTimestamp()
		});
	} catch {}
}
async function submitComicForPublishing(record, isDemo) {
	const clean = stripUndefined(record);
	if (isDemo) {
		try {
			const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
			const list = raw ? JSON.parse(raw) : [];
			localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify([clean, ...list.filter((r) => r.id !== clean.id)].slice(0, 30)));
		} catch {}
		return;
	}
	await setDoc(doc(db, "publishedComics", clean.id), {
		...clean,
		createdAt: serverTimestamp(),
		updatedAt: serverTimestamp()
	});
}
async function loadPublishedComics(isDemo) {
	if (isDemo) try {
		const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	try {
		const q = query(collection(db, "publishedComics"), orderBy("updatedAtMs", "desc"), limit(40));
		return (await getDocs(q)).docs.map((d) => d.data());
	} catch {
		return [];
	}
}
async function reviewPublishedComic(publishedId, status, teacherFeedback, reviewedBy, recognitionTags, isDemo) {
	if (isDemo) {
		try {
			const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
			const next = (raw ? JSON.parse(raw) : []).map((r) => r.id === publishedId ? {
				...r,
				status,
				teacherFeedback,
				reviewedBy,
				recognitionTags,
				updatedAtMs: Date.now()
			} : r);
			localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(next));
		} catch {}
		return;
	}
	await updateDoc(doc(db, "publishedComics", publishedId), {
		status,
		teacherFeedback: teacherFeedback.slice(0, 800),
		reviewedBy: reviewedBy.slice(0, 80),
		recognitionTags: recognitionTags.slice(0, 6),
		updatedAtMs: Date.now(),
		updatedAt: serverTimestamp()
	});
}
async function loadComicChallenges(isDemo) {
	if (isDemo) try {
		const raw = localStorage.getItem(LOCAL_CHALLENGES_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	try {
		const q = query(collection(db, "comicChallenges"), orderBy("createdAtMs", "desc"), limit(20));
		return (await getDocs(q)).docs.map((d) => d.data());
	} catch {
		return [];
	}
}
async function createComicChallenge(challenge, isDemo) {
	const clean = stripUndefined(challenge);
	if (isDemo) {
		try {
			const raw = localStorage.getItem(LOCAL_CHALLENGES_KEY);
			const list = raw ? JSON.parse(raw) : [];
			localStorage.setItem(LOCAL_CHALLENGES_KEY, JSON.stringify([clean, ...list].slice(0, 20)));
		} catch {}
		return;
	}
	await setDoc(doc(db, "comicChallenges", clean.id), {
		...clean,
		createdAt: serverTimestamp()
	});
}
async function submitComicChallengeEntry(entry, isDemo) {
	const clean = stripUndefined(entry);
	if (isDemo) {
		try {
			const key = `${LOCAL_CHALLENGES_KEY}_entries_${clean.challengeId}`;
			const raw = localStorage.getItem(key);
			const list = raw ? JSON.parse(raw) : [];
			localStorage.setItem(key, JSON.stringify([clean, ...list.filter((e) => e.id !== clean.id)].slice(0, 40)));
		} catch {}
		return;
	}
	await setDoc(doc(db, "comicChallenges", clean.challengeId, "entries", clean.id), {
		...clean,
		createdAt: serverTimestamp()
	});
}
async function loadComicChallengeEntries(challengeId, isDemo) {
	if (isDemo) try {
		const raw = localStorage.getItem(`${LOCAL_CHALLENGES_KEY}_entries_${challengeId}`);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	try {
		const q = query(collection(db, "comicChallenges", challengeId, "entries"), orderBy("submittedAtMs", "desc"), limit(40));
		return (await getDocs(q)).docs.map((d) => d.data());
	} catch {
		return [];
	}
}
// src/components/comics/ComicAnimationAndLearning.tsx
var import_jsx_runtime = require_jsx_runtime();
var ComicAnimationStudio = ({ book, characters, customImages, language, onSpeakText, onLogEvent }) => {
	const panels = (0, import_react.useMemo)(() => book.pages.flatMap((p) => p.panels), [book.pages]);
	const [idx, setIdx] = (0, import_react.useState)(0);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [sfxEnabled, setSfxEnabled] = (0, import_react.useState)(true);
	const [autoSpeak, setAutoSpeak] = (0, import_react.useState)(true);
	const [exporting, setExporting] = (0, import_react.useState)(false);
	const [exportPct, setExportPct] = (0, import_react.useState)(0);
	const [exportLabel, setExportLabel] = (0, import_react.useState)("");
	const [exportError, setExportError] = (0, import_react.useState)(null);
	const [exportUrl, setExportUrl] = (0, import_react.useState)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const rafRef = (0, import_react.useRef)(null);
	const startRef = (0, import_react.useRef)(0);
	const currentPanel = panels[idx] || panels[0];
	(0, import_react.useEffect)(() => {
		setIdx(0);
		setPlaying(false);
	}, [book.id]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas || !currentPanel) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const cImgKey = currentPanel.customImageKey;
		const cUrl = cImgKey ? customImages[cImgKey] : void 0;
		let img = null;
		if (cUrl) {
			img = new Image();
			img.src = cUrl;
		}
		const durationMs = Math.max(2500, (currentPanel.durationSec || 5) * 1e3);
		startRef.current = performance.now();
		if (playing) {
			if (sfxEnabled) playComicSfx(currentPanel.sfxSound);
			if (autoSpeak) {
				const spoken = currentPanel.narrationText || currentPanel.bubbles.map((b) => `${b.speaker}: ${b.text}`).join(". ");
				if (spoken) onSpeakText(spoken, "Zephyr");
			}
		}
		const tick = (now) => {
			const progress = playing ? Math.min(1, (now - startRef.current) / durationMs) : .72;
			drawComicPanelFrame(ctx, currentPanel, canvas.width, canvas.height, progress, characters, img?.complete ? img : null);
			if (playing) {
				if (progress >= 1) {
					if (idx < panels.length - 1) setIdx((prev) => prev + 1);
					else setPlaying(false);
					return;
				}
				rafRef.current = window.requestAnimationFrame(tick);
			}
		};
		rafRef.current = window.requestAnimationFrame(tick);
		return () => {
			if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
		};
	}, [
		currentPanel,
		playing,
		idx,
		panels.length,
		characters,
		customImages,
		sfxEnabled,
		autoSpeak,
		onSpeakText
	]);
	const handleExport = async () => {
		setExporting(true);
		setExportError(null);
		setExportPct(0);
		setExportLabel("Initializing browser WebM encoder...");
		try {
			const res = await exportComicToWebM(book, {
				language,
				characters,
				customImages,
				onProgress: (p, l) => {
					setExportPct(p);
					setExportLabel(l);
				}
			});
			if (exportUrl) URL.revokeObjectURL(exportUrl);
			const url = URL.createObjectURL(res.blob);
			setExportUrl(url);
			const a = document.createElement("a");
			a.href = url;
			a.download = res.filename;
			a.click();
			onLogEvent("webm_export", "ok", `Exported ${res.filename} (${Math.round(res.blob.size / 1024)} KB)`);
		} catch (err) {
			const msg = err instanceof Error ? err.message : "WebM export failed.";
			setExportError(msg);
			onLogEvent("webm_export", "error", msg);
		} finally {
			setExporting(false);
		}
	};
	if (!panels.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-300",
		children: "Generate or add comic panels first to preview animations and export a WebM video."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-4 h-4 text-indigo-500" }), " Comic-to-Animation Player & WebM Exporter"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: "Real browser-rendered animation with transitions, motion, synthesized SFX, and voice narration. Cloud raster video (Veo) is disabled on the free tier."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: sfxEnabled,
								onChange: (e) => setSfxEnabled(e.target.checked)
							}), "SFX Audio"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: autoSpeak,
								onChange: (e) => setAutoSpeak(e.target.checked)
							}), "Read Aloud"]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl overflow-hidden border-2 border-slate-900 dark:border-slate-700 bg-slate-950",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: 1280,
						height: 720,
						className: "w-full h-auto block"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIdx((p) => Math.max(0, p - 1)),
								className: "p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800",
								"aria-label": "Previous panel",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPlaying((v) => !v),
								className: "px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2",
								children: [playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4" }), playing ? "Pause" : "Play Scene"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIdx((p) => Math.min(panels.length - 1, p + 1)),
								className: "p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800",
								"aria-label": "Next panel",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setIdx(0);
									setPlaying(true);
								},
								className: "p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800",
								"aria-label": "Restart animation",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 ml-2",
								children: [
									"Panel ",
									idx + 1,
									" / ",
									panels.length,
									" · ",
									currentPanel.motion,
									" · ",
									currentPanel.sfxSound
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: exporting,
						onClick: handleExport,
						className: "px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2",
						children: [exporting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), exporting ? `Exporting ${exportPct}%` : "Export WebM Video"]
					})]
				}),
				exporting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-emerald-500 transition-all",
							style: { width: `${exportPct}%` }
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: exportLabel
					})]
				}),
				exportError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-rose-600 dark:text-rose-400 font-medium",
					children: exportError
				}),
				exportUrl && !exporting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2",
					children: ["WebM video ready and downloaded.", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onSpeakText(currentPanel.narrationText || currentPanel.caption, "Kore"),
						className: "underline inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3 h-3" }), " Test narration"]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-2 overflow-x-auto pb-1",
			children: panels.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					setIdx(i);
					setPlaying(false);
				},
				className: `shrink-0 px-3 py-2 rounded-xl border text-left text-xs transition ${i === idx ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-semibold" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tabular-nums text-[10px] opacity-75",
					children: [
						"Panel ",
						i + 1,
						" · ",
						p.durationSec,
						"s"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-[140px] truncate",
					children: p.title
				})]
			}, p.id))
		})]
	});
};
var ComicLearningConverter = ({ book, busy, onConvert, onSaveToNotes }) => {
	const [subTab, setSubTab] = (0, import_react.useState)("notes");
	const [flippedMap, setFlippedMap] = (0, import_react.useState)({});
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [graded, setGraded] = (0, import_react.useState)(false);
	const bundle = book.learningBundle;
	const saveBundleAsNote = () => {
		if (!bundle) return;
		const content = [
			`SUMMARY\n${bundle.summary}`,
			`\nSTUDY NOTES\n${bundle.studyNotes.map((n) => `• ${n}`).join("\n")}`,
			`\nREVISION SHEET\n${bundle.revisionSheet.map((r) => `• ${r}`).join("\n")}`
		].join("\n");
		onSaveToNotes({
			title: `${book.title} — Comic Study Pack`,
			subject: book.subject,
			chapter: book.chapterTitle,
			type: "summary",
			content,
			flashcards: bundle.flashcards.map((f) => ({
				front: f.front,
				back: f.back
			}))
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-indigo-500" }), " Comic-to-Learning Converter"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-600 dark:text-slate-400",
				children: "Turn this comic book into study notes, mind maps, flashcards, quizzes, slides, chapter summary & revision sheets."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [bundle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: saveBundleAsNote,
					className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save to My Notes"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => window.print(),
					className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), " Print"]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: busy,
					onClick: onConvert,
					className: "px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5",
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), bundle ? "Regenerate Pack" : "Convert Comic Now"]
				})]
			})]
		}), !bundle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-10 text-center text-sm text-slate-500 dark:text-slate-400",
			children: "Click “Convert Comic Now” to extract structured study materials straight from your comic chapters."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800 pb-2",
				children: [
					["notes", "Notes & Summary"],
					["mindmap", "Mind Map"],
					["flashcards", "Flashcards"],
					["quiz", "Quiz"],
					["slides", "Slides"],
					["revision", "Revision Sheet"]
				].map(([k, lbl]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSubTab(k),
					className: `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${subTab === k ? "bg-indigo-600 text-white" : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
					children: lbl
				}, k))
			}),
			subTab === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 text-sm text-slate-800 dark:text-slate-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1",
						children: "Chapter Summary"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "leading-relaxed",
						children: bundle.summary
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "list-disc pl-5 space-y-1.5",
					children: bundle.studyNotes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: n }, i))
				})]
			}),
			subTab === "mindmap" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-center font-bold text-slate-900 dark:text-white text-base",
					children: bundle.mindMapRoot.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-3",
					children: bundle.mindMapRoot.children.map((ch, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50 dark:bg-slate-800/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-sm text-indigo-700 dark:text-indigo-300",
								children: ch.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-400 mt-1",
								children: ch.detail
							}),
							ch.subItems && ch.subItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-0.5",
								children: ch.subItems.map((si, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: si }, j))
							})
						]
					}, i))
				})]
			}),
			subTab === "flashcards" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
				children: bundle.flashcards.map((fc, i) => {
					const flipped = Boolean(flippedMap[i]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFlippedMap((m) => ({
							...m,
							[i]: !m[i]
						})),
						className: `min-h-[120px] p-4 rounded-xl border text-left transition flex flex-col justify-between ${flipped ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-950 dark:text-emerald-100" : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold uppercase tracking-wider opacity-70",
							children: flipped ? "Answer" : `Card ${i + 1} · ${fc.tag}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium mt-2",
							children: flipped ? fc.back : fc.front
						})]
					}, i);
				})
			}),
			subTab === "quiz" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [bundle.quiz.map((q, qi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: [
								qi + 1,
								". ",
								q.question
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
							children: q.options.map((opt) => {
								const picked = answers[q.id] === opt;
								const isCorrect = opt === q.correctAnswer;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (!graded) setAnswers((a) => ({
											...a,
											[q.id]: opt
										}));
									},
									className: `px-3 py-2 rounded-lg border text-left text-xs transition ${graded ? isCorrect ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold" : picked ? "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200" : "border-slate-200 dark:border-slate-700 opacity-70" : picked ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-semibold" : "border-slate-200 dark:border-slate-700 hover:border-slate-400"}`,
									children: opt
								}, opt);
							})
						}),
						graded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 dark:text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-emerald-600 dark:text-emerald-400",
									children: "Answer:"
								}),
								" ",
								q.correctAnswer,
								" — ",
								q.explanation
							]
						})
					]
				}, q.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setGraded(true),
						className: "px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold",
						children: "Check Quiz Score"
					}), graded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300",
						children: [
							"Score: ",
							bundle.quiz.filter((q) => answers[q.id] === q.correctAnswer).length,
							" / ",
							bundle.quiz.length
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setAnswers({});
							setGraded(false);
						},
						className: "text-xs underline text-slate-600 dark:text-slate-400",
						children: "Retry"
					})] })]
				})]
			}),
			subTab === "slides" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-3",
				children: bundle.presentationSlides.map((sl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/60 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 tabular-nums",
							children: ["Slide ", sl.slideNumber]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-bold text-slate-900 dark:text-white",
							children: sl.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1",
							children: sl.bullets.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b }, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] italic text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700",
							children: ["Speaker note: ", sl.speakerNote]
						})
					]
				}, sl.slideNumber))
			}),
			subTab === "revision" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "list-decimal pl-5 space-y-2 text-sm text-slate-800 dark:text-slate-200",
				children: bundle.revisionSheet.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "leading-relaxed",
					children: item
				}, i))
			})
		] })]
	});
};
// src/components/comics/ComicPanelRenderer.tsx
function fallbackColor(name) {
	const colors = [
		"#2563EB",
		"#D97706",
		"#059669",
		"#7C3AED",
		"#DC2626",
		"#0891B2"
	];
	let h = 0;
	for (let i = 0; i < name.length; i++) h = h * 31 + name.charCodeAt(i) | 0;
	return colors[Math.abs(h) % colors.length];
}
function CharacterFigureSvg({ name, x, trait, mood }) {
	const skin = trait?.skinTone || "#D9A077";
	const hair = trait?.hairColor || "#1E293B";
	const outfit = trait?.outfitColor || fallbackColor(name);
	const accent = trait?.accentColor || "#FACC15";
	const mouthPath = mood === "excited" || mood === "triumphant" ? "M -11 11 Q 0 22 11 11" : mood === "surprised" ? "M -5 13 A 5 6 0 1 0 5 13 A 5 6 0 1 0 -5 13" : mood === "dramatic" ? "M -10 15 Q 0 9 10 15" : "M -9 12 Q 0 18 9 12";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		transform: `translate(${x}, 186)`,
		children: [
			trait?.accessory === "cape" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "-32,-38 32,-38 50,48 -50,48",
				fill: accent,
				stroke: "#0F172A",
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "-27",
				y: "-36",
				width: "54",
				height: "72",
				rx: "16",
				fill: outfit,
				stroke: "#0F172A",
				strokeWidth: "2.8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "-6",
				y: "-32",
				width: "12",
				height: "44",
				rx: "4",
				fill: accent,
				opacity: "0.9"
			}),
			trait?.accessory === "scarf" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M -26 -35 Q 0 -22 26 -35 L 22 -24 Q 0 -13 -22 -24 Z",
				fill: accent,
				stroke: "#0F172A",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(0, -64)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "0",
						cy: "0",
						r: "27",
						fill: skin,
						stroke: "#0F172A",
						strokeWidth: "2.8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M -27 -4 A 27 25 0 0 1 27 -4 Q 16 -16 0 -14 Q -16 -16 -27 -4 Z",
						fill: hair,
						stroke: "#0F172A",
						strokeWidth: "2"
					}),
					trait?.accessory === "crown" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "-16,-24 -10,-39 -1,-28 8,-39 15,-24",
						fill: "#FACC15",
						stroke: "#0F172A",
						strokeWidth: "2"
					}),
					trait?.accessory === "headband" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "-26",
						y: "-16",
						width: "52",
						height: "6",
						rx: "3",
						fill: accent,
						stroke: "#0F172A",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "-9",
						cy: "-1",
						r: "3",
						fill: "#0F172A"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "9",
						cy: "-1",
						r: "3",
						fill: "#0F172A"
					}),
					(trait?.accessory === "glasses" || trait?.accessory === "lab_goggles") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						fill: "none",
						stroke: trait.accessory === "lab_goggles" ? accent : "#0F172A",
						strokeWidth: "2.4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-18",
								y: "-8",
								width: "14",
								height: "12",
								rx: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "4",
								y: "-8",
								width: "14",
								height: "12",
								rx: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-4",
								y1: "-2",
								x2: "4",
								y2: "-2"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: mouthPath,
						fill: "none",
						stroke: "#0F172A",
						strokeWidth: "2.4",
						strokeLinecap: "round"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "-34",
				y: "20",
				width: "68",
				height: "18",
				rx: "5",
				fill: "#0F172A",
				opacity: "0.86"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "0",
				y: "32",
				textAnchor: "middle",
				fill: "#FFFFFF",
				fontSize: "9.5",
				fontWeight: "700",
				children: name.slice(0, 12)
			})
		]
	});
}
function BackdropArt({ theme }) {
	const pal = COMIC_THEME_PALETTES[theme] || COMIC_THEME_PALETTES.lab_day;
	const gradId = `cg_${theme}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 400 240",
		className: "w-full h-full object-cover",
		preserveAspectRatio: "xMidYMid slice",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: gradId,
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: pal.skyTop
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: pal.skyBottom
				})]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "0",
				y: "0",
				width: "400",
				height: "240",
				fill: `url(#${gradId})`
			}),
			theme === "space_cosmos" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "#FFFFFF",
				opacity: "0.8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "44",
						cy: "36",
						r: "1.6"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "112",
						cy: "64",
						r: "2.2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "210",
						cy: "28",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "290",
						cy: "54",
						r: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "350",
						cy: "32",
						r: "1.4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "330",
						cy: "88",
						r: "24",
						fill: pal.accent,
						opacity: "0.45"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "330",
						cy: "88",
						rx: "38",
						ry: "8",
						fill: "none",
						stroke: "#E0E7FF",
						strokeWidth: "2",
						opacity: "0.65"
					})
				]
			}),
			theme === "city_dusk" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "#0F172A",
				opacity: "0.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "102",
						width: "48",
						height: "80"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "74",
						y: "76",
						width: "58",
						height: "106"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "276",
						y: "88",
						width: "52",
						height: "94"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "336",
						y: "108",
						width: "48",
						height: "74"
					})
				]
			}),
			theme === "lab_day" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				stroke: pal.accent,
				strokeWidth: "2",
				opacity: "0.28",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "26",
						y: "42",
						width: "110",
						height: "68",
						rx: "4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 320 120 L 306 168 L 352 168 L 338 120 Z",
						fill: pal.accent,
						opacity: "0.18"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "329",
						cy: "108",
						r: "6"
					})
				]
			}),
			theme === "notebook_grid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				stroke: "#3B82F6",
				strokeWidth: "0.8",
				opacity: "0.22",
				children: [Array.from({ length: 14 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: i * 30,
					y1: "0",
					x2: i * 30,
					y2: "240"
				}, `v${i}`)), Array.from({ length: 9 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "0",
					y1: i * 30,
					x2: "400",
					y2: i * 30
				}, `h${i}`))]
			}),
			theme === "forest_bright" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "#15803D",
				opacity: "0.32",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "52",
						cy: "126",
						r: "44"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "342",
						cy: "122",
						r: "52"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "110",
						cy: "144",
						r: "28"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "0",
				y: "176",
				width: "400",
				height: "64",
				fill: pal.ground,
				opacity: "0.88"
			})
		]
	});
}
var ComicPanelRenderer = ({ panel, characters = [], customImageUrl, translation, bilingualMode = false, highContrast = false, textScale = 1, selected = false, compact = false, onSelect, onSpeakPanel }) => {
	const charNames = (panel.characterNames?.length ? panel.characterNames : ["Guide"]).slice(0, 3);
	const displayCaption = bilingualMode && translation?.caption ? panel.caption : translation?.caption || panel.caption;
	const displaySfx = translation?.sfxText || panel.sfxText;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "article",
		"aria-label": `Panel: ${panel.title}`,
		tabIndex: onSelect ? 0 : void 0,
		onClick: onSelect,
		onKeyDown: (e) => {
			if (onSelect && (e.key === "Enter" || e.key === " ")) {
				e.preventDefault();
				onSelect();
			}
		},
		className: `relative rounded-xl overflow-hidden transition border-2 ${highContrast ? "bg-black text-yellow-200 border-yellow-300" : "bg-white dark:bg-slate-900 border-slate-900 dark:border-slate-300"} ${selected ? "ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-950" : ""} ${onSelect ? "cursor-pointer" : ""} ${compact ? "min-h-[210px]" : "min-h-[270px]"} flex flex-col`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `relative w-full ${compact ? "h-[195px]" : "h-[240px]"} overflow-hidden`,
			children: [
				customImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: customImageUrl,
					alt: panel.sceneDescription || panel.title,
					className: `w-full h-full object-cover ${highContrast ? "grayscale contrast-150" : ""}`
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full h-full",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropArt, { theme: panel.backgroundTheme }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						viewBox: "0 0 400 240",
						className: "absolute inset-0 w-full h-full pointer-events-none",
						preserveAspectRatio: "xMidYMax meet",
						"aria-hidden": "true",
						children: charNames.map((name, idx) => {
							const x = charNames.length === 1 ? 200 : charNames.length === 2 ? idx === 0 ? 128 : 272 : 92 + idx * 108;
							const trait = characters.find((c) => c.name.toLowerCase() === name.toLowerCase());
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterFigureSvg, {
								name,
								x,
								trait,
								mood: panel.mood
							}, `${name}_${idx}`);
						})
					})]
				}),
				displayCaption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					style: { fontSize: `${Math.round(11 * textScale)}px` },
					className: `absolute top-2 left-2 max-w-[74%] rounded-md border px-2 py-1 leading-snug shadow-sm ${highContrast ? "bg-black text-yellow-200 border-yellow-300 font-bold" : "bg-amber-100/95 text-slate-900 border-slate-900 font-semibold"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: displayCaption }), bilingualMode && translation?.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `mt-0.5 pt-0.5 border-t border-slate-900/20 ${highContrast ? "text-white" : "text-indigo-800"}`,
						children: translation.caption
					})]
				}),
				displaySfx && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute top-2 right-2 rotate-[-8deg] font-black tracking-tight uppercase px-2 py-0.5 rounded border-2 border-slate-900 bg-yellow-300 text-slate-900 shadow-md",
					style: { fontSize: `${Math.round(13 * textScale)}px` },
					children: displaySfx
				}),
				panel.bubbles.map((b) => {
					const translatedLine = translation?.bubbles?.find((tb) => tb.id === b.id)?.text;
					const mainText = bilingualMode && translatedLine ? b.text : translatedLine || b.text;
					const bubbleStyle = highContrast ? "bg-black text-white border-yellow-300" : b.kind === "shout" ? "bg-yellow-200 text-slate-900 border-slate-900 font-bold" : b.kind === "thought" ? "bg-sky-50 text-slate-900 border-slate-700 border-dashed rounded-2xl" : b.kind === "whisper" ? "bg-white/90 text-slate-700 border-slate-500 border-dotted italic" : "bg-white text-slate-900 border-slate-900";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						style: {
							left: `${Math.min(82, Math.max(18, b.xPct))}%`,
							top: `${Math.min(72, Math.max(26, b.yPct))}%`,
							transform: "translate(-50%, -50%)",
							fontSize: `${Math.round(11 * textScale)}px`
						},
						className: `absolute max-w-[68%] rounded-xl border-2 px-2.5 py-1.5 shadow-md leading-snug ${bubbleStyle}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-extrabold mr-1",
								children: [b.speaker, ":"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mainText }),
							bilingualMode && translatedLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `mt-0.5 text-[0.92em] ${highContrast ? "text-yellow-200" : "text-indigo-700 font-medium"}`,
								children: translatedLine
							})
						]
					}, b.id);
				}),
				onSpeakPanel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						onSpeakPanel(panel);
					},
					"aria-label": `Read aloud panel ${panel.title}`,
					className: "absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/80 text-white hover:bg-indigo-600 transition",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" })
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `px-3 py-2 border-t text-xs flex flex-col gap-0.5 ${highContrast ? "bg-slate-950 border-yellow-300 text-yellow-100" : "bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold truncate",
						children: panel.title
					}), panel.sfxSound !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "uppercase tracking-wider text-[10px] opacity-75 shrink-0",
						children: panel.sfxSound
					})]
				}),
				panel.narrationText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					style: { fontSize: `${Math.round(11 * textScale)}px` },
					className: "leading-snug opacity-90 line-clamp-2",
					children: bilingualMode && translation?.narrationText ? panel.narrationText : translation?.narrationText || panel.narrationText
				}),
				bilingualMode && translation?.narrationText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					style: { fontSize: `${Math.round(10.5 * textScale)}px` },
					className: "text-indigo-700 dark:text-indigo-300 line-clamp-2",
					children: translation.narrationText
				})
			]
		})]
	});
};
// src/components/comics/ComicUniverseAndPublishing.tsx
var ComicUniverseBuilder = ({ universes, selectedUniverseId, busy, defaultSubject, defaultGenre, onSelectUniverse, onGenerateUniverse, onDeleteUniverse }) => {
	const [concept, setConcept] = (0, import_react.useState)(`A student science league exploring ${defaultSubject} mysteries across glowing laboratories and time portals`);
	const [genre, setGenre] = (0, import_react.useState)(defaultGenre);
	const active = universes.find((u) => u.id === selectedUniverseId) || universes[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "w-4 h-4 text-indigo-500" }), " AI Story Universe Builder"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-400",
					children: "Build reusable worlds with consistent characters, visual traits, relationships, locations, timelines, and story rules across multiple comic books."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: concept,
							onChange: (e) => setConcept(e.target.value),
							placeholder: "Describe your original fictional world...",
							className: "flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: genre,
							onChange: (e) => setGenre(e.target.value),
							className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "sci_fi",
									children: "Sci-Fi"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mystery",
									children: "Mystery"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "historical",
									children: "Historical"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "fantasy",
									children: "Fantasy"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "adventure",
									children: "Adventure"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "superhero_edu",
									children: "Superhero Edu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "everyday_school",
									children: "Everyday School"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy || !concept.trim(),
							onClick: () => onGenerateUniverse(concept.trim(), genre),
							className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap",
							children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), "Create Universe"]
						})
					]
				})
			]
		}), universes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-3 gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: universes.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl border p-3 flex items-start justify-between gap-2 cursor-pointer transition ${active?.id === u.id ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400"}`,
					onClick: () => onSelectUniverse(u.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-sm text-slate-900 dark:text-white truncate",
								children: u.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-600 dark:text-slate-400 line-clamp-1",
								children: u.tagline
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums",
								children: [
									u.characters.length,
									" characters · ",
									u.locations.length,
									" locations"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							onDeleteUniverse(u.id);
						},
						"aria-label": `Delete universe ${u.name}`,
						className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
					})]
				}, u.id))
			}), active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-lg font-bold text-slate-900 dark:text-white",
							children: active.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs italic text-indigo-600 dark:text-indigo-400",
							children: active.tagline
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSelectUniverse(active.id === selectedUniverseId ? void 0 : active.id),
							className: `px-3 py-1.5 rounded-lg text-xs font-semibold ${active.id === selectedUniverseId ? "bg-emerald-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"}`,
							children: active.id === selectedUniverseId ? "Attached to New Books" : "Use This Universe"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-700 dark:text-slate-300 leading-relaxed",
						children: active.worldDescription
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold uppercase tracking-wider text-slate-500",
								children: "Story Rules"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1",
								children: active.storyRules.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: r }, i))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold uppercase tracking-wider text-slate-500",
								children: "Key Locations"
							}), active.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-900 dark:text-white",
										children: l.name
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-slate-500",
										children: [
											"(",
											COMIC_THEME_PALETTES[l.backgroundTheme]?.label || l.backgroundTheme,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-600 dark:text-slate-400",
										children: l.description
									})
								]
							}, l.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-slate-500 mb-2",
						children: "Cast & Visual Continuity"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: active.characters.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-xl shrink-0 border-2 border-slate-900 flex items-center justify-center text-white font-black text-sm",
								style: { backgroundColor: ch.outfitColor },
								children: ch.name.slice(0, 1).toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: [
											ch.name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-normal text-slate-500",
												children: ["· ", ch.role]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-600 dark:text-slate-400 line-clamp-2",
										children: ch.backstory
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5",
										children: [
											"Voice: ",
											ch.personalityVoice,
											" · Item: ",
											ch.accessory
										]
									})
								]
							})]
						}, ch.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-slate-500 mb-2",
						children: "Timeline Continuity"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: active.timeline.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-indigo-600 dark:text-indigo-400 shrink-0 w-16 tabular-nums",
								children: ev.eraOrStep
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-slate-900 dark:text-white",
									children: [ev.title, ":"]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-600 dark:text-slate-400",
									children: ev.detail
								})
							] })]
						}, ev.id))
					})] })
				]
			})]
		})]
	});
};
var ComicChooseYourStory = ({ book, busy, onGenerateBranching }) => {
	const story = book.branchingStory;
	const [nodeId, setNodeId] = (0, import_react.useState)(story?.startNodeId || "start");
	const [lastFeedback, setLastFeedback] = (0, import_react.useState)(null);
	const [pathLog, setPathLog] = (0, import_react.useState)([]);
	const activeNode = story?.nodes.find((n) => n.id === nodeId) || story?.nodes[0];
	const pal = activeNode ? COMIC_THEME_PALETTES[activeNode.backgroundTheme] || COMIC_THEME_PALETTES.city_dusk : COMIC_THEME_PALETTES.city_dusk;
	const restart = () => {
		setNodeId(story?.startNodeId || "start");
		setLastFeedback(null);
		setPathLog([]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "w-4 h-4 text-indigo-500" }), " Interactive Choose-Your-Story Comic"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-600 dark:text-slate-400",
				children: "Make concept-based decisions, branch across alternative paths, and unlock mastery endings."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [story && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: restart,
					className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Restart"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: busy,
					onClick: () => {
						setLastFeedback(null);
						setPathLog([]);
						onGenerateBranching();
					},
					className: "px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5",
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3.5 h-3.5" }), story ? "Regenerate Branches" : "Build Branching Story"]
				})]
			})]
		}), !activeNode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "py-10 text-center text-sm text-slate-500 dark:text-slate-400",
			children: [
				"Generate a branching story adventure for “",
				book.title,
				"” with educational decision checkpoints."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border-2 border-slate-900 p-5 space-y-3 text-slate-900 shadow-sm",
					style: { background: `linear-gradient(135deg, ${pal.skyTop}, ${pal.skyBottom})` },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: story?.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: ["Path Depth: ", pathLog.length + 1]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xl font-black",
							children: activeNode.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium leading-relaxed",
							children: activeNode.sceneText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "mr-1.5",
								children: [activeNode.speaker, ":"]
							}), activeNode.dialogue]
						})
					]
				}),
				lastFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-indigo-900 dark:text-indigo-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Previous Decision Feedback:" }),
						" ",
						lastFeedback
					]
				}),
				activeNode.isEnding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }),
								"Ending Reached: ",
								activeNode.endingKind === "mastery" ? "Mastery Victory!" : activeNode.endingKind === "retry" ? "Learning Opportunity" : "Alternate Path"
							]
						}),
						activeNode.learningTakeaway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-emerald-800 dark:text-emerald-300",
							children: activeNode.learningTakeaway
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: restart,
							className: "mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold",
							children: "Explore Another Ending"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [activeNode.questionPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-bold text-slate-900 dark:text-white",
						children: activeNode.questionPrompt
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: activeNode.choices.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setPathLog((p) => [...p, activeNode.title]);
								setLastFeedback(ch.educationalFeedback || null);
								setNodeId(ch.nextNodeId);
							},
							className: "p-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition bg-slate-50 dark:bg-slate-800/60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: ch.label
							}), ch.isConceptCheckpoint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1",
								children: "Concept Checkpoint"
							})]
						}, ch.id))
					})]
				})
			]
		})]
	});
};
var ComicPublishingAndChallenges = ({ profile, activeBook, publishedList, challenges, entriesByChallenge, onSubmitForReview, onReviewPublished, onCreateChallenge, onSubmitChallengeEntry, onLoadChallengeEntries }) => {
	const isStaff = [
		"teacher",
		"school_admin",
		"platform_admin"
	].includes(profile.role);
	const [reviewNotes, setReviewNotes] = (0, import_react.useState)({});
	const [chTitle, setChTitle] = (0, import_react.useState)("");
	const [chTheme, setChTheme] = (0, import_react.useState)("");
	const [chDesc, setChDesc] = (0, import_react.useState)("");
	const [expandedChallenge, setExpandedChallenge] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-500" }), " Comic Publishing Studio"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: "Preview finished digital comics, attach copyright/ownership credit, submit for teacher review, and publish approved educational editions."
					})] }), activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onSubmitForReview,
						className: "px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }),
							" Submit “",
							activeBook.title.slice(0, 22),
							"” for Review"
						]
					})]
				}),
				activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Copyright:" }),
							" ",
							activeBook.copyrightNotice
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Ownership:" }),
							" ",
							activeBook.ownershipDeclaration
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Current Status:" }),
							" ",
							activeBook.publishStatus.replace("_", " ")
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-3",
					children: publishedList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:col-span-2 text-xs text-slate-500 dark:text-slate-400 py-4 text-center",
						children: "No comics submitted to the platform showcase yet. Submit your comic for teacher review above!"
					}) : publishedList.map((pub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-sm text-slate-900 dark:text-white",
									children: pub.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500",
									children: [
										"By ",
										pub.authorName,
										" · Class ",
										pub.classLevel,
										" ",
										pub.subject,
										" · ",
										pub.pageCount,
										" pages"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400",
									children: pub.status.replace("_", " ")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-400 line-clamp-2",
								children: pub.coverDescription
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500",
								children: pub.copyrightNotice
							}),
							pub.teacherFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-2.5 py-1.5",
								children: [
									"Teacher Note (",
									pub.reviewedBy || "Staff",
									"): ",
									pub.teacherFeedback
								]
							}),
							isStaff && pub.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: reviewNotes[pub.id] || "",
									onChange: (e) => setReviewNotes((m) => ({
										...m,
										[pub.id]: e.target.value
									})),
									placeholder: "Optional teacher feedback...",
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onReviewPublished(pub.id, "published", reviewNotes[pub.id] || "Approved for educational showcase."),
										className: "px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold",
										children: "Approve & Publish"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onReviewPublished(pub.id, "needs_revision", reviewNotes[pub.id] || "Please double-check chapter facts."),
										className: "px-3 py-1 rounded-lg border border-amber-500 text-amber-700 dark:text-amber-300 text-xs font-semibold",
										children: "Request Revision"
									})]
								})]
							})
						]
					}, pub.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-amber-500" }), " Monthly Comic Challenges & Exhibitions"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-400",
					children: "Join educational storytelling competitions reviewed by teachers for creativity and academic accuracy."
				})] }),
				isStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold text-slate-800 dark:text-slate-200",
							children: "Host a New Challenge (Teacher / Admin)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: chTitle,
									onChange: (e) => setChTitle(e.target.value),
									placeholder: "Challenge title",
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: chTheme,
									onChange: (e) => setChTheme(e.target.value),
									placeholder: "Theme (e.g. Clean Energy)",
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !chTitle.trim() || !chTheme.trim(),
									onClick: () => {
										onCreateChallenge(chTitle.trim(), chTheme.trim(), chDesc.trim() || "Illustrate a syllabus concept clearly.", profile.subjects[0] || "Science");
										setChTitle("");
										setChTheme("");
										setChDesc("");
									},
									className: "px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Launch Challenge"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: chDesc,
							onChange: (e) => setChDesc(e.target.value),
							placeholder: "Short rubric / academic accuracy guidelines...",
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: challenges.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-slate-500 dark:text-slate-400 py-4 text-center",
						children: "No active monthly challenges posted yet. Teachers and admins can launch one above."
					}) : challenges.map((ch) => {
						const list = entriesByChallenge[ch.id] || [];
						const open = expandedChallenge === ch.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-4 h-4 text-amber-500" }),
											" ",
											ch.title
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-slate-600 dark:text-slate-400",
										children: [
											ch.monthLabel,
											" · Theme: ",
											ch.theme,
											" · Subject: ",
											ch.subjectFocus
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 mt-1",
										children: ch.description
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setExpandedChallenge(open ? null : ch.id);
											if (!open) onLoadChallengeEntries(ch.id);
										},
										className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold",
										children: open ? "Hide Entries" : "View Entries"
									}), activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onSubmitChallengeEntry(ch.id),
										className: "px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold",
										children: "Enter Active Comic"
									})]
								})]
							}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5",
								children: list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-slate-500",
									children: "No entries submitted yet."
								}) : list.map((en) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs flex items-center justify-between gap-2 py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium text-slate-900 dark:text-white",
										children: [
											en.bookTitle,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-slate-500",
												children: ["by ", en.studentName]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-amber-600 dark:text-amber-400 font-semibold",
										children: en.awardLabel || en.status
									})]
								}, en.id))
							})]
						}, ch.id);
					})
				})
			]
		})]
	});
};
// src/components/views/ComicsStudioView.tsx
var TABS = [
	{
		id: "create",
		label: "Create & Read",
		icon: BookImage
	},
	{
		id: "editor",
		label: "Panel & Script",
		icon: PenLine
	},
	{
		id: "animate",
		label: "Animation",
		icon: Film
	},
	{
		id: "universe",
		label: "Story Universe",
		icon: Earth
	},
	{
		id: "branch",
		label: "Choose-Story",
		icon: GitBranch
	},
	{
		id: "translate",
		label: "Translate",
		icon: Languages
	},
	{
		id: "learn",
		label: "Learning Pack",
		icon: BookOpen
	},
	{
		id: "quality",
		label: "Quality Audit",
		icon: CircleCheck
	},
	{
		id: "collection",
		label: "Collection",
		icon: Layers
	},
	{
		id: "publish",
		label: "Publish & Contests",
		icon: ShieldCheck
	}
];
var ComicsStudioView = ({ profile, syllabi, isDemoMode, onSaveToNotes }) => {
	const [tab, setTab] = (0, import_react.useState)("create");
	const [caps, setCaps] = (0, import_react.useState)(null);
	const [subject, setSubject] = (0, import_react.useState)(syllabi[0]?.subject || profile.subjects[0] || "Science");
	const availableChapters = (0, import_react.useMemo)(() => {
		const sy = syllabi.find((s) => s.subject === subject) || syllabi[0];
		if (!sy) return [];
		return sy.units.flatMap((u) => u.chapters);
	}, [syllabi, subject]);
	const [chapterId, setChapterId] = (0, import_react.useState)("");
	const selectedChapter = (0, import_react.useMemo)(() => availableChapters.find((c) => c.id === chapterId) || availableChapters[0] || null, [availableChapters, chapterId]);
	const [genre, setGenre] = (0, import_react.useState)("adventure");
	const [chapterCount, setChapterCount] = (0, import_react.useState)(2);
	const [comicLang, setComicLang] = (0, import_react.useState)(profile.preferredLanguage || "English");
	const [selectedUniverseId, setSelectedUniverseId] = (0, import_react.useState)(void 0);
	const [books, setBooks] = (0, import_react.useState)([]);
	const [activeBook, setActiveBook] = (0, import_react.useState)(null);
	const [activePageIdx, setActivePageIdx] = (0, import_react.useState)(0);
	const [selectedPanelId, setSelectedPanelId] = (0, import_react.useState)(null);
	const [universes, setUniverses] = (0, import_react.useState)([]);
	const [collectionState, setCollectionState] = (0, import_react.useState)({
		uid: profile.uid,
		favoriteBookIds: [],
		readingHistory: [],
		folders: [],
		updatedAtMs: Date.now()
	});
	const [versions, setVersions] = (0, import_react.useState)([]);
	const [customImages, setCustomImages] = (0, import_react.useState)({});
	const [publishedList, setPublishedList] = (0, import_react.useState)([]);
	const [challenges, setChallenges] = (0, import_react.useState)([]);
	const [entriesByChallenge, setEntriesByChallenge] = (0, import_react.useState)({});
	const [recoverableDraft, setRecoverableDraft] = (0, import_react.useState)(null);
	const [autosaveStatus, setAutosaveStatus] = (0, import_react.useState)("Ready");
	const [textScale, setTextScale] = (0, import_react.useState)(1);
	const [highContrast, setHighContrast] = (0, import_react.useState)(false);
	const [showTranscript, setShowTranscript] = (0, import_react.useState)(false);
	const [targetLang, setTargetLang] = (0, import_react.useState)(profile.preferredLanguage === "Telugu" ? "English" : "Telugu");
	const [bilingualMode, setBilingualMode] = (0, import_react.useState)(true);
	const [scriptMode, setScriptMode] = (0, import_react.useState)("improve_dialogue");
	const [regenInstruction, setRegenInstruction] = (0, import_react.useState)("");
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const [busyOp, setBusyOp] = (0, import_react.useState)(null);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [errorLog, setErrorLog] = (0, import_react.useState)([]);
	const [showLogs, setShowLogs] = (0, import_react.useState)(false);
	const audioRef = (0, import_react.useRef)(null);
	const logEvent = (0, import_react.useCallback)((operation, status, message) => {
		setErrorLog((prev) => [{
			id: `log_${Date.now().toString(36)}`,
			operation,
			status,
			message,
			timestampMs: Date.now()
		}, ...prev.slice(0, 24)]);
	}, []);
	(0, import_react.useEffect)(() => {
		fetch("/api/comics/capabilities").then((r) => r.ok ? r.json() : null).then((d) => {
			if (d) setCaps(d);
		}).catch(() => void 0);
		Promise.all([
			loadComicBooks(profile.uid, isDemoMode),
			loadComicUniverses(profile.uid, isDemoMode),
			loadComicCollectionState(profile.uid, isDemoMode),
			loadPublishedComics(isDemoMode),
			loadComicChallenges(isDemoMode)
		]).then(([loadedBooks, loadedUnivs, loadedColl, loadedPub, loadedCh]) => {
			setBooks(loadedBooks);
			setUniverses(loadedUnivs);
			setCollectionState(loadedColl);
			setPublishedList(loadedPub);
			setChallenges(loadedCh);
			if (loadedBooks.length > 0) setActiveBook(loadedBooks[0]);
			const draft = loadComicAutosaveDraft(profile.uid);
			if (draft) setRecoverableDraft(draft);
		});
	}, [profile.uid, isDemoMode]);
	(0, import_react.useEffect)(() => {
		if (!activeBook) return;
		const keys = activeBook.pages.flatMap((p) => p.panels.map((pl) => pl.customImageKey).filter(Boolean));
		if (!keys.length) return;
		Promise.all(keys.map(async (k) => [k, await loadPanelImageLocal(k)])).then((pairs) => {
			setCustomImages((prev) => {
				const next = { ...prev };
				pairs.forEach(([k, v]) => {
					if (v) next[k] = v;
				});
				return next;
			});
		});
	}, [activeBook]);
	(0, import_react.useEffect)(() => {
		if (!activeBook) return;
		loadComicVersionSnapshots(activeBook.id).then(setVersions);
	}, [activeBook?.id]);
	(0, import_react.useEffect)(() => {
		if (!activeBook) return;
		setAutosaveStatus("Autosaving...");
		const t = window.setTimeout(() => {
			saveComicAutosaveDraft(profile.uid, activeBook);
			saveComicBook(profile.uid, activeBook, isDemoMode);
			setBooks((prev) => [activeBook, ...prev.filter((b) => b.id !== activeBook.id)].slice(0, 25));
			setAutosaveStatus(`Saved ${(/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			})}`);
		}, 1200);
		return () => window.clearTimeout(t);
	}, [
		activeBook,
		profile.uid,
		isDemoMode
	]);
	const markPageRead = (0, import_react.useCallback)((book, pageNum) => {
		setCollectionState((prev) => {
			const entry = {
				bookId: book.id,
				title: book.title,
				lastPage: pageNum,
				totalPages: Math.max(1, book.pages.length),
				readAtMs: Date.now()
			};
			const next = {
				...prev,
				readingHistory: [entry, ...prev.readingHistory.filter((h) => h.bookId !== book.id)].slice(0, 25),
				updatedAtMs: Date.now()
			};
			saveComicCollectionState(profile.uid, next, isDemoMode);
			return next;
		});
	}, [profile.uid, isDemoMode]);
	const speakText = (0, import_react.useCallback)(async (text, voiceName = "Kore") => {
		if (!text.trim()) return;
		try {
			audioRef.current?.pause();
			const entry = await fetchStudioTtsEntry(text, comicLang, 9e3, voiceName);
			if (entry) {
				const aud = new Audio(entry.blobUrl);
				audioRef.current = aud;
				await aud.play();
				return;
			}
		} catch {}
		if (typeof window !== "undefined" && "speechSynthesis" in window) {
			window.speechSynthesis.cancel();
			const utt = new SpeechSynthesisUtterance(text);
			const langCode = STUDIO_SPEECH_LANG_MAP[comicLang] || "en-IN";
			utt.lang = langCode;
			const voice = selectNaturalBrowserVoice(window.speechSynthesis.getVoices(), langCode, voiceName);
			if (voice) utt.voice = voice;
			window.speechSynthesis.speak(utt);
		}
	}, [comicLang]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (!activeBook || tab !== "create") return;
			const tag = e.target?.tagName;
			if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
			if (e.key === "ArrowRight") setActivePageIdx((p) => {
				const next = Math.min(activeBook.pages.length - 1, p + 1);
				markPageRead(activeBook, next + 1);
				return next;
			});
			else if (e.key === "ArrowLeft") setActivePageIdx((p) => Math.max(0, p - 1));
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		activeBook,
		tab,
		markPageRead
	]);
	const activeUniverse = (0, import_react.useMemo)(() => universes.find((u) => u.id === (activeBook?.universeId || selectedUniverseId)), [
		universes,
		activeBook?.universeId,
		selectedUniverseId
	]);
	const activePage = activeBook?.pages[activePageIdx] || activeBook?.pages[0];
	const selectedPanel = (0, import_react.useMemo)(() => {
		if (!activeBook) return null;
		for (const pg of activeBook.pages) {
			const f = pg.panels.find((p) => p.id === selectedPanelId);
			if (f) return f;
		}
		return activePage?.panels[0] || null;
	}, [
		activeBook,
		activePage,
		selectedPanelId
	]);
	const updatePanel = (0, import_react.useCallback)((panelId, updater) => {
		setActiveBook((prev) => {
			if (!prev) return prev;
			return {
				...prev,
				updatedAtMs: Date.now(),
				pages: prev.pages.map((pg) => ({
					...pg,
					panels: pg.panels.map((p) => p.id === panelId ? updater(p) : p)
				}))
			};
		});
	}, []);
	const callJsonApi = async (url, body, opLabel) => {
		setBusyOp(opLabel);
		setStatusMsg(null);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body)
			});
			const data = await res.json();
			if (!res.ok) {
				const msg = String(data?.error || `Request failed (${res.status})`);
				logEvent(opLabel, res.status === 429 ? "rate_limited" : "error", msg);
				setStatusMsg(msg);
				return null;
			}
			logEvent(opLabel, "ok", "Completed successfully.");
			return data;
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Network error";
			logEvent(opLabel, "error", msg);
			setStatusMsg(msg);
			return null;
		} finally {
			setBusyOp(null);
		}
	};
	const handleGenerateBook = async () => {
		if (!selectedChapter) {
			setStatusMsg("Please choose a syllabus chapter first.");
			return;
		}
		const attachU = universes.find((u) => u.id === selectedUniverseId);
		const data = await callJsonApi("/api/comics/generate-book", {
			board: profile.board,
			classLevel: profile.classLevel,
			subject,
			chapterTitle: selectedChapter.title,
			syllabusTopics: selectedChapter.topics.map((t) => t.title),
			genre,
			language: comicLang,
			chapterCount,
			universe: attachU
		}, "generate_book");
		if (!data) return;
		const now = Date.now();
		const book = {
			id: `comic_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
			uid: profile.uid,
			authorName: profile.displayName || profile.nickname || "Student Creator",
			schoolId: profile.schoolId,
			board: profile.board,
			classLevel: profile.classLevel,
			subject,
			chapterTitle: selectedChapter.title,
			title: data.title,
			subtitle: data.subtitle,
			coverTheme: data.coverTheme,
			coverDescription: data.coverDescription,
			genre: data.genre,
			language: data.language,
			universeId: attachU?.id,
			universeName: attachU?.name,
			introduction: data.introduction,
			endingNote: data.endingNote,
			tableOfContents: data.tableOfContents || [],
			chapters: data.chapters || [],
			pages: data.pages || [],
			shareVisibility: "private",
			publishStatus: "draft",
			copyrightNotice: `© ${(/* @__PURE__ */ new Date()).getFullYear()} ${profile.displayName || "Student Author"} — Created on Study Sphere.`,
			ownershipDeclaration: "Author retains full creative ownership; Study Sphere holds an educational display license only.",
			createdAtMs: now,
			updatedAtMs: now
		};
		setActiveBook(book);
		setActivePageIdx(0);
		setSelectedPanelId(book.pages[0]?.panels[0]?.id || null);
		setRecoverableDraft(null);
		await saveComicVersionSnapshot(book, "Initial AI Generation");
		setVersions(await loadComicVersionSnapshots(book.id));
		markPageRead(book, 1);
		setStatusMsg(`Created "${book.title}" with ${book.pages.length} chapter pages.`);
	};
	const handleGenerateUniverse = async (concept, uGenre) => {
		const data = await callJsonApi("/api/comics/generate-universe", {
			concept,
			subject,
			classLevel: profile.classLevel,
			genre: uGenre,
			language: comicLang
		}, "generate_universe");
		if (!data) return;
		const u = {
			id: `univ_${Date.now().toString(36)}`,
			uid: profile.uid,
			name: data.name,
			tagline: data.tagline,
			worldDescription: data.worldDescription,
			genre: data.genre,
			storyRules: data.storyRules || [],
			locations: data.locations || [],
			timeline: data.timeline || [],
			characters: data.characters || [],
			linkedBookIds: [],
			createdAtMs: Date.now(),
			updatedAtMs: Date.now()
		};
		await saveComicUniverse(profile.uid, u, isDemoMode);
		setUniverses((prev) => [u, ...prev]);
		setSelectedUniverseId(u.id);
		setStatusMsg(`Universe "${u.name}" created and attached.`);
	};
	const handleScriptAssist = async () => {
		if (!selectedPanel || !activeBook) return;
		const currentScript = selectedPanel.bubbles.map((b) => `${b.speaker}: ${b.text}`).join("\n");
		const data = await callJsonApi("/api/comics/script-assistant", {
			mode: scriptMode,
			currentScript,
			context: `${activeBook.subject} — ${activeBook.chapterTitle}. Scene: ${selectedPanel.sceneDescription}`,
			genre: activeBook.genre,
			language: activeBook.language
		}, "script_assistant");
		if (!data) return;
		await saveComicVersionSnapshot(activeBook, `Before script edit (${selectedPanel.title})`);
		updatePanel(selectedPanel.id, (p) => ({
			...p,
			caption: data.revisedCaption || p.caption,
			narrationText: data.revisedNarration || p.narrationText,
			sceneDescription: data.sceneDescription || p.sceneDescription,
			bubbles: Array.isArray(data.dialogueLines) && data.dialogueLines.length ? data.dialogueLines.map((l, i) => ({
				id: `bub_${Date.now().toString(36)}_${i}`,
				speaker: l.speaker,
				text: l.text,
				kind: l.kind,
				xPct: i === 0 ? 28 : i === 1 ? 72 : 50,
				yPct: i === 2 ? 42 : 24,
				tailDir: i === 0 ? "left" : "right"
			})) : p.bubbles
		}));
		setStatusMsg(data.editorNote || "Script updated.");
	};
	const handleRegeneratePanel = async (panel, customPrompt) => {
		if (!activeBook) return;
		const data = await callJsonApi("/api/comics/regenerate-panel", {
			panel,
			instruction: customPrompt || regenInstruction || "Boost clarity, dialogue energy, and scientific accuracy.",
			subject: activeBook.subject,
			chapterTitle: activeBook.chapterTitle,
			language: activeBook.language,
			universe: activeUniverse
		}, "regenerate_panel");
		if (!data) return;
		await saveComicVersionSnapshot(activeBook, `Before regenerating ${panel.title}`);
		updatePanel(panel.id, (p) => ({
			...p,
			title: data.title || p.title,
			sceneDescription: data.sceneDescription || p.sceneDescription,
			backgroundTheme: data.backgroundTheme || p.backgroundTheme,
			mood: data.mood || p.mood,
			caption: data.caption || p.caption,
			sfxText: data.sfxText || p.sfxText,
			sfxSound: data.sfxSound || p.sfxSound,
			narrationText: data.narrationText || p.narrationText,
			factCheckNote: data.factCheckNote || p.factCheckNote,
			characterNames: data.characterNames?.length ? data.characterNames : p.characterNames,
			bubbles: data.bubbles?.length ? data.bubbles : p.bubbles
		}));
		setStatusMsg(`Regenerated panel "${panel.title}".`);
	};
	const handleBranching = async () => {
		if (!activeBook) return;
		const data = await callJsonApi("/api/comics/branching-story", {
			chapterTitle: activeBook.chapterTitle,
			subject: activeBook.subject,
			classLevel: activeBook.classLevel,
			genre: activeBook.genre,
			language: activeBook.language,
			bookTitle: activeBook.title
		}, "branching_story");
		if (!data) return;
		setActiveBook((prev) => prev ? {
			...prev,
			branchingStory: data
		} : prev);
		setStatusMsg("Interactive Choose-Your-Story paths generated.");
	};
	const handleTranslate = async () => {
		if (!activeBook) return;
		const panels = activeBook.pages.flatMap((p) => p.panels);
		const data = await callJsonApi("/api/comics/translate", {
			targetLanguage: targetLang,
			title: activeBook.title,
			introduction: activeBook.introduction,
			endingNote: activeBook.endingNote,
			panels
		}, "translate_comic");
		if (!data) return;
		setActiveBook((prev) => prev ? {
			...prev,
			translations: {
				...prev.translations || {},
				[targetLang]: data
			}
		} : prev);
		setStatusMsg(`Translated comic into ${targetLang} with bilingual vocabulary.`);
	};
	const handleConvertLearning = async () => {
		if (!activeBook) return;
		const data = await callJsonApi("/api/comics/convert-learning", {
			title: activeBook.title,
			subject: activeBook.subject,
			chapterTitle: activeBook.chapterTitle,
			language: activeBook.language,
			storyDigest: buildComicStoryDigest(activeBook)
		}, "convert_learning");
		if (!data) return;
		setActiveBook((prev) => prev ? {
			...prev,
			learningBundle: data
		} : prev);
		setStatusMsg("Comic converted into full Study Pack (Notes, Mind Map, Flashcards, Quiz, Slides, Revision).");
	};
	const handleQualityAudit = async () => {
		if (!activeBook) return;
		const data = await callJsonApi("/api/comics/quality-check", {
			subject: activeBook.subject,
			classLevel: activeBook.classLevel,
			chapterTitle: activeBook.chapterTitle,
			storyDigest: buildComicStoryDigest(activeBook)
		}, "quality_check");
		if (!data) return;
		setActiveBook((prev) => prev ? {
			...prev,
			qualityReport: data
		} : prev);
		setStatusMsg(`Quality Audit complete — Score ${data.overallScore}/100.`);
	};
	const handleUploadPanelImage = async (e) => {
		const file = e.target.files?.[0];
		if (!file || !selectedPanel) return;
		try {
			const dataUrl = await compressImageFileToDataUrl(file);
			const imageKey = `img_${selectedPanel.id}_${Date.now().toString(36)}`;
			await savePanelImageLocal(imageKey, dataUrl);
			setCustomImages((prev) => ({
				...prev,
				[imageKey]: dataUrl
			}));
			updatePanel(selectedPanel.id, (p) => ({
				...p,
				customImageKey: imageKey
			}));
			setStatusMsg("Custom panel artwork uploaded & saved locally.");
		} catch (err) {
			setStatusMsg(err instanceof Error ? err.message : "Image upload failed.");
		} finally {
			e.target.value = "";
		}
	};
	const toggleFavorite = (bookId) => {
		setCollectionState((prev) => {
			const has = prev.favoriteBookIds.includes(bookId);
			const next = {
				...prev,
				favoriteBookIds: has ? prev.favoriteBookIds.filter((id) => id !== bookId) : [bookId, ...prev.favoriteBookIds],
				updatedAtMs: Date.now()
			};
			saveComicCollectionState(profile.uid, next, isDemoMode);
			return next;
		});
	};
	const activeTranslation = activeBook?.translations?.[targetLang];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-xl font-black text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookImage, { className: "w-5 h-5 text-indigo-500" }), " AI Comics & Digital Storytelling Studio"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-400 mt-0.5",
							children: "Syllabus-grounded comic books, reusable Story Universes, browser WebM animations, Choose-Your-Story branches, bilingual translations & learning packs."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-500 tabular-nums",
									children: autosaveStatus
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowLogs((v) => !v),
									className: "px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold",
									children: [
										"Logs (",
										errorLog.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setHighContrast((v) => !v),
									className: `px-2.5 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 ${highContrast ? "border-yellow-400 bg-black text-yellow-200" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), " Contrast"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Comic text size",
									value: String(textScale),
									onChange: (e) => setTextScale(Number(e.target.value)),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "0.95",
											children: "Text S"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "1",
											children: "Text M"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "1.2",
											children: "Text L"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "1.38",
											children: "Text XL"
										})
									]
								}),
								activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowTranscript((v) => !v),
									className: "px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold",
									children: "Transcript"
								})
							]
						})]
					}),
					caps && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 dark:border-slate-800 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["AI Scripting: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: caps.aiTextAvailable ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500",
								children: caps.aiTextAvailable ? "Active" : "Offline"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Read-Aloud TTS: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-emerald-600 dark:text-emerald-400",
								children: caps.ttsAvailable ? "Gemini + Browser" : "Browser"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Animation Export: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-emerald-600 dark:text-emerald-400",
								children: "Browser WebM"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Panel Art: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-800 dark:text-slate-200",
									children: "Editable SVG/Canvas + Image Upload"
								}),
								" (paid cloud image-gen & Veo disabled)"
							] })
						]
					}),
					recoverableDraft && recoverableDraft.book.id !== activeBook?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }),
								"Unfinished draft found: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: recoverableDraft.book.title }),
								" (",
								new Date(recoverableDraft.savedAtMs).toLocaleString(),
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setActiveBook(recoverableDraft.book);
									setRecoverableDraft(null);
									setStatusMsg("Recovered unfinished draft.");
								},
								className: "px-2.5 py-1 rounded bg-amber-600 text-white font-semibold",
								children: "Restore"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									clearComicAutosaveDraft(profile.uid);
									setRecoverableDraft(null);
								},
								className: "px-2.5 py-1 rounded border border-amber-600/40 font-semibold",
								children: "Dismiss"
							})]
						})]
					}),
					statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-3 py-2 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMsg }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setStatusMsg(null),
							className: "underline",
							children: "Dismiss"
						})]
					}),
					showLogs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 max-h-40 overflow-y-auto text-[11px] space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-slate-700 dark:text-slate-300",
							children: "Generation & Export Event Log"
						}), errorLog.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "No operations recorded yet this session."
						}) : errorLog.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: l.status === "ok" ? "text-emerald-600" : "text-rose-500",
									children: [
										"[",
										l.status,
										"]"
									]
								}),
								" ",
								l.operation,
								": ",
								l.message
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-400 tabular-nums shrink-0",
								children: new Date(l.timestampMs).toLocaleTimeString()
							})]
						}, l.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1 overflow-x-auto pb-1",
						children: TABS.map((t) => {
							const Icon = t.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setTab(t.id),
								className: `shrink-0 whitespace-nowrap px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${tab === t.id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }),
									" ",
									t.label
								]
							}, t.id);
						})
					})
				]
			}),
			showTranscript && activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-bold text-slate-900 dark:text-white",
						children: "Accessible Screen-Reader Transcript"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => speakText(buildComicStoryDigest(activeBook).slice(0, 950)),
						className: "px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" }), " Read Full Summary"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "whitespace-pre-wrap font-sans leading-relaxed text-slate-700 dark:text-slate-300 max-h-60 overflow-y-auto",
					children: buildComicStoryDigest(activeBook)
				})]
			}),
			tab === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: subject,
								onChange: (e) => {
									setSubject(e.target.value);
									setChapterId("");
								},
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs",
								children: syllabi.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s.subject,
									children: s.subject
								}, s.subject))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: selectedChapter?.id || "",
								onChange: (e) => setChapterId(e.target.value),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs lg:col-span-2",
								children: availableChapters.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.id,
									children: c.title
								}, c.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: genre,
								onChange: (e) => setGenre(e.target.value),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "adventure",
										children: "Adventure"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "sci_fi",
										children: "Sci-Fi"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "mystery",
										children: "Mystery"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "historical",
										children: "Historical"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "fantasy",
										children: "Fantasy"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "superhero_edu",
										children: "Superhero Edu"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "everyday_school",
										children: "School Life"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: comicLang,
								onChange: (e) => setComicLang(e.target.value),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs",
								children: LANGUAGE_OPTIONS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: l.id,
									children: l.label
								}, l.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: String(chapterCount),
								onChange: (e) => setChapterCount(Number(e.target.value)),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "1",
										children: "1 Chapter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "2",
										children: "2 Chapters"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "3",
										children: "3 Chapters"
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: selectedUniverseId || "",
								onChange: (e) => setSelectedUniverseId(e.target.value || void 0),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "No Attached Universe (Fresh Cast)"
								}), universes.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: u.id,
									children: ["Universe: ", u.name]
								}, u.id))]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: Boolean(busyOp),
							onClick: handleGenerateBook,
							className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2",
							children: [busyOp === "generate_book" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), busyOp === "generate_book" ? "Creating Comic Book..." : "Generate Multi-Chapter Comic"]
						})]
					})]
				}), activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl border-2 border-slate-900 dark:border-slate-700 p-5 text-slate-900 shadow-sm",
						style: { background: `linear-gradient(135deg, ${(COMIC_THEME_PALETTES[activeBook.coverTheme] || COMIC_THEME_PALETTES.space_cosmos).skyTop}, ${(COMIC_THEME_PALETTES[activeBook.coverTheme] || COMIC_THEME_PALETTES.space_cosmos).skyBottom})` },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white/92 backdrop-blur-sm rounded-xl p-4 border border-slate-900/20 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-bold uppercase tracking-wider text-indigo-700",
											children: [
												"Class ",
												activeBook.classLevel,
												" ",
												activeBook.subject,
												" · ",
												activeBook.board,
												" · ",
												activeBook.genre.replace("_", " ")
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-2xl font-black text-slate-900",
											children: activeBook.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-slate-700",
											children: activeBook.subtitle
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => toggleFavorite(activeBook.id),
												className: "p-2 rounded-lg border border-slate-300 bg-white hover:bg-rose-50",
												"aria-label": "Toggle favorite",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 ${collectionState.favoriteBookIds.includes(activeBook.id) ? "fill-rose-500 text-rose-500" : "text-slate-600"}` })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => printComicEdition(activeBook, activeTranslation ? targetLang : void 0),
												className: "px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), " Print Edition"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => exportComicJsonDownload(activeBook),
												className: "px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Digital JSON"]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-700 leading-relaxed",
									children: activeBook.introduction
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2 pt-1",
									children: activeBook.tableOfContents.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setActivePageIdx(Math.max(0, t.startPage - 1));
											markPageRead(activeBook, t.startPage);
										},
										className: "px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold tabular-nums hover:bg-indigo-700",
										children: [
											"Ch.",
											t.chapterNumber,
											": ",
											t.title,
											" (p.",
											t.startPage,
											")"
										]
									}, t.chapterNumber))
								})
							]
						})
					}), activePage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: [
										"Chapter ",
										activePage.chapterNumber,
										": ",
										activePage.chapterTitle
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: activePageIdx <= 0,
											onClick: () => setActivePageIdx((p) => Math.max(0, p - 1)),
											className: "px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40",
											children: "Prev Page"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold tabular-nums",
											children: [
												"Page ",
												activePage.pageNumber,
												" / ",
												activeBook.pages.length
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: activePageIdx >= activeBook.pages.length - 1,
											onClick: () => {
												const next = Math.min(activeBook.pages.length - 1, activePageIdx + 1);
												setActivePageIdx(next);
												markPageRead(activeBook, next + 1);
											},
											className: "px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40",
											children: "Next Page"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `grid gap-3 ${activePage.layout === "splash_1" ? "grid-cols-1" : activePage.layout === "strip_3" ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1 md:grid-cols-2"}`,
								children: activePage.panels.map((pnl, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: activePage.layout === "hero_plus_2" && idx === 0 ? "md:col-span-2" : "",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicPanelRenderer, {
										panel: pnl,
										characters: activeUniverse?.characters,
										customImageUrl: pnl.customImageKey ? customImages[pnl.customImageKey] : void 0,
										translation: activeTranslation?.panelTranslations?.[pnl.id],
										bilingualMode: bilingualMode && Boolean(activeTranslation),
										highContrast,
										textScale,
										selected: selectedPanel?.id === pnl.id,
										onSelect: () => setSelectedPanelId(pnl.id),
										onSpeakPanel: (p) => speakText(p.narrationText || p.bubbles.map((b) => `${b.speaker}: ${b.text}`).join(". "))
									})
								}, pnl.id))
							}),
							activePageIdx === activeBook.pages.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs text-slate-700 dark:text-slate-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Ending Note:" }),
									" ",
									activeBook.endingNote
								]
							})
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2 text-slate-600 dark:text-slate-400",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookImage, { className: "w-8 h-8 mx-auto text-indigo-400" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: "Pick a syllabus chapter and generate your first multi-chapter comic book."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs",
							children: "Every comic saves automatically, works with Story Universes, and converts into animations and study packs."
						})
					]
				})]
			}),
			tab === "editor" && (activeBook && selectedPanel && activePage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: "Live Panel Preview"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: activePage.layout,
									onChange: (e) => {
										const lay = e.target.value;
										setActiveBook((prev) => prev ? {
											...prev,
											pages: prev.pages.map((pg) => pg.id === activePage.id ? {
												...pg,
												layout: lay
											} : pg)
										} : prev);
									},
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "hero_plus_2",
											children: "Layout: Hero + 2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "2x2",
											children: "Layout: 2×2 Grid"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "strip_3",
											children: "Layout: 3-Panel Strip"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "split_2",
											children: "Layout: Split 2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "splash_1",
											children: "Layout: Full Splash"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicPanelRenderer, {
								panel: selectedPanel,
								characters: activeUniverse?.characters,
								customImageUrl: selectedPanel.customImageKey ? customImages[selectedPanel.customImageKey] : void 0,
								highContrast,
								textScale,
								onSpeakPanel: (p) => speakText(p.narrationText || p.caption)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [activePage.panels.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedPanelId(p.id),
									className: `px-2.5 py-1 rounded-lg text-xs font-semibold ${selectedPanel.id === p.id ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
									children: ["Panel ", i + 1]
								}, p.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-3.5 h-3.5" }),
										" Upload Art",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/*",
											className: "hidden",
											onChange: handleUploadPanelImage
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: regenInstruction,
									onChange: (e) => setRegenInstruction(e.target.value),
									placeholder: "Revise this panel (e.g. add Ohm's Law formula)...",
									className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: Boolean(busyOp),
									onClick: () => handleRegeneratePanel(selectedPanel),
									className: "px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${busyOp === "regenerate_panel" ? "animate-spin" : ""}` }), " Revise"]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 text-indigo-500" }), " AI Dialogue & Script Studio"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: scriptMode,
								onChange: (e) => setScriptMode(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "improve_dialogue",
										children: "Improve Dialogue"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "generate_dialogue",
										children: "Generate New Conversation"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "narration",
										children: "Write Narration & Caption"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "scene_description",
										children: "Enhance Scene Direction"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "genre_rewrite",
										children: "Rewrite for Genre"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: Boolean(busyOp),
								onClick: handleScriptAssist,
								className: "px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5",
								children: [busyOp === "script_assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Apply AI Script Edit"]
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "Background Theme"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: selectedPanel.backgroundTheme,
									onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
										...p,
										backgroundTheme: e.target.value
									})),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5",
									children: Object.entries(COMIC_THEME_PALETTES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: k,
										children: v.label
									}, k))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "SFX Sound"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: selectedPanel.sfxSound,
									onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
										...p,
										sfxSound: e.target.value
									})),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5",
									children: [
										"none",
										"pop",
										"whoosh",
										"chime",
										"zap",
										"thunder",
										"sparkle"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "SFX Lettering"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: selectedPanel.sfxText,
									onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
										...p,
										sfxText: e.target.value
									})),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "Panel Caption"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: selectedPanel.caption,
									onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
										...p,
										caption: e.target.value
									})),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: "Narration Voice-Over"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								value: selectedPanel.narrationText,
								onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
									...p,
									narrationText: e.target.value
								})),
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold",
									children: [
										"Speech Bubbles (",
										selectedPanel.bubbles.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => updatePanel(selectedPanel.id, (p) => ({
										...p,
										bubbles: [...p.bubbles, {
											id: `bub_${Date.now().toString(36)}`,
											speaker: p.characterNames[0] || "Hero",
											text: "New dialogue line!",
											kind: "speech",
											xPct: 50,
											yPct: 48,
											tailDir: "left"
										}]
									})),
									className: "px-2 py-1 rounded bg-slate-900 dark:bg-indigo-600 text-white font-semibold inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" }), " Add Bubble"]
								})]
							}), selectedPanel.bubbles.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2 bg-slate-50 dark:bg-slate-800/40",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: b.speaker,
												onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
													...p,
													bubbles: p.bubbles.map((x) => x.id === b.id ? {
														...x,
														speaker: e.target.value
													} : x)
												})),
												className: "w-28 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: b.kind,
												onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
													...p,
													bubbles: p.bubbles.map((x) => x.id === b.id ? {
														...x,
														kind: e.target.value
													} : x)
												})),
												className: "rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "speech",
														children: "Speech"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "thought",
														children: "Thought"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "shout",
														children: "Shout"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "whisper",
														children: "Whisper"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => updatePanel(selectedPanel.id, (p) => ({
													...p,
													bubbles: p.bubbles.filter((x) => x.id !== b.id)
												})),
												className: "ml-auto p-1 text-rose-500",
												"aria-label": "Remove bubble",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: b.text,
										onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
											...p,
											bubbles: p.bubbles.map((x) => x.id === b.id ? {
												...x,
												text: e.target.value
											} : x)
										})),
										className: "w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2",
											children: ["X:", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 18,
												max: 82,
												value: b.xPct,
												onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
													...p,
													bubbles: p.bubbles.map((x) => x.id === b.id ? {
														...x,
														xPct: Number(e.target.value)
													} : x)
												})),
												className: "flex-1"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2",
											children: ["Y:", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 26,
												max: 72,
												value: b.yPct,
												onChange: (e) => updatePanel(selectedPanel.id, (p) => ({
													...p,
													bubbles: p.bubbles.map((x) => x.id === b.id ? {
														...x,
														yPct: Number(e.target.value)
													} : x)
												})),
												className: "flex-1"
											})]
										})]
									})
								]
							}, b.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: async () => {
								const snap = await saveComicVersionSnapshot(activeBook, "Manual Checkpoint");
								setVersions((prev) => [snap, ...prev]);
								setStatusMsg("Saved version checkpoint.");
							},
							className: "w-full py-2 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white font-semibold inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save Version Checkpoint"]
						})
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Generate or open a comic book first to edit panels, bubbles, backgrounds, and dialogue scripts."
			})),
			tab === "animate" && (activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicAnimationStudio, {
				book: activeBook,
				characters: activeUniverse?.characters || [],
				customImages,
				language: comicLang,
				onSpeakText: speakText,
				onLogEvent: logEvent
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Generate or open a comic book first to animate scenes and export WebM video."
			})),
			tab === "universe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicUniverseBuilder, {
				universes,
				selectedUniverseId,
				busy: busyOp === "generate_universe",
				defaultSubject: subject,
				defaultGenre: genre,
				onSelectUniverse: setSelectedUniverseId,
				onGenerateUniverse: handleGenerateUniverse,
				onDeleteUniverse: async (id) => {
					await deleteComicUniverse(profile.uid, id, isDemoMode);
					setUniverses((prev) => prev.filter((u) => u.id !== id));
					if (selectedUniverseId === id) setSelectedUniverseId(void 0);
				}
			}),
			tab === "branch" && (activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicChooseYourStory, {
				book: activeBook,
				busy: busyOp === "branching_story",
				onGenerateBranching: handleBranching
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Open a comic book first to generate interactive branching paths."
			})),
			tab === "translate" && (activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { className: "w-4 h-4 text-indigo-500" }), " Comic Translation & Bilingual Studio"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: "Preserve educational meaning across all 11 supported languages with bilingual reading & glossary."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: targetLang,
								onChange: (e) => setTargetLang(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs",
								children: LANGUAGE_OPTIONS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: l.id,
									children: l.label
								}, l.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: bilingualMode,
									onChange: (e) => setBilingualMode(e.target.checked)
								}), "Bilingual View"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busyOp === "translate_comic",
								onClick: handleTranslate,
								className: "px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5",
								children: [
									busyOp === "translate_comic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { className: "w-3.5 h-3.5" }),
									"Translate to ",
									targetLang
								]
							})
						]
					})]
				}), activeTranslation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: activeTranslation.translatedTitle
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-700 dark:text-slate-300",
								children: activeTranslation.translatedIntro
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-3",
							children: activeBook.pages.flatMap((p) => p.panels).slice(0, 6).map((pnl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicPanelRenderer, {
								panel: pnl,
								characters: activeUniverse?.characters,
								translation: activeTranslation.panelTranslations[pnl.id],
								bilingualMode,
								highContrast,
								textScale,
								compact: true
							}, pnl.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold uppercase tracking-wider text-slate-500 mb-2",
							children: "Bilingual Vocabulary Glossary"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2",
							children: activeTranslation.vocabulary.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: [
										v.term,
										" → ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-indigo-600 dark:text-indigo-400",
											children: v.translation
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-slate-600 dark:text-slate-400 mt-0.5",
									children: v.meaning
								})]
							}, i))
						})] })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-sm text-slate-500",
					children: "Choose a target language and click “Translate” to generate bilingual panels and vocabulary."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Open a comic book first to translate dialogue and captions."
			})),
			tab === "learn" && (activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicLearningConverter, {
				book: activeBook,
				busy: busyOp === "convert_learning",
				onConvert: handleConvertLearning,
				onSaveToNotes
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Open a comic book first to convert it into study notes, flashcards, mind maps, quizzes & slides."
			})),
			tab === "quality" && (activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-500" }), " Comic Quality & Continuity Audit"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: "Checks character consistency, story continuity, dialogue proofreading, educational fact accuracy, and readability."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busyOp === "quality_check",
						onClick: handleQualityAudit,
						className: "px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5",
						children: [busyOp === "quality_check" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Run Full Quality Audit"]
					})]
				}), activeBook.qualityReport ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-700 dark:text-slate-300",
							children: activeBook.qualityReport.summary
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-black tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0",
							children: [activeBook.qualityReport.overallScore, "/100"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: activeBook.qualityReport.checks.map((ck, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-900 dark:text-white",
										children: ck.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `font-bold tabular-nums ${ck.status === "pass" ? "text-emerald-600" : ck.status === "warning" ? "text-amber-600" : "text-rose-600"}`,
										children: [
											ck.score,
											"/100 · ",
											ck.status
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-600 dark:text-slate-400",
									children: ck.finding
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-indigo-700 dark:text-indigo-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fix:" }),
										" ",
										ck.suggestedFix
									]
								}),
								ck.panelId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										const target = activeBook.pages.flatMap((p) => p.panels).find((pl) => pl.id === ck.panelId);
										if (target) handleRegeneratePanel(target, ck.suggestedFix);
									},
									className: "text-[11px] font-semibold underline text-indigo-600 dark:text-indigo-400",
									children: "Auto-Regenerate Flagged Panel"
								})
							]
						}, i))
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-sm text-slate-500",
					children: "Run an audit to verify facts, continuity, dialogue, and readability."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500",
				children: "Open a comic book first to run quality checks."
			})),
			tab === "collection" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-indigo-500" }),
								" Personal Comic Collection (",
								books.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: newFolderName,
								onChange: (e) => setNewFolderName(e.target.value),
								placeholder: "New folder name...",
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: !newFolderName.trim(),
								onClick: () => {
									const next = {
										...collectionState,
										folders: [...collectionState.folders, {
											id: `fld_${Date.now().toString(36)}`,
											name: newFolderName.trim(),
											bookIds: activeBook ? [activeBook.id] : []
										}],
										updatedAtMs: Date.now()
									};
									setCollectionState(next);
									saveComicCollectionState(profile.uid, next, isDemoMode);
									setNewFolderName("");
								},
								className: "px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold",
								children: "Add Folder"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",
						children: books.map((bk) => {
							const fav = collectionState.favoriteBookIds.includes(bk.id);
							const hist = collectionState.readingHistory.find((h) => h.bookId === bk.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold text-sm text-slate-900 dark:text-white truncate",
												children: bk.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-500",
												children: [
													bk.subject,
													" · ",
													bk.pages.length,
													" pages · ",
													bk.shareVisibility
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => toggleFavorite(bk.id),
											"aria-label": "Favorite",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 ${fav ? "fill-rose-500 text-rose-500" : "text-slate-400"}` })
										})]
									}),
									hist && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums",
										children: [
											"Reading progress: Page ",
											hist.lastPage,
											"/",
											hist.totalPages
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1.5 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setActiveBook(bk);
													setActivePageIdx(Math.max(0, (hist?.lastPage || 1) - 1));
													setTab("create");
												},
												className: "px-2.5 py-1 rounded bg-indigo-600 text-white font-semibold",
												children: "Open"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => exportComicJsonDownload(bk),
												className: "px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700",
												children: "Download"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: bk.shareVisibility,
												onChange: (e) => {
													const vis = e.target.value;
													const updated = {
														...bk,
														shareVisibility: vis,
														updatedAtMs: Date.now()
													};
													saveComicBook(profile.uid, updated, isDemoMode);
													setBooks((prev) => prev.map((x) => x.id === bk.id ? updated : x));
													if (activeBook?.id === bk.id) setActiveBook(updated);
												},
												className: "rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "private",
														children: "Private"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "school",
														children: "School Only"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "public_reviewed",
														children: "Public (Reviewed)"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: async () => {
													await deleteComicBook(profile.uid, bk.id, isDemoMode);
													setBooks((prev) => prev.filter((x) => x.id !== bk.id));
													if (activeBook?.id === bk.id) setActiveBook(null);
												},
												className: "ml-auto p-1 text-rose-500",
												"aria-label": "Delete comic",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
											})
										]
									})
								]
							}, bk.id);
						})
					})]
				}), activeBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-4 h-4 text-indigo-500" }),
							" Version History — ",
							activeBook.title
						]
					}), versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "No saved checkpoints yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: versions.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v.label }),
								" · ",
								v.pageCount,
								" pages · ",
								new Date(v.savedAtMs).toLocaleString()
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									try {
										const restored = JSON.parse(v.snapshotJson);
										setActiveBook(restored);
										setStatusMsg(`Restored version "${v.label}".`);
									} catch {
										setStatusMsg("Could not restore version snapshot.");
									}
								},
								className: "text-indigo-600 dark:text-indigo-400 font-semibold underline",
								children: "Restore"
							})]
						}, v.versionId))
					})]
				})]
			}),
			tab === "publish" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComicPublishingAndChallenges, {
				profile,
				activeBook,
				publishedList,
				challenges,
				entriesByChallenge,
				onSubmitForReview: async () => {
					if (!activeBook) return;
					const rec = {
						id: `pub_${activeBook.id}`,
						bookId: activeBook.id,
						authorUid: profile.uid,
						authorName: activeBook.authorName,
						schoolId: profile.schoolId,
						board: activeBook.board,
						classLevel: activeBook.classLevel,
						subject: activeBook.subject,
						chapterTitle: activeBook.chapterTitle,
						title: activeBook.title,
						subtitle: activeBook.subtitle,
						coverTheme: activeBook.coverTheme,
						coverDescription: activeBook.coverDescription,
						genre: activeBook.genre,
						language: activeBook.language,
						pageCount: activeBook.pages.length,
						copyrightNotice: activeBook.copyrightNotice,
						status: "pending_review",
						previewJson: JSON.stringify(activeBook.pages.slice(0, 1)).slice(0, 8e3),
						createdAtMs: Date.now(),
						updatedAtMs: Date.now()
					};
					await submitComicForPublishing(rec, isDemoMode);
					setPublishedList((prev) => [rec, ...prev.filter((r) => r.id !== rec.id)]);
					setActiveBook((prev) => prev ? {
						...prev,
						publishStatus: "pending_review"
					} : prev);
					setStatusMsg("Submitted comic for teacher review.");
				},
				onReviewPublished: async (id, status, note) => {
					await reviewPublishedComic(id, status, note, profile.displayName || "Teacher", ["Verified"], isDemoMode);
					setPublishedList((prev) => prev.map((p) => p.id === id ? {
						...p,
						status,
						teacherFeedback: note,
						reviewedBy: profile.displayName
					} : p));
					setStatusMsg(`Updated submission status to ${status}.`);
				},
				onCreateChallenge: async (title, theme, desc, subj) => {
					const ch = {
						id: `chl_${Date.now().toString(36)}`,
						title,
						theme,
						description: desc,
						subjectFocus: subj,
						monthLabel: (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
							month: "long",
							year: "numeric"
						}),
						status: "active",
						createdBy: profile.uid,
						createdAtMs: Date.now()
					};
					await createComicChallenge(ch, isDemoMode);
					setChallenges((prev) => [ch, ...prev]);
					setStatusMsg(`Launched challenge "${title}".`);
				},
				onSubmitChallengeEntry: async (challengeId) => {
					if (!activeBook) return;
					const en = {
						id: `ent_${challengeId}_${profile.uid}`,
						challengeId,
						bookId: activeBook.id,
						bookTitle: activeBook.title,
						studentUid: profile.uid,
						studentName: profile.displayName || "Student",
						schoolId: profile.schoolId,
						classLevel: profile.classLevel,
						subject: activeBook.subject,
						status: "submitted",
						submittedAtMs: Date.now()
					};
					await submitComicChallengeEntry(en, isDemoMode);
					setEntriesByChallenge((prev) => ({
						...prev,
						[challengeId]: [en, ...(prev[challengeId] || []).filter((e) => e.id !== en.id)]
					}));
					setStatusMsg("Entered active comic into the challenge!");
				},
				onLoadChallengeEntries: async (challengeId) => {
					const list = await loadComicChallengeEntries(challengeId, isDemoMode);
					setEntriesByChallenge((prev) => ({
						...prev,
						[challengeId]: list
					}));
				}
			})
		]
	});
};
export { ComicsStudioView };

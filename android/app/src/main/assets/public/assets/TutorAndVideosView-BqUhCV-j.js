import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $n as Check, B as SlidersHorizontal, Cn as FileText, D as TriangleAlert, Et as Minimize2, Ft as Maximize2, In as Copy, Kn as CircleQuestionMark, L as Square, Mr as require_react, Nn as Download, Ot as Mic, Q as Search, S as Upload, Z as Send, _ as VolumeX, cn as Globe, dt as Pencil, fr as Bot, gn as FolderOpen, ht as Paperclip, it as RefreshCw, jt as MessageSquarePlus, k as Trash2, kt as MicOff, l as require_jsx_runtime, mr as BookmarkPlus, nr as Camera, p as X, q as ShieldCheck, tt as RotateCw, ut as Pin, v as Volume2, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { I as applyPitchPreservation, L as connectStudioVocalEnhancer, N as ViggiMascot, P as STUDIO_AI_VOICES, R as fetchStudioTtsEntry, V as selectNaturalBrowserVoice, _t as setSavedAiEngine, gt as recordDevicePhotosSent, mt as getSavedAiEngine, pt as getDevicePhotosSentToday, vt as streamAiTutor, yt as getTranslations, z as getStudioVoiceOption } from "./index-5vbXhW2x.js";
import "./vendor-firebase-DHUIBZzk.js";
import "./firebase-C_T8Wmhd.js";
import { t as AiEngineSelector } from "./AiEngineSelector-BTZOXLNG.js";
import { t as VoiceReadAloudBar } from "./VoiceReadAloudBar-DiAGEIjW.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import "./StudioVideoCanvas-jWnCml7x.js";
// src/lib/videoEngagementService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
// src/components/video/VideoReviewPanel.tsx
var import_jsx_runtime = require_jsx_runtime();
// src/components/views/TutorAndVideosView.tsx
var NEW_SESSION_ID = "__NEW_SESSION__";
var PERMISSIONS_STORAGE_KEY = "study_sphere_companion_permissions_v1";
var ASKED_QUESTIONS_STORAGE_PREFIX = "study_sphere_asked_questions_v1_";
function loadSavedAskedQuestions(uid) {
	try {
		const raw = window.localStorage.getItem(`${ASKED_QUESTIONS_STORAGE_PREFIX}${uid}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
var DISMISSED_QUESTIONS_STORAGE_PREFIX = "study_sphere_dismissed_questions_v1_";
function loadDismissedQuestionKeys(uid) {
	try {
		const raw = window.localStorage.getItem(`${DISMISSED_QUESTIONS_STORAGE_PREFIX}${uid}`);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
function saveDismissedQuestionKeys(uid, keys) {
	try {
		window.localStorage.setItem(`${DISMISSED_QUESTIONS_STORAGE_PREFIX}${uid}`, JSON.stringify(keys));
	} catch {}
}
function saveAskedQuestionsList(uid, items) {
	try {
		window.localStorage.setItem(`${ASKED_QUESTIONS_STORAGE_PREFIX}${uid}`, JSON.stringify(items.slice(0, 150)));
	} catch {}
}
function formatQuestionTime(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return d.toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	});
}
var SPEECH_LANG_MAP = {
	English: "en-IN",
	Hindi: "hi-IN",
	Telugu: "te-IN",
	Tamil: "ta-IN",
	Kannada: "kn-IN",
	Marathi: "mr-IN",
	Bengali: "bn-IN",
	Gujarati: "gu-IN",
	Malayalam: "ml-IN",
	Punjabi: "pa-IN",
	Odia: "or-IN"
};
function loadSavedPermissions() {
	try {
		const raw = window.localStorage.getItem(PERMISSIONS_STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			return {
				camera: parsed.camera === "granted" || parsed.camera === "denied" ? parsed.camera : "unset",
				files: parsed.files === "granted" || parsed.files === "denied" ? parsed.files : "unset",
				microphone: parsed.microphone === "granted" || parsed.microphone === "denied" ? parsed.microphone : "unset"
			};
		}
	} catch {}
	return {
		camera: "unset",
		files: "unset",
		microphone: "unset"
	};
}
function savePermissionsState(next) {
	try {
		window.localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(next));
	} catch {}
}
function formatByteSize(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / 1048576).toFixed(1)} MB`;
}
async function compressQuestionImageFile(file) {
	const dataUrl = await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(/* @__PURE__ */ new Error(`Unable to read "${file.name}".`));
		reader.readAsDataURL(file);
	});
	if (file.type === "application/pdf") {
		if (file.size > 2621440) throw new Error(`"${file.name}" exceeds the 2.5MB PDF limit.`);
		const base64 = dataUrl.split(",")[1] || "";
		return {
			id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			name: file.name,
			mimeType: "application/pdf",
			data: base64,
			sizeLabel: formatByteSize(file.size)
		};
	}
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
			const w = Math.max(1, Math.round(img.width * scale));
			const h = Math.max(1, Math.round(img.height * scale));
			const canvas = document.createElement("canvas");
			canvas.width = w;
			canvas.height = h;
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				reject(/* @__PURE__ */ new Error("Image canvas unavailable in this browser."));
				return;
			}
			ctx.drawImage(img, 0, 0, w, h);
			const outUrl = canvas.toDataURL("image/jpeg", .85);
			const base64 = outUrl.split(",")[1] || "";
			const approxBytes = Math.round(base64.length * 3 / 4);
			resolve({
				id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				name: file.name || `question-${Date.now()}.jpg`,
				mimeType: "image/jpeg",
				data: base64,
				previewUrl: outUrl,
				sizeLabel: formatByteSize(approxBytes)
			});
		};
		img.onerror = () => reject(/* @__PURE__ */ new Error(`Could not load "${file.name}" as an image.`));
		img.src = dataUrl;
	});
}
function cleanSpeechText(raw) {
	return raw.replace(/\$\$?/g, "").replace(/\\(?:text|mathrm|textbf|mathbf)\{([^}]*)\}/g, "$1").replace(/\\(?:d|t)?frac\{([^}]+)\}\{([^}]+)\}/g, "$1 over $2").replace(/\\sqrt\{([^}]+)\}/g, "square root of $1").replace(/\\pm\b/g, "plus or minus").replace(/[#*_`>]/g, " ").replace(/\s+/g, " ").trim();
}
var TutorView = ({ profile, sessions, prefillPrompt, onSaveSession, onSaveToNotes, onCaptureMistake }) => {
	const [activeSessionId, setActiveSessionId] = (0, import_react.useState)(NEW_SESSION_ID);
	const [mobilePane, setMobilePane] = (0, import_react.useState)("chat");
	const [localFallbackSession, setLocalFallbackSession] = (0, import_react.useState)(null);
	const [subject, setSubject] = (0, import_react.useState)(prefillPrompt?.subject || "General Studies");
	const [mode, setMode] = (0, import_react.useState)("explain");
	const [teachingStyle, setTeachingStyle] = (0, import_react.useState)("adaptive");
	const [agentRole, setAgentRole] = (0, import_react.useState)("auto");
	const [explainLevel, setExplainLevel] = (0, import_react.useState)("standard");
	const [simpleEnglish, setSimpleEnglish] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("ss_simple_english") === "true";
		} catch {
			return false;
		}
	});
	const [input, setInput] = (0, import_react.useState)(prefillPrompt?.prompt || "");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [pendingText, setPendingText] = (0, import_react.useState)(null);
	const [streamingReply, setStreamingReply] = (0, import_react.useState)("");
	const chatScrollRef = (0, import_react.useRef)(null);
	const tutorAbortRef = (0, import_react.useRef)(null);
	const [lastFailedPayload, setLastFailedPayload] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(null);
	const [localAskedQuestions, setLocalAskedQuestions] = (0, import_react.useState)(() => loadSavedAskedQuestions(profile.uid));
	const [askedFilter, setAskedFilter] = (0, import_react.useState)("");
	const [dismissedQuestionKeys, setDismissedQuestionKeys] = (0, import_react.useState)(() => loadDismissedQuestionKeys(profile.uid));
	const chatMetaKey = `ss_chat_meta_v1_${profile.uid}`;
	const [isFullscreenChat, setIsFullscreenChat] = (0, import_react.useState)(false);
	const [chatSearchQuery, setChatSearchQuery] = (0, import_react.useState)("");
	const [chatSubjectFilter, setChatSubjectFilter] = (0, import_react.useState)("All");
	const [chatMeta, setChatMeta] = (0, import_react.useState)(() => {
		try {
			const raw = JSON.parse(window.localStorage.getItem(`ss_chat_meta_v1_${profile.uid}`) || "{}");
			return {
				pinned: raw?.pinned && typeof raw.pinned === "object" ? raw.pinned : {},
				titles: raw?.titles && typeof raw.titles === "object" ? raw.titles : {},
				hidden: raw?.hidden && typeof raw.hidden === "object" ? raw.hidden : {}
			};
		} catch {
			return {
				pinned: {},
				titles: {},
				hidden: {}
			};
		}
	});
	const [renamingSessionId, setRenamingSessionId] = (0, import_react.useState)(null);
	const [renameDraft, setRenameDraft] = (0, import_react.useState)("");
	const [confirmDeleteSessionId, setConfirmDeleteSessionId] = (0, import_react.useState)(null);
	const [copiedMsgIdx, setCopiedMsgIdx] = (0, import_react.useState)(null);
	const persistChatMeta = (next) => {
		setChatMeta(next);
		try {
			window.localStorage.setItem(chatMetaKey, JSON.stringify(next));
		} catch {}
	};
	const [attachments, setAttachments] = (0, import_react.useState)([]);
	const [messagePreviews, setMessagePreviews] = (0, import_react.useState)({});
	const [dragActive, setDragActive] = (0, import_react.useState)(false);
	const fileInputRef = (0, import_react.useRef)(null);
	const cameraFileFallbackRef = (0, import_react.useRef)(null);
	const [permissions, setPermissions] = (0, import_react.useState)(() => loadSavedPermissions());
	const [permissionModal, setPermissionModal] = (0, import_react.useState)(null);
	const [showPermissionsPanel, setShowPermissionsPanel] = (0, import_react.useState)(false);
	const [chatSettingsOpen, setChatSettingsOpen] = (0, import_react.useState)(false);
	const [cameraOpen, setCameraOpen] = (0, import_react.useState)(false);
	const [cameraFacing, setCameraFacing] = (0, import_react.useState)("environment");
	const [cameraError, setCameraError] = (0, import_react.useState)(null);
	const [capturedSnap, setCapturedSnap] = (0, import_react.useState)(null);
	const videoRef = (0, import_react.useRef)(null);
	const cameraStreamRef = (0, import_react.useRef)(null);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [voiceTranscript, setVoiceTranscript] = (0, import_react.useState)("");
	const [autoSendVoice, setAutoSendVoice] = (0, import_react.useState)(false);
	const [autoSpeakReplies, setAutoSpeakReplies] = (0, import_react.useState)(false);
	const [speakingMessageIdx, setSpeakingMessageIdx] = (0, import_react.useState)(null);
	const [tutorVoice, setTutorVoice] = (0, import_react.useState)("Puck");
	const recognitionRef = (0, import_react.useRef)(null);
	const audioRef = (0, import_react.useRef)(null);
	const t = getTranslations(profile.preferredLanguage);
	(0, import_react.useEffect)(() => {
		setLocalAskedQuestions(loadSavedAskedQuestions(profile.uid));
		setDismissedQuestionKeys(loadDismissedQuestionKeys(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		if (prefillPrompt?.prompt) {
			setActiveSessionId(NEW_SESSION_ID);
			setSubject(prefillPrompt.subject || "General Studies");
			setInput(prefillPrompt.prompt);
		}
	}, [prefillPrompt]);
	const stopCameraStream = (0, import_react.useCallback)(() => {
		if (cameraStreamRef.current) {
			cameraStreamRef.current.getTracks().forEach((track) => track.stop());
			cameraStreamRef.current = null;
		}
		if (videoRef.current) videoRef.current.srcObject = null;
	}, []);
	const stopVoiceListening = (0, import_react.useCallback)(() => {
		try {
			recognitionRef.current?.stop();
		} catch {}
		recognitionRef.current = null;
		setListening(false);
	}, []);
	const stopPlayback = (0, import_react.useCallback)(() => {
		if (audioRef.current) {
			audioRef.current.pause();
			audioRef.current = null;
		}
		if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		setSpeakingMessageIdx(null);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			tutorAbortRef.current?.abort();
			stopCameraStream();
			stopVoiceListening();
			stopPlayback();
		};
	}, [
		stopCameraStream,
		stopVoiceListening,
		stopPlayback
	]);
	const activeSession = activeSessionId === NEW_SESSION_ID ? void 0 : sessions.find((s) => s.id === activeSessionId) || (localFallbackSession?.id === activeSessionId ? localFallbackSession : void 0);
	const handleNewChat = (0, import_react.useCallback)(() => {
		tutorAbortRef.current?.abort();
		tutorAbortRef.current = null;
		setActiveSessionId(NEW_SESSION_ID);
		setLocalFallbackSession(null);
		setInput("");
		setAttachments([]);
		setErrorMsg(null);
		setLastFailedPayload(null);
	}, []);
	const handleStopGenerating = (0, import_react.useCallback)(() => {
		tutorAbortRef.current?.abort();
	}, []);
	const showTempNotice = (0, import_react.useCallback)((msg) => {
		setSavedNotice(msg);
		window.setTimeout(() => setSavedNotice(null), 4500);
	}, []);
	const updatePermission = (type, value) => {
		setPermissions((prev) => {
			const next = {
				...prev,
				[type]: value
			};
			savePermissionsState(next);
			return next;
		});
	};
	const requestWithPermission = (type, action) => {
		if (permissions[type] === "granted") {
			action();
			return;
		}
		setPermissionModal({
			type,
			onAllow: action
		});
	};
	const addIncomingFiles = (0, import_react.useCallback)(async (fileList) => {
		setErrorMsg(null);
		const incoming = Array.from(fileList);
		if (incoming.length === 0) return;
		const remainingSlots = Math.max(0, 6 - attachments.length);
		if (remainingSlots === 0) {
			setErrorMsg("You can attach up to 6 photos or PDFs per question (20+ photos/day free). Remove one to add another.");
			return;
		}
		const accepted = [];
		const importedTextBlocks = [];
		const warnings = [];
		for (const file of incoming) {
			const lowerName = file.name.toLowerCase();
			const isTextLike = file.type.startsWith("text/") || file.type === "application/json" || /\.(txt|md|csv|json)$/.test(lowerName);
			if (/\.(doc|docx)$/.test(lowerName) || file.type === "application/msword" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
				warnings.push(`"${file.name}" is a binary Word document (.doc/.docx). Please export it as PDF or paste its text into the chat box.`);
				continue;
			}
			if (isTextLike) {
				try {
					const rawText = (await file.text()).trim();
					if (!rawText) {
						warnings.push(`"${file.name}" is empty.`);
						continue;
					}
					const capped = rawText.length > 6e3 ? `${rawText.slice(0, 6e3)}\n...(truncated)` : rawText;
					importedTextBlocks.push(`[Attached ${file.name}]\n${capped}`);
				} catch {
					warnings.push(`Could not read text from "${file.name}".`);
				}
				continue;
			}
			if (accepted.length >= remainingSlots) {
				warnings.push(`Only up to 6 image/PDF attachments fit per message. "${file.name}" was skipped.`);
				continue;
			}
			if (![
				"image/jpeg",
				"image/png",
				"image/webp",
				"application/pdf"
			].includes(file.type)) {
				warnings.push(`"${file.name}" is not supported. Use JPEG, PNG, WebP, PDF, or text files (.txt, .md, .csv, .json).`);
				continue;
			}
			try {
				const processed = await compressQuestionImageFile(file);
				accepted.push(processed);
			} catch (err) {
				warnings.push(err instanceof Error ? err.message : `Could not process "${file.name}".`);
			}
		}
		if (importedTextBlocks.length > 0) setInput((prev) => [prev.trim(), ...importedTextBlocks].filter(Boolean).join("\n\n"));
		if (accepted.length > 0) setAttachments((prev) => [...prev, ...accepted].slice(0, 6));
		if (warnings.length > 0) setErrorMsg(warnings.join(" "));
		if (accepted.length > 0 || importedTextBlocks.length > 0) {
			const parts = [];
			if (accepted.length > 0) parts.push(`${accepted.length} ${accepted.length === 1 ? "image/PDF" : "images/PDFs"}`);
			if (importedTextBlocks.length > 0) parts.push(`${importedTextBlocks.length} text ${importedTextBlocks.length === 1 ? "file" : "files"} inserted into prompt`);
			showTempNotice(`Ready: ${parts.join(" and ")}. Type your doubt or tap Send.`);
		}
	}, [attachments.length, showTempNotice]);
	const launchFileExplorer = async () => {
		const winWithPicker = window;
		if (typeof winWithPicker.showOpenFilePicker === "function") try {
			const handles = await winWithPicker.showOpenFilePicker({
				multiple: true,
				types: [{
					description: "Question Photos & PDFs",
					accept: {
						"image/*": [
							".png",
							".jpg",
							".jpeg",
							".webp"
						],
						"application/pdf": [".pdf"]
					}
				}]
			});
			const files = await Promise.all(handles.map((h) => h.getFile()));
			await addIncomingFiles(files);
			return;
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") return;
		}
		fileInputRef.current?.click();
	};
	const startCameraPreview = (0, import_react.useCallback)(async (facing) => {
		stopCameraStream();
		setCameraError(null);
		setCapturedSnap(null);
		if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
			setCameraError("Live camera streaming is not supported in this browser. Use \"Choose Photo from Camera/Device\" below.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: facing },
					width: { ideal: 1280 },
					height: { ideal: 720 }
				},
				audio: false
			});
			cameraStreamRef.current = stream;
			if (videoRef.current) {
				videoRef.current.srcObject = stream;
				await videoRef.current.play().catch(() => void 0);
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : "";
			if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied") || msg.toLowerCase().includes("notallowed")) setCameraError("Camera permission was blocked by the browser. Allow camera access in site settings or use \"Choose Photo from Camera/Device\" below.");
			else setCameraError("Could not access live camera on this device. You can capture or pick a photo directly using the button below.");
		}
	}, [stopCameraStream]);
	const openCameraModal = () => {
		setCameraOpen(true);
		startCameraPreview(cameraFacing);
	};
	const closeCameraModal = () => {
		stopCameraStream();
		setCameraOpen(false);
		setCapturedSnap(null);
		setCameraError(null);
	};
	const captureFromVideo = () => {
		const video = videoRef.current;
		if (!video || video.videoWidth === 0) {
			setCameraError("Camera preview is still loading. Wait a second and try again.");
			return;
		}
		const scale = Math.min(1, 1400 / Math.max(video.videoWidth, video.videoHeight));
		const w = Math.max(1, Math.round(video.videoWidth * scale));
		const h = Math.max(1, Math.round(video.videoHeight * scale));
		const canvas = document.createElement("canvas");
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.drawImage(video, 0, 0, w, h);
		const outUrl = canvas.toDataURL("image/jpeg", .86);
		const base64 = outUrl.split(",")[1] || "";
		const approxBytes = Math.round(base64.length * 3 / 4);
		setCapturedSnap({
			id: `cam_${Date.now()}`,
			name: `camera-question-${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 5).replace(":", "")}.jpg`,
			mimeType: "image/jpeg",
			data: base64,
			previewUrl: outUrl,
			sizeLabel: formatByteSize(approxBytes)
		});
	};
	const confirmCapturedSnap = () => {
		if (!capturedSnap) return;
		if (attachments.length >= 6) {
			setErrorMsg("Maximum 6 question attachments per message reached. Remove one before adding another.");
			closeCameraModal();
			return;
		}
		setAttachments((prev) => [...prev, capturedSnap].slice(0, 6));
		showTempNotice("Question photo attached! Ask anything about it or tap Send.");
		closeCameraModal();
	};
	const handleSend = (0, import_react.useCallback)(async (customText, overrideAttachments) => {
		const currentAtts = overrideAttachments ?? attachments;
		const typedText = (customText ?? input).trim();
		if (!typedText && currentAtts.length === 0 || sending) return;
		const effectiveText = typedText || "Please read the attached question photo/file and explain the solution step-by-step.";
		setErrorMsg(null);
		setLastFailedPayload(null);
		setStreamingReply("");
		setPendingText(currentAtts.length > 0 ? `${effectiveText} (${currentAtts.length} ${currentAtts.length === 1 ? "file" : "files"} attached)` : effectiveText);
		setSending(true);
		const nowIso = (/* @__PURE__ */ new Date()).toISOString();
		const targetSessionId = activeSession?.id || `tutor_${Date.now()}`;
		const attNames = currentAtts.map((a) => a.name);
		const askedEntry = {
			id: `aq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			question: effectiveText,
			subject,
			timestamp: nowIso,
			sessionId: targetSessionId,
			...attNames.length > 0 ? { attachmentNames: attNames } : {}
		};
		setLocalAskedQuestions((prev) => {
			const next = [askedEntry, ...prev].slice(0, 150);
			saveAskedQuestionsList(profile.uid, next);
			return next;
		});
		const userMsg = {
			role: "user",
			text: effectiveText,
			timestamp: nowIso,
			...currentAtts.length > 0 ? { attachments: currentAtts.map((a) => ({
				name: a.name,
				mimeType: a.mimeType
			})) } : {}
		};
		const previewList = currentAtts.map((a) => a.previewUrl).filter((u) => Boolean(u));
		if (previewList.length > 0) setMessagePreviews((prev) => ({
			...prev,
			[nowIso]: previewList
		}));
		const existingHistory = activeSession?.messages || [];
		tutorAbortRef.current?.abort();
		const abortController = new AbortController();
		tutorAbortRef.current = abortController;
		try {
			const data = await streamAiTutor({
				message: typedText,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject,
				mode,
				teachingStyle,
				agentRole,
				explainLevel,
				simpleEnglish,
				favoriteFilmIndustry: profile.favoriteFilmIndustry,
				favoriteMovieCharacter: profile.favoriteMovieCharacter,
				history: existingHistory.slice(-8).map((m) => ({
					role: m.role,
					text: m.text
				})),
				attachments: currentAtts.map((a) => ({
					mimeType: a.mimeType,
					data: a.data,
					name: a.name
				}))
			}, (partialText) => {
				setStreamingReply(partialText);
				if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
			}, { signal: abortController.signal });
			if (currentAtts.length > 0) recordDevicePhotosSent(currentAtts.length);
			const modelMsg = {
				role: "model",
				text: data.reply,
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			};
			const isNew = !activeSession;
			const sessionTitle = typedText.slice(0, 60) || (currentAtts[0]?.name ? `Photo Question: ${currentAtts[0].name.slice(0, 40)}` : "Study Doubt");
			const updatedSession = activeSession ? {
				...activeSession,
				subject,
				messages: [
					...activeSession.messages,
					userMsg,
					modelMsg
				]
			} : {
				id: targetSessionId,
				uid: profile.uid,
				title: sessionTitle,
				subject,
				messages: [userMsg, modelMsg]
			};
			setLocalFallbackSession(updatedSession);
			setActiveSessionId(updatedSession.id);
			if (!customText) setInput("");
			if (!overrideAttachments) setAttachments([]);
			if (autoSpeakReplies && data.reply) handleReadReplyAloud(data.reply, updatedSession.messages.length - 1);
			try {
				await onSaveSession(updatedSession, isNew);
			} catch {
				showTempNotice("Reply ready! Cloud history sync is offline right now, so this chat is visible locally.");
			}
		} catch (err) {
			const errMessage = err instanceof Error ? err.message : "Network error reaching AI Study Companion.";
			if (errMessage !== "Generation stopped.") {
				setLastFailedPayload({
					text: typedText,
					attachments: currentAtts
				});
				setErrorMsg(errMessage);
			} else showTempNotice("Response stopped.");
		} finally {
			if (tutorAbortRef.current === abortController) tutorAbortRef.current = null;
			setPendingText(null);
			setStreamingReply("");
			setSending(false);
		}
	}, [
		activeSession,
		agentRole,
		attachments,
		input,
		mode,
		onSaveSession,
		profile.board,
		profile.classLevel,
		profile.preferredLanguage,
		profile.uid,
		sending,
		showTempNotice,
		subject,
		teachingStyle
	]);
	const handleReadReplyAloud = (0, import_react.useCallback)(async (text, msgIdx) => {
		if (speakingMessageIdx === msgIdx) {
			stopPlayback();
			return;
		}
		stopPlayback();
		setSpeakingMessageIdx(msgIdx);
		const clean = cleanSpeechText(text).slice(0, 950);
		if (!clean) {
			setSpeakingMessageIdx(null);
			return;
		}
		try {
			const ttsEntry = await fetchStudioTtsEntry(clean, profile.preferredLanguage, 12e3, tutorVoice);
			if (ttsEntry) {
				const audio = new Audio(ttsEntry.blobUrl);
				applyPitchPreservation(audio);
				const detach = connectStudioVocalEnhancer(audio);
				audioRef.current = audio;
				audio.onended = () => {
					detach();
					setSpeakingMessageIdx(null);
				};
				audio.onerror = () => {
					detach();
					setSpeakingMessageIdx(null);
				};
				await audio.play();
				return;
			}
		} catch {}
		if ("speechSynthesis" in window) {
			const targetLang = SPEECH_LANG_MAP[profile.preferredLanguage] || "en-IN";
			const utter = new SpeechSynthesisUtterance(clean);
			utter.lang = targetLang;
			utter.rate = .92;
			utter.pitch = getStudioVoiceOption(tutorVoice).pitchHint;
			const voices = window.speechSynthesis.getVoices?.() || [];
			const bestVoice = selectNaturalBrowserVoice(voices, targetLang, tutorVoice);
			if (bestVoice) utter.voice = bestVoice;
			utter.onend = () => setSpeakingMessageIdx(null);
			utter.onerror = () => setSpeakingMessageIdx(null);
			window.speechSynthesis.speak(utter);
		} else setSpeakingMessageIdx(null);
	}, [
		profile.preferredLanguage,
		speakingMessageIdx,
		stopPlayback,
		tutorVoice
	]);
	const processSpokenVoice = (0, import_react.useCallback)((spokenRaw) => {
		const spoken = spokenRaw.trim();
		if (!spoken) return;
		const lower = spoken.toLowerCase().replace(/[.!?]+$/, "").trim();
		if (/^(take photo|open camera|capture photo|click photo|camera)$/.test(lower)) {
			showTempNotice("Voice command: Opening Camera...");
			requestWithPermission("camera", openCameraModal);
			return;
		}
		if (/^(upload file|open files|browse files|choose file|upload photo|files)$/.test(lower)) {
			showTempNotice("Voice command: Opening File Explorer...");
			requestWithPermission("files", () => void launchFileExplorer());
			return;
		}
		if (/^(send|send question|ask now|submit question)$/.test(lower)) {
			showTempNotice("Voice command: Sending question...");
			handleSend();
			return;
		}
		if (/^(clear|clear text|clear all|reset input)$/.test(lower)) {
			setInput("");
			setAttachments([]);
			showTempNotice("Voice command: Cleared input.");
			return;
		}
		if (/^(new chat|new session|start new chat)$/.test(lower)) {
			handleNewChat();
			showTempNotice("Voice command: Started a new private session.");
			return;
		}
		if (/^(read answer|read reply|speak answer|read aloud)$/.test(lower)) {
			const msgs = activeSession?.messages || [];
			for (let idx = msgs.length - 1; idx >= 0; idx--) if (msgs[idx].role === "model") {
				showTempNotice("Voice command: Reading latest answer aloud...");
				handleReadReplyAloud(msgs[idx].text, idx);
				return;
			}
			showTempNotice("No AI reply to read yet.");
			return;
		}
		if (/^(stop reading|stop audio|be quiet|mute)$/.test(lower)) {
			stopPlayback();
			return;
		}
		const sendSuffix = spoken.match(/^(.*?)[,\s]+(send|ask now)$/i);
		if (sendSuffix && sendSuffix[1].trim().length > 3) {
			const cleanQuery = sendSuffix[1].trim();
			setInput(cleanQuery);
			handleSend(cleanQuery);
			return;
		}
		const nextText = input.trim() ? `${input.trim()} ${spoken}` : spoken;
		setInput(nextText);
		if (autoSendVoice) handleSend(nextText);
		else showTempNotice("Voice captured! Say \"Send\" or tap Send.");
	}, [
		activeSession,
		autoSendVoice,
		handleNewChat,
		handleReadReplyAloud,
		handleSend,
		input,
		permissions,
		showTempNotice,
		stopPlayback
	]);
	const startVoiceCommand = async () => {
		if (listening) {
			stopVoiceListening();
			return;
		}
		setErrorMsg(null);
		setVoiceTranscript("");
		const winSpeech = window;
		const SpeechRec = winSpeech.SpeechRecognition || winSpeech.webkitSpeechRecognition;
		if (!SpeechRec) {
			setErrorMsg("Voice commands use browser speech recognition, which is unavailable in this browser. Try Chrome or Edge.");
			return;
		}
		if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) try {
			(await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((tr) => tr.stop());
		} catch {
			setErrorMsg("Microphone permission was denied. Allow microphone access in your browser settings to use Voice Commands.");
			return;
		}
		try {
			const rec = new SpeechRec();
			rec.lang = SPEECH_LANG_MAP[profile.preferredLanguage] || "en-IN";
			rec.continuous = false;
			rec.interimResults = true;
			let finalCaptured = "";
			rec.onresult = (event) => {
				let interim = "";
				for (let i = event.resultIndex; i < event.results.length; i++) {
					const piece = event.results[i][0]?.transcript || "";
					if (event.results[i].isFinal) finalCaptured += `${piece} `;
					else interim += piece;
				}
				setVoiceTranscript((finalCaptured + interim).trim());
			};
			rec.onerror = (ev) => {
				setListening(false);
				recognitionRef.current = null;
				if (ev.error === "not-allowed" || ev.error === "service-not-allowed") setErrorMsg("Microphone permission blocked. Please allow microphone access to use Voice Commands.");
				else if (ev.error && ev.error !== "no-speech" && ev.error !== "aborted") setErrorMsg(`Voice input paused (${ev.error}). Tap Voice Command to try again.`);
			};
			rec.onend = () => {
				setListening(false);
				recognitionRef.current = null;
				const spoken = finalCaptured.trim();
				setVoiceTranscript("");
				if (spoken) processSpokenVoice(spoken);
			};
			recognitionRef.current = rec;
			setListening(true);
			rec.start();
		} catch {
			setListening(false);
			setErrorMsg("Unable to start microphone voice recognition.");
		}
	};
	const handleSaveReplyToNotes = async (text) => {
		setErrorMsg(null);
		try {
			await onSaveToNotes({
				id: `note_${Date.now()}`,
				uid: profile.uid,
				title: subject !== "General Studies" ? `${subject} Companion Note` : "AI Companion Note",
				subject,
				type: mode === "summary" ? "summary" : "note",
				content: text
			});
			showTempNotice("Saved explanation to My Notes.");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to save note.");
		}
	};
	const handleSaveReplyToMistake = async (questionText, explanationText) => {
		if (!onCaptureMistake) return;
		setErrorMsg(null);
		try {
			const nowMs = Date.now();
			await onCaptureMistake({
				id: `mv_tutor_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
				uid: profile.uid,
				subject: subject || "General Studies",
				chapter: "AI Study Companion",
				source: "studio_quiz",
				errorCategory: "conceptual",
				questionPrompt: (questionText || "AI Tutor doubt").slice(0, 500),
				studentAnswer: "Asked for clarification in AI Chat",
				correctAnswer: explanationText.slice(0, 900),
				explanation: "Saved from AI Study Companion for focused revision.",
				mistakeCount: 1,
				clearedCount: 0,
				status: "active",
				createdAtMs: nowMs,
				updatedAtMs: nowMs
			});
			showTempNotice("Saved to your Mistake Notebook for revision.");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to save to Mistake Notebook.");
		}
	};
	const allAskedQuestions = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const item of localAskedQuestions) {
			const dedupeKey = `${item.timestamp}|${item.question.trim().toLowerCase()}`;
			if (!dismissedQuestionKeys[dedupeKey] && !dismissedQuestionKeys[item.id]) map.set(dedupeKey, item);
		}
		const allSessions = localFallbackSession ? [localFallbackSession, ...sessions.filter((s) => s.id !== localFallbackSession.id)] : sessions;
		for (const s of allSessions) for (let mIdx = 0; mIdx < (s.messages || []).length; mIdx++) {
			const msg = s.messages[mIdx];
			if (msg.role !== "user" || !msg.text?.trim()) continue;
			const dedupeKey = `${msg.timestamp}|${msg.text.trim().toLowerCase()}`;
			if (dismissedQuestionKeys[dedupeKey]) continue;
			if (!map.has(dedupeKey)) map.set(dedupeKey, {
				id: `${s.id}_u_${mIdx}`,
				question: msg.text,
				subject: s.subject || subject,
				timestamp: msg.timestamp,
				sessionId: s.id,
				...msg.attachments?.length ? { attachmentNames: msg.attachments.map((a) => a.name) } : {}
			});
		}
		return Array.from(map.values()).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
	}, [
		dismissedQuestionKeys,
		localAskedQuestions,
		localFallbackSession,
		sessions,
		subject
	]);
	const filteredAskedQuestions = (0, import_react.useMemo)(() => {
		const q = askedFilter.trim().toLowerCase();
		if (!q) return allAskedQuestions;
		return allAskedQuestions.filter((item) => item.question.toLowerCase().includes(q) || (item.attachmentNames || []).some((n) => n.toLowerCase().includes(q)));
	}, [allAskedQuestions, askedFilter]);
	const handleRemoveAskedQuestion = (entry) => {
		const dedupeKey = `${entry.timestamp}|${entry.question.trim().toLowerCase()}`;
		setDismissedQuestionKeys((prev) => {
			const next = {
				...prev,
				[dedupeKey]: true,
				[entry.id]: true
			};
			saveDismissedQuestionKeys(profile.uid, next);
			return next;
		});
		setLocalAskedQuestions((prev) => {
			const next = prev.filter((item) => item.id !== entry.id && `${item.timestamp}|${item.question.trim().toLowerCase()}` !== dedupeKey);
			saveAskedQuestionsList(profile.uid, next);
			return next;
		});
	};
	const quickPrompts = [
		{
			label: "Explain Step-by-Step",
			mode: "explain",
			prompt: `Explain a key Class ${profile.classLevel} topic step-by-step in simple everyday words with a worked example.`
		},
		{
			label: "Formula & Memory Trick",
			mode: "mnemonic",
			prompt: `Give me the must-know formulas, shortcuts, and a fun memory trick for my Class ${profile.classLevel} (${profile.board}) syllabus.`
		},
		{
			label: "30s Exam Recap",
			mode: "summary",
			prompt: `Give me a 30-second high-yield exam cheat sheet and common mistake warnings for Class ${profile.classLevel} (${profile.board}).`
		},
		{
			label: "Create Flashcards",
			mode: "flashcards",
			prompt: `Create 5 active-recall Q&A flashcards for Class ${profile.classLevel} (${profile.board}) revision.`
		},
		{
			label: "Practice Questions",
			mode: "practice",
			prompt: `Give me 3 clear practice questions for Class ${profile.classLevel} (${profile.board}) and wait for my attempt before revealing full answers.`
		}
	];
	const followUpSuggestions = [
		{
			label: "Give 1 real example",
			prompt: "Give me 1 short real-life or numerical example for this."
		},
		{
			label: "Explain even simpler",
			prompt: "Re-explain this in 3 super simple beginner sentences."
		},
		{
			label: "Quiz me with 1 MCQ",
			prompt: "Ask me 1 quick board-style MCQ to test if I understood this, and wait for my answer."
		}
	];
	const permissionMeta = {
		camera: {
			title: "Allow Camera Permission",
			desc: "Study Sphere needs access to your camera so you can take photos of textbook questions, equations, or handwritten notes for instant step-by-step help.",
			buttonLabel: "Allow Camera & Take Photo",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-6 h-6 text-sky-400" })
		},
		files: {
			title: "Allow File Explorer Access",
			desc: "Study Sphere needs permission to browse your device files so you can upload saved photos, screenshots, or PDF question sheets.",
			buttonLabel: "Allow Files & Explore",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "w-6 h-6 text-indigo-400" })
		},
		microphone: {
			title: "Allow Microphone & Voice Commands",
			desc: "Study Sphere needs microphone access so you can speak your doubts aloud and control actions with voice commands (\"Take photo\", \"Upload file\", \"Send\", \"Read answer\").",
			buttonLabel: "Allow Microphone & Listen",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-6 h-6 text-emerald-400" })
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileInputRef,
				type: "file",
				accept: "image/jpeg,image/png,image/webp,application/pdf,text/plain,text/markdown,.txt,.md,.csv,.json,.doc,.docx",
				multiple: true,
				className: "hidden",
				onChange: (e) => {
					if (e.target.files) {
						addIncomingFiles(e.target.files);
						e.target.value = "";
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: cameraFileFallbackRef,
				type: "file",
				accept: "image/*",
				capture: "environment",
				className: "hidden",
				onChange: (e) => {
					if (e.target.files && e.target.files.length > 0) {
						addIncomingFiles(e.target.files);
						e.target.value = "";
						closeCameraModal();
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800/70",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-slate-950 border border-sky-400/40 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViggiMascot, {
							mood: sending ? "sprint" : "guiding",
							size: 38,
							talking: speakingMessageIdx !== null
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate",
							children: [t.sections.tutorTitle, " · Viggi AI"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate",
							children: [
								t.classLabel,
								" ",
								profile.classLevel,
								" · ",
								profile.board,
								" · ",
								profile.preferredLanguage
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 shrink-0 relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setChatSettingsOpen((v) => !v),
								"aria-expanded": chatSettingsOpen,
								className: `min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${chatSettingsOpen || autoSpeakReplies || showPermissionsPanel ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Options" })]
							}), chatSettingsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl p-3 z-40 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (autoSpeakReplies) stopPlayback();
											setAutoSpeakReplies((v) => !v);
										},
										className: `w-full min-h-[36px] flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${autoSpeakReplies ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-2",
											children: [autoSpeakReplies ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5" }), "Auto-Speak Replies"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] opacity-80",
											children: autoSpeakReplies ? "On" : "Off"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400",
											children: "Read-Aloud Voice"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Tutor read-aloud AI voice",
											value: tutorVoice,
											onChange: (e) => setTutorVoice(e.target.value),
											className: "w-full min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
											children: STUDIO_AI_VOICES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: v.id,
												children: v.label
											}, v.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setShowPermissionsPanel((p) => !p);
											setChatSettingsOpen(false);
										},
										className: "w-full min-h-[36px] flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-500" }), "Device Permissions"]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsFullscreenChat((f) => !f),
							className: "min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 whitespace-nowrap",
							children: [isFullscreenChat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: isFullscreenChat ? "Exit Full" : "Full Screen"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleNewChat,
							className: "min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl ss-btn-primary text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Chat" })]
						})
					]
				})]
			}),
			showPermissionsPanel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-500" }), "Study Companion Device Permissions"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowPermissionsPanel(false),
						className: "text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer",
						children: "Close"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs",
					children: [
						{
							key: "camera",
							label: "Camera (Take Photos)",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 text-sky-400" })
						},
						{
							key: "files",
							label: "Device Files (Upload Pics/PDF)",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "w-3.5 h-3.5 text-indigo-400" })
						},
						{
							key: "microphone",
							label: "Microphone (Voice Commands)",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5 text-emerald-400" })
						}
					].map((item) => {
						const granted = permissions[item.key] === "granted";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200",
								children: [item.icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => updatePermission(item.key, granted ? "denied" : "granted"),
								className: `px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${granted ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30" : "bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
								children: granted ? "Allowed" : "Allow"
							})]
						}, item.key);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMobilePane("chat"),
						className: `min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${mobilePane === "chat" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: "Chat"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMobilePane("asked"),
						className: `min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${mobilePane === "asked" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: [
							"Asked (",
							allAskedQuestions.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMobilePane("history"),
						className: `min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${mobilePane === "history" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: [
							"History (",
							sessions.length,
							")"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: isFullscreenChat ? "fixed inset-0 z-50 bg-slate-50 dark:bg-[#070B16] p-3 sm:p-5 flex flex-col" : "grid grid-cols-1 lg:grid-cols-12 gap-5",
				children: [
					isFullscreenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 pb-3 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "w-4 h-4 text-indigo-500" }), " Study Sphere AI Chat · Full Screen"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsFullscreenChat(false),
							className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }), " Exit Full Screen"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: `${isFullscreenChat ? "hidden" : mobilePane === "history" ? "block" : "hidden lg:block"} lg:col-span-3 order-3 lg:order-1 ss-glass-panel rounded-2xl p-4 space-y-3`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
									children: [
										"Past Chats (",
										sessions.filter((s) => !chatMeta.hidden[s.id]).length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleNewChat();
										setMobilePane("chat");
									},
									className: "min-h-[36px] px-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, { className: "w-3 h-3" }), " New"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "search",
										value: chatSearchQuery,
										onChange: (e) => setChatSearchQuery(e.target.value),
										placeholder: "Search chats...",
										className: "w-full min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 pl-8 pr-2.5 text-xs"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter chats by subject",
									value: chatSubjectFilter,
									onChange: (e) => setChatSubjectFilter(e.target.value),
									className: "w-full min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-2 text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "All",
										children: "All Subjects"
									}), Array.from(new Set(sessions.map((s) => s.subject || "General Studies"))).map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: sub,
										children: sub
									}, sub))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5 max-h-[420px] overflow-y-auto",
								children: (() => {
									const q = chatSearchQuery.trim().toLowerCase();
									const visible = sessions.filter((s) => !chatMeta.hidden[s.id]).filter((s) => chatSubjectFilter === "All" || (s.subject || "General Studies") === chatSubjectFilter).filter((s) => {
										if (!q) return true;
										return (chatMeta.titles[s.id] || s.title || "").toLowerCase().includes(q) || (s.subject || "").toLowerCase().includes(q) || (s.messages || []).some((m) => (m.text || "").toLowerCase().includes(q));
									}).sort((a, b) => Number(Boolean(chatMeta.pinned[b.id])) - Number(Boolean(chatMeta.pinned[a.id])));
									if (visible.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 py-4",
										children: "No matching conversations."
									});
									return visible.map((s) => {
										const displayTitle = chatMeta.titles[s.id] || s.title;
										const isPinned = Boolean(chatMeta.pinned[s.id]);
										const isActive = activeSession?.id === s.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-lg px-2.5 py-2 text-xs transition-colors space-y-1.5 ${isActive ? "bg-indigo-600/15 border border-indigo-500/40 text-slate-900 dark:text-white" : "border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"}`,
											children: [renamingSessionId === s.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: renameDraft,
													onChange: (e) => setRenameDraft(e.target.value),
													className: "flex-1 min-w-0 rounded border border-indigo-500 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px]",
													autoFocus: true
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														const cleaned = renameDraft.trim();
														if (cleaned) persistChatMeta({
															...chatMeta,
															titles: {
																...chatMeta.titles,
																[s.id]: cleaned
															}
														});
														setRenamingSessionId(null);
													},
													className: "p-1 text-emerald-500 cursor-pointer",
													"aria-label": "Save chat name",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" })
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setActiveSessionId(s.id);
													setErrorMsg(null);
													setMobilePane("chat");
												},
												className: "w-full text-left cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "truncate font-medium flex items-center gap-1",
													children: [isPinned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { className: "w-3 h-3 text-amber-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate",
														children: displayTitle
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] opacity-70",
													children: [
														s.subject || "General",
														" · ",
														Math.max(1, Math.floor((s.messages?.length || 0) / 2)),
														" Q&A"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 pt-0.5 text-[10px]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => persistChatMeta({
															...chatMeta,
															pinned: {
																...chatMeta.pinned,
																[s.id]: !isPinned
															}
														}),
														className: `inline-flex items-center gap-0.5 hover:text-amber-500 cursor-pointer ${isPinned ? "text-amber-500 font-semibold" : "opacity-70"}`,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { className: "w-2.5 h-2.5" }),
															" ",
															isPinned ? "Unpin" : "Pin"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setRenamingSessionId(s.id);
															setRenameDraft(displayTitle);
														},
														className: "inline-flex items-center gap-0.5 opacity-70 hover:opacity-100 hover:text-indigo-500 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-2.5 h-2.5" }), " Rename"]
													}),
													confirmDeleteSessionId === s.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5 text-rose-500 font-semibold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																persistChatMeta({
																	...chatMeta,
																	hidden: {
																		...chatMeta.hidden,
																		[s.id]: true
																	}
																});
																if (activeSessionId === s.id) handleNewChat();
																setConfirmDeleteSessionId(null);
															},
															className: "underline cursor-pointer",
															children: "Confirm"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setConfirmDeleteSessionId(null),
															className: "text-slate-500 cursor-pointer",
															children: "Cancel"
														})]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setConfirmDeleteSessionId(s.id),
														className: "inline-flex items-center gap-0.5 opacity-70 hover:opacity-100 hover:text-rose-500 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-2.5 h-2.5" }), " Hide"]
													})
												]
											})]
										}, s.id);
									});
								})()
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onDragOver: (e) => {
							e.preventDefault();
							setDragActive(true);
						},
						onDragLeave: () => setDragActive(false),
						onDrop: (e) => {
							e.preventDefault();
							setDragActive(false);
							if (e.dataTransfer.files && e.dataTransfer.files.length > 0) requestWithPermission("files", () => void addIncomingFiles(e.dataTransfer.files));
						},
						className: `${isFullscreenChat ? "flex flex-1 min-h-0" : mobilePane === "chat" ? "flex lg:col-span-6 order-1 lg:order-2 min-h-[380px] h-[60dvh] lg:h-auto lg:min-h-[560px]" : "hidden lg:flex lg:col-span-6 order-1 lg:order-2 min-h-[380px] h-[60dvh] lg:h-auto lg:min-h-[560px]"} ss-glass-panel rounded-2xl flex-col transition-colors ${dragActive ? "ring-2 ring-indigo-500 bg-indigo-500/5" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "Teaching style mode",
												value: teachingStyle,
												onChange: (e) => setTeachingStyle(e.target.value),
												className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "adaptive",
														children: "Style: Adaptive Teacher"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "socratic",
														children: "Style: Socratic (Hints First)"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "beginner",
														children: "Style: Beginner Simple"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "board_coach",
														children: "Style: Board Writing Coach"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "Specialized educational AI agent",
												value: agentRole,
												onChange: (e) => setAgentRole(e.target.value),
												className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "auto",
														children: "Agent: Auto Orchestrator"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "study",
														children: "Agent: AI Study Agent"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "doubt",
														children: "Agent: Doubt Resolver"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "homework",
														children: "Agent: Homework Helper"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "exam_coach",
														children: "Agent: Exam Coach"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "revision",
														children: "Agent: Revision Agent"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "career",
														children: "Agent: Career Advisor"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "coding",
														children: "Agent: Logic & Coding"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "storyteller",
														children: "Agent: Storyteller"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setTeachingStyle((s) => s === "socratic" ? "adaptive" : "socratic"),
												className: `min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${teachingStyle === "socratic" ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
												children: teachingStyle === "socratic" ? "Socratic Mode Active" : "Try Socratic Mode"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "Explanation depth level",
												value: explainLevel,
												onChange: (e) => setExplainLevel(e.target.value),
												className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "beginner",
														children: "Depth: Beginner"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "standard",
														children: "Depth: Standard"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "advanced",
														children: "Depth: Advanced"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: simpleEnglish,
													onChange: (e) => {
														const next = e.target.checked;
														setSimpleEnglish(next);
														try {
															localStorage.setItem("ss_simple_english", next ? "true" : "false");
														} catch {}
													}
												}), "Simple English"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceReadAloudBar, {
										text: streamingReply || [...activeSession?.messages || []].reverse().find((m) => m.role === "model")?.text || "",
										defaultLanguage: profile.preferredLanguage,
										onTranscript: (spoken) => setInput((prev) => prev ? `${prev} ${spoken}` : spoken),
										compact: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 ${activeSession ? "bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200" : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"}`,
											children: activeSession ? "Saved Chat" : "New Chat"
										}), quickPrompts.map((qp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: sending,
											onClick: () => {
												setMode(qp.mode);
												handleSend(qp.prompt);
											},
											className: "min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",
											children: qp.label
										}, qp.label))]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								ref: chatScrollRef,
								className: "flex-1 p-3.5 sm:p-5 space-y-4 overflow-y-auto lg:max-h-[460px]",
								children: [
									(!activeSession || activeSession.messages.length === 0) && !pendingText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-10 text-center space-y-3 max-w-lg mx-auto",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "w-9 h-9 text-indigo-500 mx-auto" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-sm font-semibold text-slate-900 dark:text-white",
												children: [
													"Ask Any Doubt by Text, Photo, File, or Voice (",
													profile.preferredLanguage,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed",
												children: "Snap a photo of a tough textbook question, upload screenshots or PDFs from your device files, or use Voice Commands to ask hands-free."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center justify-center gap-2 pt-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => requestWithPermission("camera", openCameraModal),
														className: "inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }), " Take Photo of Question"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => requestWithPermission("files", () => void launchFileExplorer()),
														className: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "w-3.5 h-3.5" }), " Explore Files & Upload"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => requestWithPermission("microphone", () => void startVoiceCommand()),
														className: "inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5" }), " Voice Command"]
													})
												]
											})
										]
									}) : (activeSession?.messages || []).map((m, idx) => {
										const previews = messagePreviews[m.timestamp] || [];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `flex ${m.role === "user" ? "justify-end" : "justify-start"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "ss-btn-primary text-white whitespace-pre-wrap" : "ss-glass-subtle text-slate-800 dark:text-slate-100"}`,
												children: [
													m.role === "user" && previews.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-2 mb-2",
														children: previews.map((src, pIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src,
															alt: "Uploaded question",
															className: "max-h-36 rounded-lg border border-white/25 object-contain bg-black/20"
														}, pIdx))
													}),
													m.role === "user" && m.attachments && m.attachments.length > 0 && previews.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-1.5 mb-2",
														children: m.attachments.map((att, aIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px]",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "w-3 h-3" }),
																" ",
																att.name
															]
														}, aIdx))
													}),
													m.role === "model" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: m.text }) : m.text,
													m.role === "model" && idx === (activeSession?.messages?.length || 0) - 1 && !sending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-2.5 flex flex-wrap gap-1.5",
														children: followUpSuggestions.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => void handleSend(chip.prompt),
															className: "px-2.5 py-1 rounded-lg border border-indigo-400/35 bg-indigo-500/10 text-[11px] font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer",
															children: chip.label
														}, chip.label))
													}),
													m.role === "user" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-2 flex justify-end",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setInput(m.text);
																showTempNotice("Message loaded into input — edit and resend.");
															},
															className: "inline-flex items-center gap-1 text-[10px] opacity-80 hover:opacity-100 cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-2.5 h-2.5" }), " Edit & Resend"]
														})
													}),
													m.role === "model" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-end gap-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	try {
																		navigator.clipboard?.writeText(m.text);
																		setCopiedMsgIdx(idx);
																		window.setTimeout(() => setCopiedMsgIdx(null), 1600);
																	} catch {}
																},
																className: "inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:underline cursor-pointer",
																children: [copiedMsgIdx === idx ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), copiedMsgIdx === idx ? "Copied" : "Copy"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	const blob = new Blob([m.text], { type: "text/markdown;charset=utf-8" });
																	const url = URL.createObjectURL(blob);
																	const a = document.createElement("a");
																	a.href = url;
																	a.download = `study-sphere-ai-reply-${idx + 1}.md`;
																	a.click();
																	URL.revokeObjectURL(url);
																},
																className: "inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:underline cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), " Download"]
															}),
															idx === (activeSession?.messages?.length || 0) - 1 && !sending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	const prevUser = [...activeSession?.messages || []].slice(0, idx).reverse().find((msg) => msg.role === "user");
																	if (prevUser?.text) handleSend(prevUser.text);
																},
																className: "inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), " Regenerate"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => void handleReadReplyAloud(m.text, idx),
																className: "inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer",
																children: speakingMessageIdx === idx ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3 h-3" }), " Stop Reading"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3 h-3" }), " Read Aloud"] })
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => void handleSaveReplyToNotes(m.text),
																className: "inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, { className: "w-3 h-3" }), " Save to Notes"]
															}),
															onCaptureMistake && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	const prevUser = [...activeSession?.messages || []].slice(0, idx).reverse().find((msg) => msg.role === "user");
																	handleSaveReplyToMistake(prevUser?.text || "", m.text);
																},
																className: "inline-flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3 h-3" }), " Mistake Notebook"]
															})
														]
													})
												]
											})
										}, idx);
									}),
									pendingText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap bg-indigo-600/80 text-white",
											children: pendingText
										})
									}),
									streamingReply ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-start",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ss-glass-subtle text-slate-900 dark:text-slate-100 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: streamingReply }), sending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "pt-1 flex justify-end",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: handleStopGenerating,
													className: "inline-flex items-center gap-1 rounded-md border border-rose-400/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3 h-3" }), " Stop"]
												})
											})]
										})
									}) : sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Generating instant answer..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleStopGenerating,
											className: "inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3 h-3" }), " Stop"]
										})]
									}) : null
								]
							}),
							errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-4 mb-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex-1 min-w-[200px]",
									children: errorMsg
								}), lastFailedPayload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: sending,
										onClick: () => {
											const nextEngine = getSavedAiEngine() === "gemini-3.5-flash-lite" ? "gemini-4-hydrogen" : "gemini-3.5-flash-lite";
											setSavedAiEngine(nextEngine);
											handleSend(lastFailedPayload.text, lastFailedPayload.attachments);
										},
										className: "inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-50",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }),
											" ",
											getSavedAiEngine() === "gemini-3.5-flash-lite" ? "Switch to Gemini 4" : "Use 3.5 Flash Lite"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: sending,
										onClick: () => void handleSend(lastFailedPayload.text, lastFailedPayload.attachments),
										className: "inline-flex items-center gap-1 font-semibold underline cursor-pointer disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), " Retry"]
									})]
								})]
							}),
							savedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-4 mb-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300",
								children: savedNotice
							}),
							listening && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-4 mb-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-emerald-700 dark:text-emerald-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-semibold",
											children: [
												"Listening (",
												profile.preferredLanguage,
												")..."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-600 dark:text-slate-300",
											children: voiceTranscript || "Speak your question, or say \"Take photo\", \"Upload file\", \"Send\", \"Read answer\", \"Clear\"."
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: stopVoiceListening,
									className: "inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-3 h-3" }), " Stop"]
								})]
							}),
							attachments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-4 mb-2 flex flex-wrap gap-2.5 pt-1",
								children: attachments.map((att) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative group flex items-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/8 dark:bg-slate-900/90 p-2 pr-7 text-xs",
									children: [
										att.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: att.previewUrl,
											alt: att.name,
											className: "w-11 h-11 rounded-lg object-cover border border-slate-300 dark:border-slate-700"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-11 h-11 rounded-lg bg-indigo-500/15 text-indigo-500 flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-5 h-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "max-w-[130px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "truncate font-medium text-slate-800 dark:text-slate-100",
												children: att.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-slate-500",
												children: att.sizeLabel
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setAttachments((prev) => prev.filter((item) => item.id !== att.id)),
											"aria-label": `Remove ${att.name}`,
											className: "absolute top-1.5 right-1.5 p-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
										})
									]
								}, att.id))
							}),
							/https?:\/\/\S+/i.test(input) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-3 sm:mx-4 mb-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-800 dark:text-amber-200 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Note: Live webpage crawling is not enabled here. The AI sees the link text only — paste key text or upload a PDF/screenshot for exact answers." })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									handleSend();
								},
								className: "p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar max-w-full",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: sending,
												onClick: () => requestWithPermission("camera", openCameraModal),
												className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 text-sky-500" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "sm:hidden",
														children: "Camera"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: "Take Photo"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: sending,
												onClick: () => requestWithPermission("files", () => void launchFileExplorer()),
												className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "w-3.5 h-3.5 text-indigo-500" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Files (",
														attachments.length,
														"/6"
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "hidden sm:inline",
														children: [
															" · ",
															getDevicePhotosSentToday(),
															" sent today"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ")" })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: sending,
												onClick: () => listening ? stopVoiceListening() : requestWithPermission("microphone", () => void startVoiceCommand()),
												className: `min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 ${listening ? "border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300" : "border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-emerald-400"}`,
												children: [
													listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5 text-emerald-500" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "sm:hidden",
														children: listening ? "Stop" : "Voice"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: listening ? "Stop Voice" : "Voice Command"
													})
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer select-none",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: autoSendVoice,
											onChange: (e) => setAutoSendVoice(e.target.checked),
											className: "rounded border-slate-400"
										}), "Auto-send voice doubts"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "Ask any doubt or attach a question photo...",
										value: input,
										onChange: (e) => setInput(e.target.value),
										onPaste: (e) => {
											const files = e.clipboardData?.files;
											if (files && files.length > 0) {
												e.preventDefault();
												addIncomingFiles(files);
											}
										},
										className: "flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 sm:px-4 py-2.5 text-sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: sending || !input.trim() && attachments.length === 0,
										className: "min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-50 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden sm:inline",
											children: "Send"
										})]
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: `${mobilePane === "asked" ? "flex" : "hidden lg:flex"} lg:col-span-3 order-2 lg:order-3 ss-glass-panel rounded-2xl p-4 flex-col gap-3 max-h-[640px]`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5 text-sky-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Asked Questions" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-300 text-[11px] font-bold tabular-nums",
									children: allAskedQuestions.length
								})]
							}),
							allAskedQuestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: askedFilter,
									onChange: (e) => setAskedFilter(e.target.value),
									placeholder: "Search your questions...",
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950 pl-8 pr-2.5 py-1.5 text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 space-y-2 overflow-y-auto pr-0.5",
								children: filteredAskedQuestions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 py-4 leading-relaxed",
									children: allAskedQuestions.length === 0 ? "Every question you ask (typed, voice, or photo) will be stored here automatically for quick revision." : "No asked questions match your search."
								}) : filteredAskedQuestions.map((aq) => {
									const matchingSession = aq.sessionId ? sessions.find((s) => s.id === aq.sessionId) || (localFallbackSession?.id === aq.sessionId ? localFallbackSession : void 0) : void 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3 space-y-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-medium text-slate-500 dark:text-slate-400",
													children: formatQuestionTime(aq.timestamp) || "Saved"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleRemoveAskedQuestion(aq),
													"aria-label": "Remove asked question",
													className: "text-slate-400 hover:text-rose-500 cursor-pointer shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-slate-800 dark:text-slate-100 leading-snug line-clamp-3",
												children: aq.question
											}),
											aq.attachmentNames && aq.attachmentNames.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1",
												children: aq.attachmentNames.map((name, nIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 rounded bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-600 dark:text-slate-300 max-w-full truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "w-2.5 h-2.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate",
														children: name
													})]
												}, nIdx))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 pt-0.5",
												children: [matchingSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setActiveSessionId(matchingSession.id);
														setErrorMsg(null);
														setMobilePane("chat");
													},
													className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
													children: "Open Chat"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														handleNewChat();
														setSubject("General Studies");
														setInput(aq.question);
														setMobilePane("chat");
													},
													className: "text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer",
													children: "Ask Again"
												})]
											})
										]
									}, aq.id);
								})
							})
						]
					})
				]
			}),
			permissionModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
				role: "dialog",
				"aria-modal": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl max-w-md w-full p-6 space-y-4 border border-indigo-500/30 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0",
							children: permissionMeta[permissionModal.type].icon
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-base font-bold text-slate-900 dark:text-white",
								children: permissionMeta[permissionModal.type].title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
								children: permissionMeta[permissionModal.type].desc
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								updatePermission(permissionModal.type, "denied");
								setPermissionModal(null);
							},
							className: "px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: "Not Now"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const { type, onAllow } = permissionModal;
								updatePermission(type, "granted");
								setPermissionModal(null);
								onAllow();
							},
							className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ss-btn-primary text-xs font-semibold text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), permissionMeta[permissionModal.type].buttonLabel]
						})]
					})]
				})
			}),
			cameraOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4",
				role: "dialog",
				"aria-modal": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl max-w-xl w-full p-5 space-y-4 border border-sky-500/30 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 text-sky-500" }), "Snap Difficult Question Photo"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeCameraModal,
							"aria-label": "Close camera",
							className: "p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), cameraError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3 text-xs text-amber-800 dark:text-amber-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: cameraError }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => cameraFileFallbackRef.current?.click(),
								className: "inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }), "Choose Photo from Camera / Device"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void startCameraPreview(cameraFacing),
								className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-400/50 px-3 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), " Retry Camera"]
							})]
						})]
					}) : capturedSnap ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: capturedSnap.previewUrl,
							alt: "Captured question preview",
							className: "w-full max-h-[340px] object-contain rounded-xl border border-slate-700 bg-black"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setCapturedSnap(null);
									startCameraPreview(cameraFacing);
								},
								className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3.5 h-3.5" }), " Retake"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: confirmCapturedSnap,
								className: "inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), " Attach Photo to Question"]
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative rounded-xl overflow-hidden bg-black border border-slate-800",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								ref: videoRef,
								autoPlay: true,
								playsInline: true,
								muted: true,
								className: "w-full max-h-[340px] object-contain"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const next = cameraFacing === "environment" ? "user" : "environment";
										setCameraFacing(next);
										startCameraPreview(next);
									},
									className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3.5 h-3.5" }), " Switch Camera"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => cameraFileFallbackRef.current?.click(),
									className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }), " Device Picker"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: captureFromVideo,
								className: "inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-xs font-semibold text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4" }), " Capture Photo"]
							})]
						})]
					})]
				})
			})
		]
	});
};
export { TutorView };

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Bot,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderOpen,
  Globe,
  HelpCircle,
  History,
  Maximize2,
  MessageSquarePlus,
  Mic,
  MicOff,
  Minimize2,
  Paperclip,
  Pause,
  Pencil,
  Pin,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Tag,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DEMO_WALKTHROUGH_LESSON, DEMO_WALKTHROUGH_TOPIC } from '../../data/demoWalkthroughVideo';
import { LANGUAGE_OPTIONS } from '../../data/verifiedSyllabi';
import { getDevicePhotosSentToday, getSavedAiEngine, postAiJson, recordDevicePhotosSent, setSavedAiEngine, streamAiTutor } from '../../lib/aiClient';
import { getTranslations } from '../../lib/i18n';
import { exportVideoLessonToWebM } from '../../lib/lessonVideoExporter';
import {
  STUDIO_AI_VOICES,
  applyPitchPreservation,
  connectStudioVocalEnhancer,
  fetchStudioTtsEntry,
  getStudioVoiceOption,
  prefetchStudioTts,
  selectNaturalBrowserVoice,
  type StudioVoiceId,
} from '../../lib/studioAudio';
import {
  buildPersonalizedVideoRecommendations,
  buildVideoKey,
} from '../../lib/videoCurriculum';
import type {
  TutorAgentRole,
  TutorTeachingStyle,
} from '../../types/studySphere';
import {
  recordWatchedVideoInFirestore,
  subscribeToWatchedVideos,
} from '../../lib/videoEngagementService';
import { AiEngineSelector } from '../AiEngineSelector';
import { VoiceReadAloudBar } from '../VoiceReadAloudBar';
import { FormattedStudyText } from '../FormattedStudyText';
import { StudioVideoCanvas } from '../StudioVideoCanvas';
import { VideoReviewPanel } from '../video/VideoReviewPanel';
import { ViggiMascot } from '../ViggiMascot';
import type {
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  StudyNote,
  SubjectSyllabus,
  SupportedLanguage,
  TutorMessage,
  TutorSession,
  UserProfile,
  VideoDurationPreset,
  VideoLesson,
  WatchedVideoRecord,
} from '../../types/studySphere';

interface TutorViewProps {
  profile: UserProfile;
  sessions: TutorSession[];
  prefillPrompt?: { subject: string; prompt: string } | null;
  onSaveSession: (session: TutorSession, isNew: boolean) => Promise<void>;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
  onCaptureMistake?: (item: MistakeVaultItem) => Promise<void>;
}

const NEW_SESSION_ID = '__NEW_SESSION__';
const PERMISSIONS_STORAGE_KEY = 'study_sphere_companion_permissions_v1';
const ASKED_QUESTIONS_STORAGE_PREFIX = 'study_sphere_asked_questions_v1_';

interface AskedQuestionEntry {
  id: string;
  question: string;
  subject: string;
  timestamp: string;
  sessionId?: string;
  attachmentNames?: string[];
}

function loadSavedAskedQuestions(uid: string): AskedQuestionEntry[] {
  try {
    const raw = window.localStorage.getItem(`${ASKED_QUESTIONS_STORAGE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const DISMISSED_QUESTIONS_STORAGE_PREFIX = 'study_sphere_dismissed_questions_v1_';

function loadDismissedQuestionKeys(uid: string): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(`${DISMISSED_QUESTIONS_STORAGE_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveDismissedQuestionKeys(uid: string, keys: Record<string, boolean>): void {
  try {
    window.localStorage.setItem(`${DISMISSED_QUESTIONS_STORAGE_PREFIX}${uid}`, JSON.stringify(keys));
  } catch {
    // Ignore storage quota errors
  }
}

function saveAskedQuestionsList(uid: string, items: AskedQuestionEntry[]): void {
  try {
    window.localStorage.setItem(`${ASKED_QUESTIONS_STORAGE_PREFIX}${uid}`, JSON.stringify(items.slice(0, 150)));
  } catch {
    // Ignore storage quota errors
  }
}

function formatQuestionTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

type CompanionPermissionType = 'camera' | 'files' | 'microphone';
type PermissionDecision = 'unset' | 'granted' | 'denied';

interface CompanionPermissionsState {
  camera: PermissionDecision;
  files: PermissionDecision;
  microphone: PermissionDecision;
}

interface PendingAttachment {
  id: string;
  name: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  data: string;
  previewUrl?: string;
  sizeLabel: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG_MAP: Record<SupportedLanguage, string> = {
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

function loadSavedPermissions(): CompanionPermissionsState {
  try {
    const raw = window.localStorage.getItem(PERMISSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CompanionPermissionsState>;
      return {
        camera: parsed.camera === 'granted' || parsed.camera === 'denied' ? parsed.camera : 'unset',
        files: parsed.files === 'granted' || parsed.files === 'denied' ? parsed.files : 'unset',
        microphone: parsed.microphone === 'granted' || parsed.microphone === 'denied' ? parsed.microphone : 'unset',
      };
    }
  } catch {
    // Ignore storage access errors
  }
  return { camera: 'unset', files: 'unset', microphone: 'unset' };
}

function savePermissionsState(next: CompanionPermissionsState): void {
  try {
    window.localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage access errors
  }
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function compressQuestionImageFile(file: File): Promise<PendingAttachment> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });

  if (file.type === 'application/pdf') {
    if (file.size > 2.5 * 1024 * 1024) {
      throw new Error(`"${file.name}" exceeds the 2.5MB PDF limit.`);
    }
    const base64 = dataUrl.split(',')[1] || '';
    return {
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      mimeType: 'application/pdf',
      data: base64,
      sizeLabel: formatByteSize(file.size),
    };
  }

  return new Promise<PendingAttachment>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Image canvas unavailable in this browser.'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const outUrl = canvas.toDataURL('image/jpeg', 0.85);
      const base64 = outUrl.split(',')[1] || '';
      const approxBytes = Math.round((base64.length * 3) / 4);
      resolve({
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name || `question-${Date.now()}.jpg`,
        mimeType: 'image/jpeg',
        data: base64,
        previewUrl: outUrl,
        sizeLabel: formatByteSize(approxBytes),
      });
    };
    img.onerror = () => reject(new Error(`Could not load "${file.name}" as an image.`));
    img.src = dataUrl;
  });
}

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/\$\$?/g, '')
    .replace(/\\(?:text|mathrm|textbf|mathbf)\{([^}]*)\}/g, '$1')
    .replace(/\\(?:d|t)?frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1')
    .replace(/\\pm\b/g, 'plus or minus')
    .replace(/[#*_`>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const TutorView: React.FC<TutorViewProps> = ({
  profile,
  sessions,
  prefillPrompt,
  onSaveSession,
  onSaveToNotes,
  onCaptureMistake,
}) => {
  // Always open on a fresh New Chat every time AI Study Companion is opened
  const [activeSessionId, setActiveSessionId] = useState<string>(NEW_SESSION_ID);
  const [mobilePane, setMobilePane] = useState<'chat' | 'asked' | 'history'>('chat');
  const [localFallbackSession, setLocalFallbackSession] = useState<TutorSession | null>(null);
  const [subject, setSubject] = useState(prefillPrompt?.subject || 'General Studies');
  const [mode, setMode] = useState('explain');
  const [teachingStyle, setTeachingStyle] = useState<TutorTeachingStyle>('adaptive');
  const [agentRole, setAgentRole] = useState<TutorAgentRole>('auto');
  const [explainLevel, setExplainLevel] = useState<'beginner' | 'standard' | 'advanced'>('standard');
  const [simpleEnglish, setSimpleEnglish] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ss_simple_english') === 'true';
    } catch {
      return false;
    }
  });
  const [input, setInput] = useState(prefillPrompt?.prompt || '');
  const [sending, setSending] = useState(false);
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [streamingReply, setStreamingReply] = useState<string>('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const tutorAbortRef = useRef<AbortController | null>(null);
  const [lastFailedPayload, setLastFailedPayload] = useState<{
    text: string;
    attachments: PendingAttachment[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Dedicated Asked Questions column state (local archive merged with Firestore sessions)
  const [localAskedQuestions, setLocalAskedQuestions] = useState<AskedQuestionEntry[]>(() =>
    loadSavedAskedQuestions(profile.uid)
  );
  const [askedFilter, setAskedFilter] = useState('');
  const [dismissedQuestionKeys, setDismissedQuestionKeys] = useState<Record<string, boolean>>(() =>
    loadDismissedQuestionKeys(profile.uid)
  );

  // Enhanced chat management (full-screen, search, pin, rename, delete-confirm, copy)
  const chatMetaKey = `ss_chat_meta_v1_${profile.uid}`;
  const [isFullscreenChat, setIsFullscreenChat] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [chatSubjectFilter, setChatSubjectFilter] = useState('All');
  const [chatMeta, setChatMeta] = useState<{
    pinned: Record<string, boolean>;
    titles: Record<string, string>;
    hidden: Record<string, boolean>;
  }>(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(`ss_chat_meta_v1_${profile.uid}`) || '{}');
      return {
        pinned: raw?.pinned && typeof raw.pinned === 'object' ? raw.pinned : {},
        titles: raw?.titles && typeof raw.titles === 'object' ? raw.titles : {},
        hidden: raw?.hidden && typeof raw.hidden === 'object' ? raw.hidden : {},
      };
    } catch {
      return { pinned: {}, titles: {}, hidden: {} };
    }
  });
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteSessionId, setConfirmDeleteSessionId] = useState<string | null>(null);
  const [copiedMsgIdx, setCopiedMsgIdx] = useState<number | null>(null);

  const persistChatMeta = (next: typeof chatMeta) => {
    setChatMeta(next);
    try {
      window.localStorage.setItem(chatMetaKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota
    }
  };

  // Photo / File attachments
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [messagePreviews, setMessagePreviews] = useState<Record<string, string[]>>({});
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFileFallbackRef = useRef<HTMLInputElement | null>(null);

  // Explicit user permissions modal + panel
  const [permissions, setPermissions] = useState<CompanionPermissionsState>(() => loadSavedPermissions());
  const [permissionModal, setPermissionModal] = useState<{
    type: CompanionPermissionType;
    onAllow: () => void;
  } | null>(null);
  const [showPermissionsPanel, setShowPermissionsPanel] = useState(false);
  const [chatSettingsOpen, setChatSettingsOpen] = useState(false);

  // Camera capture modal
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedSnap, setCapturedSnap] = useState<PendingAttachment | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Voice Command & Read Aloud
  const [listening, setListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [autoSendVoice, setAutoSendVoice] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(false);
  const [speakingMessageIdx, setSpeakingMessageIdx] = useState<number | null>(null);
  const [tutorVoice, setTutorVoice] = useState<StudioVoiceId>('Puck');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const t = getTranslations(profile.preferredLanguage);

  useEffect(() => {
    setLocalAskedQuestions(loadSavedAskedQuestions(profile.uid));
    setDismissedQuestionKeys(loadDismissedQuestionKeys(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    if (prefillPrompt?.prompt) {
      setActiveSessionId(NEW_SESSION_ID);
      setSubject(prefillPrompt.subject || 'General Studies');
      setInput(prefillPrompt.prompt);
    }
  }, [prefillPrompt]);

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopVoiceListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    setListening(false);
  }, []);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageIdx(null);
  }, []);

  useEffect(() => {
    return () => {
      tutorAbortRef.current?.abort();
      stopCameraStream();
      stopVoiceListening();
      stopPlayback();
    };
  }, [stopCameraStream, stopVoiceListening, stopPlayback]);

  const activeSession =
    activeSessionId === NEW_SESSION_ID
      ? undefined
      : sessions.find((s) => s.id === activeSessionId) ||
        (localFallbackSession?.id === activeSessionId ? localFallbackSession : undefined);

  const handleNewChat = useCallback(() => {
    tutorAbortRef.current?.abort();
    tutorAbortRef.current = null;
    setActiveSessionId(NEW_SESSION_ID);
    setLocalFallbackSession(null);
    setInput('');
    setAttachments([]);
    setErrorMsg(null);
    setLastFailedPayload(null);
  }, []);

  const handleStopGenerating = useCallback(() => {
    tutorAbortRef.current?.abort();
  }, []);

  const showTempNotice = useCallback((msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 4500);
  }, []);

  const updatePermission = (type: CompanionPermissionType, value: PermissionDecision) => {
    setPermissions((prev) => {
      const next = { ...prev, [type]: value };
      savePermissionsState(next);
      return next;
    });
  };

  const requestWithPermission = (type: CompanionPermissionType, action: () => void) => {
    if (permissions[type] === 'granted') {
      action();
      return;
    }
    setPermissionModal({ type, onAllow: action });
  };

  // File processing
  const addIncomingFiles = useCallback(async (fileList: FileList | File[]) => {
    setErrorMsg(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const remainingSlots = Math.max(0, 6 - attachments.length);
    if (remainingSlots === 0) {
      setErrorMsg('You can attach up to 6 photos or PDFs per question (20+ photos/day free). Remove one to add another.');
      return;
    }

    const accepted: PendingAttachment[] = [];
    const importedTextBlocks: string[] = [];
    const warnings: string[] = [];

    for (const file of incoming) {
      const lowerName = file.name.toLowerCase();
      const isTextLike =
        file.type.startsWith('text/') ||
        file.type === 'application/json' ||
        /\.(txt|md|csv|json)$/.test(lowerName);
      const isWordBinary =
        /\.(doc|docx)$/.test(lowerName) ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

      if (isWordBinary) {
        warnings.push(
          `"${file.name}" is a binary Word document (.doc/.docx). Please export it as PDF or paste its text into the chat box.`
        );
        continue;
      }

      if (isTextLike) {
        try {
          const rawText = (await file.text()).trim();
          if (!rawText) {
            warnings.push(`"${file.name}" is empty.`);
            continue;
          }
          const capped = rawText.length > 6000 ? `${rawText.slice(0, 6000)}\n...(truncated)` : rawText;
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

      if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
        warnings.push(
          `"${file.name}" is not supported. Use JPEG, PNG, WebP, PDF, or text files (.txt, .md, .csv, .json).`
        );
        continue;
      }

      try {
        const processed = await compressQuestionImageFile(file);
        accepted.push(processed);
      } catch (err) {
        warnings.push(err instanceof Error ? err.message : `Could not process "${file.name}".`);
      }
    }

    if (importedTextBlocks.length > 0) {
      setInput((prev) => [prev.trim(), ...importedTextBlocks].filter(Boolean).join('\n\n'));
    }
    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted].slice(0, 6));
    }
    if (warnings.length > 0) {
      setErrorMsg(warnings.join(' '));
    }
    if (accepted.length > 0 || importedTextBlocks.length > 0) {
      const parts: string[] = [];
      if (accepted.length > 0) {
        parts.push(`${accepted.length} ${accepted.length === 1 ? 'image/PDF' : 'images/PDFs'}`);
      }
      if (importedTextBlocks.length > 0) {
        parts.push(`${importedTextBlocks.length} text ${importedTextBlocks.length === 1 ? 'file' : 'files'} inserted into prompt`);
      }
      showTempNotice(`Ready: ${parts.join(' and ')}. Type your doubt or tap Send.`);
    }
  }, [attachments.length, showTempNotice]);

  // Open Device File Explorer
  const launchFileExplorer = async () => {
    const winWithPicker = window as unknown as {
      showOpenFilePicker?: (options?: {
        multiple?: boolean;
        types?: Array<{ description?: string; accept: Record<string, string[]> }>;
      }) => Promise<Array<{ getFile: () => Promise<File> }>>;
    };

    if (typeof winWithPicker.showOpenFilePicker === 'function') {
      try {
        const handles = await winWithPicker.showOpenFilePicker({
          multiple: true,
          types: [
            {
              description: 'Question Photos & PDFs',
              accept: {
                'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
                'application/pdf': ['.pdf'],
              },
            },
          ],
        });
        const files = await Promise.all(handles.map((h) => h.getFile()));
        await addIncomingFiles(files);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Cross-origin iframe or restricted picker: seamlessly fall back to standard file input
      }
    }
    fileInputRef.current?.click();
  };

  // Start Live Camera Stream
  const startCameraPreview = useCallback(
    async (facing: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);
      setCapturedSnap(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera streaming is not supported in this browser. Use "Choose Photo from Camera/Device" below.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied') || msg.toLowerCase().includes('notallowed')) {
          setCameraError('Camera permission was blocked by the browser. Allow camera access in site settings or use "Choose Photo from Camera/Device" below.');
        } else {
          setCameraError('Could not access live camera on this device. You can capture or pick a photo directly using the button below.');
        }
      }
    },
    [stopCameraStream]
  );

  const openCameraModal = () => {
    setCameraOpen(true);
    void startCameraPreview(cameraFacing);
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
      setCameraError('Camera preview is still loading. Wait a second and try again.');
      return;
    }
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const w = Math.max(1, Math.round(video.videoWidth * scale));
    const h = Math.max(1, Math.round(video.videoHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const outUrl = canvas.toDataURL('image/jpeg', 0.86);
    const base64 = outUrl.split(',')[1] || '';
    const approxBytes = Math.round((base64.length * 3) / 4);
    setCapturedSnap({
      id: `cam_${Date.now()}`,
      name: `camera-question-${new Date().toTimeString().slice(0, 5).replace(':', '')}.jpg`,
      mimeType: 'image/jpeg',
      data: base64,
      previewUrl: outUrl,
      sizeLabel: formatByteSize(approxBytes),
    });
  };

  const confirmCapturedSnap = () => {
    if (!capturedSnap) return;
    if (attachments.length >= 6) {
      setErrorMsg('Maximum 6 question attachments per message reached. Remove one before adding another.');
      closeCameraModal();
      return;
    }
    setAttachments((prev) => [...prev, capturedSnap].slice(0, 6));
    showTempNotice('Question photo attached! Ask anything about it or tap Send.');
    closeCameraModal();
  };

  const handleSend = useCallback(
    async (customText?: string, overrideAttachments?: PendingAttachment[]) => {
      const currentAtts = overrideAttachments ?? attachments;
      const typedText = (customText ?? input).trim();
      if ((!typedText && currentAtts.length === 0) || sending) return;

      const effectiveText =
        typedText || 'Please read the attached question photo/file and explain the solution step-by-step.';

      setErrorMsg(null);
      setLastFailedPayload(null);
      setStreamingReply('');
      setPendingText(
        currentAtts.length > 0
          ? `${effectiveText} (${currentAtts.length} ${currentAtts.length === 1 ? 'file' : 'files'} attached)`
          : effectiveText
      );
      setSending(true);

      const nowIso = new Date().toISOString();
      const targetSessionId = activeSession?.id || `tutor_${Date.now()}`;
      const attNames = currentAtts.map((a) => a.name);

      // Immediately store the asked question in the dedicated Asked Questions column
      const askedEntry: AskedQuestionEntry = {
        id: `aq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        question: effectiveText,
        subject,
        timestamp: nowIso,
        sessionId: targetSessionId,
        ...(attNames.length > 0 ? { attachmentNames: attNames } : {}),
      };
      setLocalAskedQuestions((prev) => {
        const next = [askedEntry, ...prev].slice(0, 150);
        saveAskedQuestionsList(profile.uid, next);
        return next;
      });

      const userMsg: TutorMessage = {
        role: 'user',
        text: effectiveText,
        timestamp: nowIso,
        ...(currentAtts.length > 0
          ? {
              attachments: currentAtts.map((a) => ({ name: a.name, mimeType: a.mimeType })),
            }
          : {}),
      };

      const previewList = currentAtts.map((a) => a.previewUrl).filter((u): u is string => Boolean(u));
      if (previewList.length > 0) {
        setMessagePreviews((prev) => ({ ...prev, [nowIso]: previewList }));
      }

      const existingHistory = activeSession?.messages || [];
      tutorAbortRef.current?.abort();
      const abortController = new AbortController();
      tutorAbortRef.current = abortController;

      try {
        const data = await streamAiTutor(
          {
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
            history: existingHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
            attachments: currentAtts.map((a) => ({
              mimeType: a.mimeType,
              data: a.data,
              name: a.name,
            })),
          },
          (partialText) => {
            setStreamingReply(partialText);
            if (chatScrollRef.current) {
              chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
            }
          },
          { signal: abortController.signal }
        );
        if (currentAtts.length > 0) {
          recordDevicePhotosSent(currentAtts.length);
        }

        const modelMsg: TutorMessage = {
          role: 'model',
          text: data.reply,
          timestamp: new Date().toISOString(),
        };

        const isNew = !activeSession;
        const sessionTitle =
          typedText.slice(0, 60) ||
          (currentAtts[0]?.name ? `Photo Question: ${currentAtts[0].name.slice(0, 40)}` : 'Study Doubt');

        const updatedSession: TutorSession = activeSession
          ? {
              ...activeSession,
              subject,
              messages: [...activeSession.messages, userMsg, modelMsg],
            }
          : {
              id: targetSessionId,
              uid: profile.uid,
              title: sessionTitle,
              subject,
              messages: [userMsg, modelMsg],
            };

        setLocalFallbackSession(updatedSession);
        setActiveSessionId(updatedSession.id);
        if (!customText) setInput('');
        if (!overrideAttachments) setAttachments([]);

        if (autoSpeakReplies && data.reply) {
          void handleReadReplyAloud(data.reply, updatedSession.messages.length - 1);
        }

        try {
          await onSaveSession(updatedSession, isNew);
        } catch {
          showTempNotice('Reply ready! Cloud history sync is offline right now, so this chat is visible locally.');
        }
      } catch (err) {
        const errMessage = err instanceof Error ? err.message : 'Network error reaching AI Study Companion.';
        if (errMessage !== 'Generation stopped.') {
          setLastFailedPayload({ text: typedText, attachments: currentAtts });
          setErrorMsg(errMessage);
        } else {
          showTempNotice('Response stopped.');
        }
      } finally {
        if (tutorAbortRef.current === abortController) {
          tutorAbortRef.current = null;
        }
        setPendingText(null);
        setStreamingReply('');
        setSending(false);
      }
    },
    [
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
      teachingStyle,
    ]
  );

  // Read AI reply aloud (Gemini TTS with browser SpeechSynthesis fallback)
  const handleReadReplyAloud = useCallback(
    async (text: string, msgIdx: number) => {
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
        const ttsEntry = await fetchStudioTtsEntry(clean, profile.preferredLanguage, 12_000, tutorVoice);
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
      } catch {
        // Fall through to browser speech synthesis
      }

      if ('speechSynthesis' in window) {
        const targetLang = SPEECH_LANG_MAP[profile.preferredLanguage] || 'en-IN';
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = targetLang;
        utter.rate = 0.92;
        utter.pitch = getStudioVoiceOption(tutorVoice).pitchHint;
        const voices = window.speechSynthesis.getVoices?.() || [];
        const bestVoice = selectNaturalBrowserVoice(voices, targetLang, tutorVoice);
        if (bestVoice) utter.voice = bestVoice;
        utter.onend = () => setSpeakingMessageIdx(null);
        utter.onerror = () => setSpeakingMessageIdx(null);
        window.speechSynthesis.speak(utter);
      } else {
        setSpeakingMessageIdx(null);
      }
    },
    [profile.preferredLanguage, speakingMessageIdx, stopPlayback, tutorVoice]
  );

  // Handle spoken Voice Commands & dictation
  const processSpokenVoice = useCallback(
    (spokenRaw: string) => {
      const spoken = spokenRaw.trim();
      if (!spoken) return;
      const lower = spoken.toLowerCase().replace(/[.!?]+$/, '').trim();

      if (/^(take photo|open camera|capture photo|click photo|camera)$/.test(lower)) {
        showTempNotice('Voice command: Opening Camera...');
        requestWithPermission('camera', openCameraModal);
        return;
      }
      if (/^(upload file|open files|browse files|choose file|upload photo|files)$/.test(lower)) {
        showTempNotice('Voice command: Opening File Explorer...');
        requestWithPermission('files', () => void launchFileExplorer());
        return;
      }
      if (/^(send|send question|ask now|submit question)$/.test(lower)) {
        showTempNotice('Voice command: Sending question...');
        void handleSend();
        return;
      }
      if (/^(clear|clear text|clear all|reset input)$/.test(lower)) {
        setInput('');
        setAttachments([]);
        showTempNotice('Voice command: Cleared input.');
        return;
      }
      if (/^(new chat|new session|start new chat)$/.test(lower)) {
        handleNewChat();
        showTempNotice('Voice command: Started a new private session.');
        return;
      }
      if (/^(read answer|read reply|speak answer|read aloud)$/.test(lower)) {
        const msgs = activeSession?.messages || [];
        for (let idx = msgs.length - 1; idx >= 0; idx--) {
          if (msgs[idx].role === 'model') {
            showTempNotice('Voice command: Reading latest answer aloud...');
            void handleReadReplyAloud(msgs[idx].text, idx);
            return;
          }
        }
        showTempNotice('No AI reply to read yet.');
        return;
      }
      if (/^(stop reading|stop audio|be quiet|mute)$/.test(lower)) {
        stopPlayback();
        return;
      }

      // Check if student ended dictation with "send" (e.g., "What is quadratic formula send")
      const sendSuffix = spoken.match(/^(.*?)[,\s]+(send|ask now)$/i);
      if (sendSuffix && sendSuffix[1].trim().length > 3) {
        const cleanQuery = sendSuffix[1].trim();
        setInput(cleanQuery);
        void handleSend(cleanQuery);
        return;
      }

      const nextText = input.trim() ? `${input.trim()} ${spoken}` : spoken;
      setInput(nextText);
      if (autoSendVoice) {
        void handleSend(nextText);
      } else {
        showTempNotice('Voice captured! Say "Send" or tap Send.');
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeSession, autoSendVoice, handleNewChat, handleReadReplyAloud, handleSend, input, permissions, showTempNotice, stopPlayback]
  );

  const startVoiceCommand = async () => {
    if (listening) {
      stopVoiceListening();
      return;
    }
    setErrorMsg(null);
    setVoiceTranscript('');

    const winSpeech = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = winSpeech.SpeechRecognition || winSpeech.webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg('Voice commands use browser speech recognition, which is unavailable in this browser. Try Chrome or Edge.');
      return;
    }

    // Trigger explicit browser microphone permission check first if getUserMedia is present
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStream.getTracks().forEach((tr) => tr.stop());
      } catch {
        setErrorMsg('Microphone permission was denied. Allow microphone access in your browser settings to use Voice Commands.');
        return;
      }
    }

    try {
      const rec = new SpeechRec();
      rec.lang = SPEECH_LANG_MAP[profile.preferredLanguage] || 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;

      let finalCaptured = '';
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalCaptured += `${piece} `;
          } else {
            interim += piece;
          }
        }
        setVoiceTranscript((finalCaptured + interim).trim());
      };

      rec.onerror = (ev) => {
        setListening(false);
        recognitionRef.current = null;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setErrorMsg('Microphone permission blocked. Please allow microphone access to use Voice Commands.');
        } else if (ev.error && ev.error !== 'no-speech' && ev.error !== 'aborted') {
          setErrorMsg(`Voice input paused (${ev.error}). Tap Voice Command to try again.`);
        }
      };

      rec.onend = () => {
        setListening(false);
        recognitionRef.current = null;
        const spoken = finalCaptured.trim();
        setVoiceTranscript('');
        if (spoken) {
          processSpokenVoice(spoken);
        }
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setErrorMsg('Unable to start microphone voice recognition.');
    }
  };

  const handleSaveReplyToNotes = async (text: string) => {
    setErrorMsg(null);
    try {
      await onSaveToNotes({
        id: `note_${Date.now()}`,
        uid: profile.uid,
        title: subject !== 'General Studies' ? `${subject} Companion Note` : 'AI Companion Note',
        subject,
        type: mode === 'summary' ? 'summary' : 'note',
        content: text,
      });
      showTempNotice('Saved explanation to My Notes.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save note.');
    }
  };

  const handleSaveReplyToMistake = async (questionText: string, explanationText: string) => {
    if (!onCaptureMistake) return;
    setErrorMsg(null);
    try {
      const nowMs = Date.now();
      await onCaptureMistake({
        id: `mv_tutor_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
        uid: profile.uid,
        subject: subject || 'General Studies',
        chapter: 'AI Study Companion',
        source: 'studio_quiz',
        errorCategory: 'conceptual',
        questionPrompt: (questionText || 'AI Tutor doubt').slice(0, 500),
        studentAnswer: 'Asked for clarification in AI Chat',
        correctAnswer: explanationText.slice(0, 900),
        explanation: 'Saved from AI Study Companion for focused revision.',
        mistakeCount: 1,
        clearedCount: 0,
        status: 'active',
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      });
      showTempNotice('Saved to your Mistake Notebook for revision.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save to Mistake Notebook.');
    }
  };

  const allAskedQuestions = useMemo(() => {
    const map = new Map<string, AskedQuestionEntry>();
    for (const item of localAskedQuestions) {
      const dedupeKey = `${item.timestamp}|${item.question.trim().toLowerCase()}`;
      if (!dismissedQuestionKeys[dedupeKey] && !dismissedQuestionKeys[item.id]) {
        map.set(dedupeKey, item);
      }
    }
    const allSessions = localFallbackSession
      ? [localFallbackSession, ...sessions.filter((s) => s.id !== localFallbackSession.id)]
      : sessions;
    for (const s of allSessions) {
      for (let mIdx = 0; mIdx < (s.messages || []).length; mIdx++) {
        const msg = s.messages[mIdx];
        if (msg.role !== 'user' || !msg.text?.trim()) continue;
        const dedupeKey = `${msg.timestamp}|${msg.text.trim().toLowerCase()}`;
        if (dismissedQuestionKeys[dedupeKey]) continue;
        if (!map.has(dedupeKey)) {
          map.set(dedupeKey, {
            id: `${s.id}_u_${mIdx}`,
            question: msg.text,
            subject: s.subject || subject,
            timestamp: msg.timestamp,
            sessionId: s.id,
            ...(msg.attachments?.length ? { attachmentNames: msg.attachments.map((a) => a.name) } : {}),
          });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [dismissedQuestionKeys, localAskedQuestions, localFallbackSession, sessions, subject]);

  const filteredAskedQuestions = useMemo(() => {
    const q = askedFilter.trim().toLowerCase();
    if (!q) return allAskedQuestions;
    return allAskedQuestions.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        (item.attachmentNames || []).some((n) => n.toLowerCase().includes(q))
    );
  }, [allAskedQuestions, askedFilter]);

  const handleRemoveAskedQuestion = (entry: AskedQuestionEntry) => {
    const dedupeKey = `${entry.timestamp}|${entry.question.trim().toLowerCase()}`;
    setDismissedQuestionKeys((prev) => {
      const next = { ...prev, [dedupeKey]: true, [entry.id]: true };
      saveDismissedQuestionKeys(profile.uid, next);
      return next;
    });
    setLocalAskedQuestions((prev) => {
      const next = prev.filter(
        (item) => item.id !== entry.id && `${item.timestamp}|${item.question.trim().toLowerCase()}` !== dedupeKey
      );
      saveAskedQuestionsList(profile.uid, next);
      return next;
    });
  };

  const quickPrompts = [
    { label: 'Explain Step-by-Step', mode: 'explain', prompt: `Explain a key Class ${profile.classLevel} topic step-by-step in simple everyday words with a worked example.` },
    { label: 'Formula & Memory Trick', mode: 'mnemonic', prompt: `Give me the must-know formulas, shortcuts, and a fun memory trick for my Class ${profile.classLevel} (${profile.board}) syllabus.` },
    { label: '30s Exam Recap', mode: 'summary', prompt: `Give me a 30-second high-yield exam cheat sheet and common mistake warnings for Class ${profile.classLevel} (${profile.board}).` },
    { label: 'Create Flashcards', mode: 'flashcards', prompt: `Create 5 active-recall Q&A flashcards for Class ${profile.classLevel} (${profile.board}) revision.` },
    { label: 'Practice Questions', mode: 'practice', prompt: `Give me 3 clear practice questions for Class ${profile.classLevel} (${profile.board}) and wait for my attempt before revealing full answers.` },
  ];

  const followUpSuggestions = [
    { label: 'Give 1 real example', prompt: 'Give me 1 short real-life or numerical example for this.' },
    { label: 'Explain even simpler', prompt: 'Re-explain this in 3 super simple beginner sentences.' },
    { label: 'Quiz me with 1 MCQ', prompt: 'Ask me 1 quick board-style MCQ to test if I understood this, and wait for my answer.' },
  ];

  const permissionMeta: Record<
    CompanionPermissionType,
    { title: string; desc: string; buttonLabel: string; icon: React.ReactNode }
  > = {
    camera: {
      title: 'Allow Camera Permission',
      desc: 'Study Sphere needs access to your camera so you can take photos of textbook questions, equations, or handwritten notes for instant step-by-step help.',
      buttonLabel: 'Allow Camera & Take Photo',
      icon: <Camera className="w-6 h-6 text-sky-400" />,
    },
    files: {
      title: 'Allow File Explorer Access',
      desc: 'Study Sphere needs permission to browse your device files so you can upload saved photos, screenshots, or PDF question sheets.',
      buttonLabel: 'Allow Files & Explore',
      icon: <FolderOpen className="w-6 h-6 text-indigo-400" />,
    },
    microphone: {
      title: 'Allow Microphone & Voice Commands',
      desc: 'Study Sphere needs microphone access so you can speak your doubts aloud and control actions with voice commands ("Take photo", "Upload file", "Send", "Read answer").',
      buttonLabel: 'Allow Microphone & Listen',
      icon: <Mic className="w-6 h-6 text-emerald-400" />,
    },
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,text/markdown,.txt,.md,.csv,.json,.doc,.docx"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) {
            void addIncomingFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={cameraFileFallbackRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void addIncomingFiles(e.target.files);
            e.target.value = '';
            closeCameraModal();
          }
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-sky-400/40 flex items-center justify-center shrink-0">
            <ViggiMascot
              mood={sending ? 'sprint' : 'guiding'}
              size={38}
              talking={speakingMessageIdx !== null}
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {t.sections.tutorTitle} · Viggi AI
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              {t.classLabel} {profile.classLevel} · {profile.board} · {profile.preferredLanguage}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setChatSettingsOpen((v) => !v)}
              aria-expanded={chatSettingsOpen}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                chatSettingsOpen || autoSpeakReplies || showPermissionsPanel
                  ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Options</span>
            </button>
            {chatSettingsOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl p-3 z-40 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    if (autoSpeakReplies) stopPlayback();
                    setAutoSpeakReplies((v) => !v);
                  }}
                  className={`w-full min-h-[36px] flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    autoSpeakReplies
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {autoSpeakReplies ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    Auto-Speak Replies
                  </span>
                  <span className="text-[11px] opacity-80">{autoSpeakReplies ? 'On' : 'Off'}</span>
                </button>
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Read-Aloud Voice
                  </label>
                  <select
                    aria-label="Tutor read-aloud AI voice"
                    value={tutorVoice}
                    onChange={(e) => setTutorVoice(e.target.value as StudioVoiceId)}
                    className="w-full min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {STUDIO_AI_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowPermissionsPanel((p) => !p);
                    setChatSettingsOpen(false);
                  }}
                  className="w-full min-h-[36px] flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Device Permissions
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsFullscreenChat((f) => !f)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isFullscreenChat ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreenChat ? 'Exit Full' : 'Full Screen'}</span>
          </button>
          <button
            type="button"
            onClick={handleNewChat}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl ss-btn-primary text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Permissions Control Strip */}
      {showPermissionsPanel && (
        <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Study Companion Device Permissions
            </div>
            <button
              type="button"
              onClick={() => setShowPermissionsPanel(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {(
              [
                { key: 'camera' as const, label: 'Camera (Take Photos)', icon: <Camera className="w-3.5 h-3.5 text-sky-400" /> },
                { key: 'files' as const, label: 'Device Files (Upload Pics/PDF)', icon: <FolderOpen className="w-3.5 h-3.5 text-indigo-400" /> },
                { key: 'microphone' as const, label: 'Microphone (Voice Commands)', icon: <Mic className="w-3.5 h-3.5 text-emerald-400" /> },
              ]
            ).map((item) => {
              const granted = permissions[item.key] === 'granted';
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => updatePermission(item.key, granted ? 'denied' : 'granted')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      granted
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {granted ? 'Allowed' : 'Allow'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AiEngineSelector />

      {/* Mobile-only pane switcher so phones focus on one column cleanly */}
      <div className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setMobilePane('chat')}
          className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
            mobilePane === 'chat'
              ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Chat
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('asked')}
          className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
            mobilePane === 'asked'
              ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Asked ({allAskedQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('history')}
          className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
            mobilePane === 'history'
              ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          History ({sessions.length})
        </button>
      </div>

      <div className={isFullscreenChat ? 'fixed inset-0 z-50 bg-slate-50 dark:bg-[#070B16] p-3 sm:p-5 flex flex-col' : 'grid grid-cols-1 lg:grid-cols-12 gap-5'}>
        {isFullscreenChat && (
          <div className="flex items-center justify-between gap-2 pb-3 shrink-0">
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-indigo-500" /> Study Sphere AI Chat · Full Screen
            </span>
            <button
              type="button"
              onClick={() => setIsFullscreenChat(false)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 text-xs font-semibold cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Exit Full Screen
            </button>
          </div>
        )}
        {/* Column 1: Past Chats History */}
        <aside
          className={`${
            isFullscreenChat
              ? 'hidden'
              : mobilePane === 'history'
                ? 'block'
                : 'hidden lg:block'
          } lg:col-span-3 order-3 lg:order-1 ss-glass-panel rounded-2xl p-4 space-y-3`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Past Chats ({sessions.filter((s) => !chatMeta.hidden[s.id]).length})
            </div>
            <button
              type="button"
              onClick={() => {
                handleNewChat();
                setMobilePane('chat');
              }}
              className="min-h-[36px] px-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <MessageSquarePlus className="w-3 h-3" /> New
            </button>
          </div>
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={chatSearchQuery}
                onChange={(e) => setChatSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 pl-8 pr-2.5 text-xs"
              />
            </div>
            <select
              aria-label="Filter chats by subject"
              value={chatSubjectFilter}
              onChange={(e) => setChatSubjectFilter(e.target.value)}
              className="w-full min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-2 text-[11px]"
            >
              <option value="All">All Subjects</option>
              {Array.from(new Set(sessions.map((s) => s.subject || 'General Studies'))).map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {(() => {
              const q = chatSearchQuery.trim().toLowerCase();
              const visible = sessions
                .filter((s) => !chatMeta.hidden[s.id])
                .filter((s) => chatSubjectFilter === 'All' || (s.subject || 'General Studies') === chatSubjectFilter)
                .filter((s) => {
                  if (!q) return true;
                  const title = (chatMeta.titles[s.id] || s.title || '').toLowerCase();
                  return (
                    title.includes(q) ||
                    (s.subject || '').toLowerCase().includes(q) ||
                    (s.messages || []).some((m) => (m.text || '').toLowerCase().includes(q))
                  );
                })
                .sort((a, b) => Number(Boolean(chatMeta.pinned[b.id])) - Number(Boolean(chatMeta.pinned[a.id])));

              if (visible.length === 0) {
                return <p className="text-xs text-slate-500 py-4">No matching conversations.</p>;
              }

              return visible.map((s) => {
                const displayTitle = chatMeta.titles[s.id] || s.title;
                const isPinned = Boolean(chatMeta.pinned[s.id]);
                const isActive = activeSession?.id === s.id;
                return (
                  <div
                    key={s.id}
                    className={`rounded-lg px-2.5 py-2 text-xs transition-colors space-y-1.5 ${
                      isActive
                        ? 'bg-indigo-600/15 border border-indigo-500/40 text-slate-900 dark:text-white'
                        : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {renamingSessionId === s.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          className="flex-1 min-w-0 rounded border border-indigo-500 bg-white dark:bg-slate-900 px-1.5 py-1 text-[11px]"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const cleaned = renameDraft.trim();
                            if (cleaned) {
                              persistChatMeta({ ...chatMeta, titles: { ...chatMeta.titles, [s.id]: cleaned } });
                            }
                            setRenamingSessionId(null);
                          }}
                          className="p-1 text-emerald-500 cursor-pointer"
                          aria-label="Save chat name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSessionId(s.id);
                          setErrorMsg(null);
                          setMobilePane('chat');
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="truncate font-medium flex items-center gap-1">
                          {isPinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" />}
                          <span className="truncate">{displayTitle}</span>
                        </div>
                        <div className="text-[10px] opacity-70">
                          {s.subject || 'General'} · {Math.max(1, Math.floor((s.messages?.length || 0) / 2))} Q&amp;A
                        </div>
                      </button>
                    )}

                    <div className="flex items-center gap-2 pt-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() =>
                          persistChatMeta({
                            ...chatMeta,
                            pinned: { ...chatMeta.pinned, [s.id]: !isPinned },
                          })
                        }
                        className={`inline-flex items-center gap-0.5 hover:text-amber-500 cursor-pointer ${isPinned ? 'text-amber-500 font-semibold' : 'opacity-70'}`}
                      >
                        <Pin className="w-2.5 h-2.5" /> {isPinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingSessionId(s.id);
                          setRenameDraft(displayTitle);
                        }}
                        className="inline-flex items-center gap-0.5 opacity-70 hover:opacity-100 hover:text-indigo-500 cursor-pointer"
                      >
                        <Pencil className="w-2.5 h-2.5" /> Rename
                      </button>
                      {confirmDeleteSessionId === s.id ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-500 font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              persistChatMeta({
                                ...chatMeta,
                                hidden: { ...chatMeta.hidden, [s.id]: true },
                              });
                              if (activeSessionId === s.id) handleNewChat();
                              setConfirmDeleteSessionId(null);
                            }}
                            className="underline cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSessionId(null)}
                            className="text-slate-500 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSessionId(s.id)}
                          className="inline-flex items-center gap-0.5 opacity-70 hover:opacity-100 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" /> Hide
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </aside>

        {/* Column 2: Active Chat Workspace (Always starts in New Chat when opened; supports Drag & Drop) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              requestWithPermission('files', () => void addIncomingFiles(e.dataTransfer.files));
            }
          }}
          className={`${
            isFullscreenChat
              ? 'flex flex-1 min-h-0'
              : mobilePane === 'chat'
                ? 'flex lg:col-span-6 order-1 lg:order-2 min-h-[380px] h-[60dvh] lg:h-auto lg:min-h-[560px]'
                : 'hidden lg:flex lg:col-span-6 order-1 lg:order-2 min-h-[380px] h-[60dvh] lg:h-auto lg:min-h-[560px]'
          } ss-glass-panel rounded-2xl flex-col transition-colors ${
            dragActive ? 'ring-2 ring-indigo-500 bg-indigo-500/5' : ''
          }`}
        >
          <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Teaching style mode"
                value={teachingStyle}
                onChange={(e) => setTeachingStyle(e.target.value as TutorTeachingStyle)}
                className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="adaptive">Style: Adaptive Teacher</option>
                <option value="socratic">Style: Socratic (Hints First)</option>
                <option value="beginner">Style: Beginner Simple</option>
                <option value="board_coach">Style: Board Writing Coach</option>
              </select>

              <select
                aria-label="Specialized educational AI agent"
                value={agentRole}
                onChange={(e) => setAgentRole(e.target.value as TutorAgentRole)}
                className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="auto">Agent: Auto Orchestrator</option>
                <option value="study">Agent: AI Study Agent</option>
                <option value="doubt">Agent: Doubt Resolver</option>
                <option value="homework">Agent: Homework Helper</option>
                <option value="exam_coach">Agent: Exam Coach</option>
                <option value="revision">Agent: Revision Agent</option>
                <option value="career">Agent: Career Advisor</option>
                <option value="coding">Agent: Logic &amp; Coding</option>
                <option value="storyteller">Agent: Storyteller</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setTeachingStyle((s) => (s === 'socratic' ? 'adaptive' : 'socratic'))
                }
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  teachingStyle === 'socratic'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {teachingStyle === 'socratic' ? 'Socratic Mode Active' : 'Try Socratic Mode'}
              </button>

              <select
                aria-label="Explanation depth level"
                value={explainLevel}
                onChange={(e) => setExplainLevel(e.target.value as 'beginner' | 'standard' | 'advanced')}
                className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="beginner">Depth: Beginner</option>
                <option value="standard">Depth: Standard</option>
                <option value="advanced">Depth: Advanced</option>
              </select>

              <label className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={simpleEnglish}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setSimpleEnglish(next);
                    try {
                      localStorage.setItem('ss_simple_english', next ? 'true' : 'false');
                    } catch {
                      // Ignore
                    }
                  }}
                />
                Simple English
              </label>
            </div>

            <VoiceReadAloudBar
              text={
                streamingReply ||
                [...(activeSession?.messages || [])]
                  .reverse()
                  .find((m) => m.role === 'model')?.text ||
                ''
              }
              defaultLanguage={profile.preferredLanguage}
              onTranscript={(spoken) => setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))}
              compact
            />

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap">
              <span
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                  activeSession
                    ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {activeSession ? 'Saved Chat' : 'New Chat'}
              </span>
              {quickPrompts.map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    setMode(qp.mode);
                    void handleSend(qp.prompt);
                  }}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>

          <div ref={chatScrollRef} className="flex-1 p-3.5 sm:p-5 space-y-4 overflow-y-auto lg:max-h-[460px]">
            {(!activeSession || activeSession.messages.length === 0) && !pendingText ? (
              <div className="py-10 text-center space-y-3 max-w-lg mx-auto">
                <Bot className="w-9 h-9 text-indigo-500 mx-auto" />
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Ask Any Doubt by Text, Photo, File, or Voice ({profile.preferredLanguage})
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Snap a photo of a tough textbook question, upload screenshots or PDFs from your device files, or use Voice Commands to ask hands-free.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => requestWithPermission('camera', openCameraModal)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" /> Take Photo of Question
                  </button>
                  <button
                    type="button"
                    onClick={() => requestWithPermission('files', () => void launchFileExplorer())}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" /> Explore Files & Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => requestWithPermission('microphone', () => void startVoiceCommand())}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" /> Voice Command
                  </button>
                </div>
              </div>
            ) : (
              (activeSession?.messages || []).map((m, idx) => {
                const previews = messagePreviews[m.timestamp] || [];
                return (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'ss-btn-primary text-white whitespace-pre-wrap'
                          : 'ss-glass-subtle text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {m.role === 'user' && previews.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {previews.map((src, pIdx) => (
                            <img
                              key={pIdx}
                              src={src}
                              alt="Uploaded question"
                              className="max-h-36 rounded-lg border border-white/25 object-contain bg-black/20"
                            />
                          ))}
                        </div>
                      )}
                      {m.role === 'user' && m.attachments && m.attachments.length > 0 && previews.length === 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {m.attachments.map((att, aIdx) => (
                            <span
                              key={aIdx}
                              className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px]"
                            >
                              <Paperclip className="w-3 h-3" /> {att.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {m.role === 'model' ? (
                        <FormattedStudyText content={m.text} />
                      ) : (
                        m.text
                      )}
                      {m.role === 'model' && idx === (activeSession?.messages?.length || 0) - 1 && !sending && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {followUpSuggestions.map((chip) => (
                            <button
                              key={chip.label}
                              type="button"
                              onClick={() => void handleSend(chip.prompt)}
                              className="px-2.5 py-1 rounded-lg border border-indigo-400/35 bg-indigo-500/10 text-[11px] font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer"
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>
                      )}
                      {m.role === 'user' && (
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setInput(m.text);
                              showTempNotice('Message loaded into input — edit and resend.');
                            }}
                            className="inline-flex items-center gap-1 text-[10px] opacity-80 hover:opacity-100 cursor-pointer"
                          >
                            <Pencil className="w-2.5 h-2.5" /> Edit &amp; Resend
                          </button>
                        </div>
                      )}
                      {m.role === 'model' && (
                        <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                void navigator.clipboard?.writeText(m.text);
                                setCopiedMsgIdx(idx);
                                window.setTimeout(() => setCopiedMsgIdx(null), 1600);
                              } catch {
                                // Ignore clipboard errors
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                          >
                            {copiedMsgIdx === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            {copiedMsgIdx === idx ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const blob = new Blob([m.text], { type: 'text/markdown;charset=utf-8' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `study-sphere-ai-reply-${idx + 1}.md`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                          >
                            <Download className="w-3 h-3" /> Download
                          </button>
                          {idx === (activeSession?.messages?.length || 0) - 1 && !sending && (
                            <button
                              type="button"
                              onClick={() => {
                                const prevUser = [...(activeSession?.messages || [])]
                                  .slice(0, idx)
                                  .reverse()
                                  .find((msg) => msg.role === 'user');
                                if (prevUser?.text) void handleSend(prevUser.text);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" /> Regenerate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleReadReplyAloud(m.text, idx)}
                            className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {speakingMessageIdx === idx ? (
                              <>
                                <Square className="w-3 h-3" /> Stop Reading
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" /> Read Aloud
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSaveReplyToNotes(m.text)}
                            className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            <BookmarkPlus className="w-3 h-3" /> Save to Notes
                          </button>
                          {onCaptureMistake && (
                            <button
                              type="button"
                              onClick={() => {
                                const prevUser = [...(activeSession?.messages || [])]
                                  .slice(0, idx)
                                  .reverse()
                                  .find((msg) => msg.role === 'user');
                                void handleSaveReplyToMistake(prevUser?.text || '', m.text);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                            >
                              <AlertTriangle className="w-3 h-3" /> Mistake Notebook
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            {pendingText && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap bg-indigo-600/80 text-white">
                  {pendingText}
                </div>
              </div>
            )}
            {streamingReply ? (
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ss-glass-subtle text-slate-900 dark:text-slate-100 space-y-2">
                  <FormattedStudyText content={streamingReply} />
                  {sending && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={handleStopGenerating}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-400/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Square className="w-3 h-3" /> Stop
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : sending ? (
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Generating instant answer...</span>
                <button
                  type="button"
                  onClick={handleStopGenerating}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Square className="w-3 h-3" /> Stop
                </button>
              </div>
            ) : null}
          </div>

          {errorMsg && (
            <div className="mx-4 mb-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2">
              <span className="flex-1 min-w-[200px]">{errorMsg}</span>
              {lastFailedPayload && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => {
                      const currentEngine = getSavedAiEngine();
                      const nextEngine =
                        currentEngine === 'gemini-3.5-flash-lite'
                          ? 'gemini-4-hydrogen'
                          : 'gemini-3.5-flash-lite';
                      setSavedAiEngine(nextEngine);
                      void handleSend(lastFailedPayload.text, lastFailedPayload.attachments);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3" />{' '}
                    {getSavedAiEngine() === 'gemini-3.5-flash-lite' ? 'Switch to Gemini 4' : 'Use 3.5 Flash Lite'}
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => void handleSend(lastFailedPayload.text, lastFailedPayload.attachments)}
                    className="inline-flex items-center gap-1 font-semibold underline cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              )}
            </div>
          )}
          {savedNotice && (
            <div className="mx-4 mb-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              {savedNotice}
            </div>
          )}

          {/* Voice Command Listening Status */}
          {listening && (
            <div className="mx-4 mb-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold">Listening ({profile.preferredLanguage})...</span>
                <span className="text-slate-600 dark:text-slate-300">
                  {voiceTranscript || 'Speak your question, or say "Take photo", "Upload file", "Send", "Read answer", "Clear".'}
                </span>
              </div>
              <button
                type="button"
                onClick={stopVoiceListening}
                className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                <MicOff className="w-3 h-3" /> Stop
              </button>
            </div>
          )}

          {/* Pending Question Photos / Files Strip */}
          {attachments.length > 0 && (
            <div className="mx-4 mb-2 flex flex-wrap gap-2.5 pt-1">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="relative group flex items-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/8 dark:bg-slate-900/90 p-2 pr-7 text-xs"
                >
                  {att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-300 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                  )}
                  <div className="max-w-[130px]">
                    <div className="truncate font-medium text-slate-800 dark:text-slate-100">{att.name}</div>
                    <div className="text-[11px] text-slate-500">{att.sizeLabel}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((item) => item.id !== att.id))}
                    aria-label={`Remove ${att.name}`}
                    className="absolute top-1.5 right-1.5 p-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Honest URL Notice */}
          {/https?:\/\/\S+/i.test(input) && (
            <div className="mx-3 sm:mx-4 mb-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>
                Note: Live webpage crawling is not enabled here. The AI sees the link text only — paste key text or upload a PDF/screenshot for exact answers.
              </span>
            </div>
          )}

          {/* Multimodal Composer: Take Photo + Files + Voice Command + Input + Send */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => requestWithPermission('camera', openCameraModal)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Camera className="w-3.5 h-3.5 text-sky-500" />
                  <span className="sm:hidden">Camera</span>
                  <span className="hidden sm:inline">Take Photo</span>
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => requestWithPermission('files', () => void launchFileExplorer())}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Files ({attachments.length}/6</span>
                  <span className="hidden sm:inline"> · {getDevicePhotosSentToday()} sent today</span>
                  <span>)</span>
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() =>
                    listening
                      ? stopVoiceListening()
                      : requestWithPermission('microphone', () => void startVoiceCommand())
                  }
                  className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 ${
                    listening
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-emerald-500" />}
                  <span className="sm:hidden">{listening ? 'Stop' : 'Voice'}</span>
                  <span className="hidden sm:inline">{listening ? 'Stop Voice' : 'Voice Command'}</span>
                </button>
              </div>
              <label className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSendVoice}
                  onChange={(e) => setAutoSendVoice(e.target.checked)}
                  className="rounded border-slate-400"
                />
                Auto-send voice doubts
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask any doubt or attach a question photo..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={(e) => {
                  const files = e.clipboardData?.files;
                  if (files && files.length > 0) {
                    e.preventDefault();
                    void addIncomingFiles(files);
                  }
                }}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 sm:px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={sending || (!input.trim() && attachments.length === 0)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>

        {/* Column 3: Dedicated Asked Questions Storage Column */}
        <aside
          className={`${
            mobilePane === 'asked' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-3 order-2 lg:order-3 ss-glass-panel rounded-2xl p-4 flex-col gap-3 max-h-[640px]`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <HelpCircle className="w-3.5 h-3.5 text-sky-500" />
              <span>Asked Questions</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-300 text-[11px] font-bold tabular-nums">
              {allAskedQuestions.length}
            </span>
          </div>

          {allAskedQuestions.length > 0 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={askedFilter}
                onChange={(e) => setAskedFilter(e.target.value)}
                placeholder="Search your questions..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950 pl-8 pr-2.5 py-1.5 text-xs"
              />
            </div>
          )}

          <div className="flex-1 space-y-2 overflow-y-auto pr-0.5">
            {filteredAskedQuestions.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 leading-relaxed">
                {allAskedQuestions.length === 0
                  ? 'Every question you ask (typed, voice, or photo) will be stored here automatically for quick revision.'
                  : 'No asked questions match your search.'}
              </p>
            ) : (
              filteredAskedQuestions.map((aq) => {
                const matchingSession = aq.sessionId
                  ? sessions.find((s) => s.id === aq.sessionId) ||
                    (localFallbackSession?.id === aq.sessionId ? localFallbackSession : undefined)
                  : undefined;

                return (
                  <div
                    key={aq.id}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {formatQuestionTime(aq.timestamp) || 'Saved'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAskedQuestion(aq)}
                        aria-label="Remove asked question"
                        className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-slate-800 dark:text-slate-100 leading-snug line-clamp-3">
                      {aq.question}
                    </p>

                    {aq.attachmentNames && aq.attachmentNames.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {aq.attachmentNames.map((name, nIdx) => (
                          <span
                            key={nIdx}
                            className="inline-flex items-center gap-1 rounded bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-600 dark:text-slate-300 max-w-full truncate"
                          >
                            <Paperclip className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{name}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-0.5">
                      {matchingSession && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSessionId(matchingSession.id);
                            setErrorMsg(null);
                            setMobilePane('chat');
                          }}
                          className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          Open Chat
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          handleNewChat();
                          setSubject('General Studies');
                          setInput(aq.question);
                          setMobilePane('chat');
                        }}
                        className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Ask Again
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>

      {/* Permission Request Modal */}
      {permissionModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="ss-glass-panel rounded-2xl max-w-md w-full p-6 space-y-4 border border-indigo-500/30 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0">
                {permissionMeta[permissionModal.type].icon}
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {permissionMeta[permissionModal.type].title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {permissionMeta[permissionModal.type].desc}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  updatePermission(permissionModal.type, 'denied');
                  setPermissionModal(null);
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Not Now
              </button>
              <button
                type="button"
                onClick={() => {
                  const { type, onAllow } = permissionModal;
                  updatePermission(type, 'granted');
                  setPermissionModal(null);
                  onAllow();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ss-btn-primary text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {permissionMeta[permissionModal.type].buttonLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="ss-glass-panel rounded-2xl max-w-xl w-full p-5 space-y-4 border border-sky-500/30 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Camera className="w-5 h-5 text-sky-500" />
                Snap Difficult Question Photo
              </div>
              <button
                type="button"
                onClick={closeCameraModal}
                aria-label="Close camera"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cameraError ? (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3 text-xs text-amber-800 dark:text-amber-200">
                <p>{cameraError}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => cameraFileFallbackRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Choose Photo from Camera / Device
                  </button>
                  <button
                    type="button"
                    onClick={() => void startCameraPreview(cameraFacing)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/50 px-3 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Camera
                  </button>
                </div>
              </div>
            ) : capturedSnap ? (
              <div className="space-y-3">
                <img
                  src={capturedSnap.previewUrl}
                  alt="Captured question preview"
                  className="w-full max-h-[340px] object-contain rounded-xl border border-slate-700 bg-black"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCapturedSnap(null);
                      void startCameraPreview(cameraFacing);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Retake
                  </button>
                  <button
                    type="button"
                    onClick={confirmCapturedSnap}
                    className="inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Attach Photo to Question
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-[340px] object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = cameraFacing === 'environment' ? 'user' : 'environment';
                        setCameraFacing(next);
                        void startCameraPreview(next);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Switch Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraFileFallbackRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" /> Device Picker
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={captureFromVideo}
                    className="inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Camera className="w-4 h-4" /> Capture Photo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface VideosViewProps {
  profile: UserProfile;
  isDemoMode?: boolean;
  preselectedTopic?: { subject: string; chapter: string; concept: string } | null;
  syllabi?: SubjectSyllabus[];
  progressMap?: Record<string, ChapterProgress>;
  exams?: ExamRecord[];
  onVideoGenerated?: (meta: { title: string; subject: string; chapter: string; concept: string }) => void;
}

const DURATION_PRESETS: Array<{ value: VideoDurationPreset; label: string }> = [
  { value: '1min', label: '1 min Brief' },
  { value: '2min', label: '2 min Balanced' },
  { value: '3min', label: '3 min Deep' },
  { value: '5min', label: '5 min Master' },
];

const SPEED_OPTIONS = [
  { value: 0.65, label: '0.65x Very Slow' },
  { value: 0.75, label: '0.75x Slow & Clear' },
  { value: 0.9, label: '0.9x Calm' },
  { value: 1.0, label: '1.0x Normal' },
  { value: 1.25, label: '1.25x Brisk Revision' },
  { value: 1.5, label: '1.5x Fast Revision' },
];

function getScenePoints(narrationScript: string, teachingSteps?: string[]): string[] {
  if (Array.isArray(teachingSteps) && teachingSteps.length > 0) {
    return teachingSteps.map((s) => s.replace(/^\d+[\).\s-]+/, '').trim()).filter(Boolean);
  }
  return narrationScript
    .replace(/\.\.\./g, '.')
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6)
    .slice(0, 4);
}

interface SavedVideoLessonEntry {
  id: string;
  subject: string;
  chapter: string;
  concept: string;
  language?: SupportedLanguage;
  savedAt: string;
  lesson: VideoLesson;
}

const SAVED_VIDEOS_PREFIX = 'ss_saved_ai_videos_v1_';
const DEMO_WATCHED_PREFIX = 'ss_watched_videos_v1_';

function loadSavedVideoLessons(uid: string): SavedVideoLessonEntry[] {
  if (!uid || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${SAVED_VIDEOS_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedVideoLessonEntry[]) : [];
  } catch {
    return [];
  }
}

function saveVideoLessonList(uid: string, list: SavedVideoLessonEntry[]): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${SAVED_VIDEOS_PREFIX}${uid}`, JSON.stringify(list.slice(0, 15)));
  } catch {
    // Ignore storage quota errors
  }
}

function loadDemoWatchedVideos(uid: string): WatchedVideoRecord[] {
  if (!uid || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${DEMO_WATCHED_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WatchedVideoRecord[]) : [];
  } catch {
    return [];
  }
}

function saveDemoWatchedVideos(uid: string, list: WatchedVideoRecord[]): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${DEMO_WATCHED_PREFIX}${uid}`, JSON.stringify(list.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export const VideosView: React.FC<VideosViewProps> = ({
  profile,
  isDemoMode = false,
  preselectedTopic,
  syllabi = [],
  progressMap = {},
  exams = [],
  onVideoGenerated,
}) => {
  const getDefaultTopicForSubject = (subName: string) => {
    const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === subName.toLowerCase());
    const firstCh = matchedSyl?.units?.[0]?.chapters?.[0];
    if (firstCh) {
      return {
        chapter: firstCh.title,
        concept: firstCh.topics?.[0]?.title || firstCh.title,
      };
    }
    return { chapter: '', concept: '' };
  };

  const initialSub =
    preselectedTopic?.subject || (isDemoMode ? DEMO_WALKTHROUGH_TOPIC.subject : profile.subjects[0] || 'Science');
  const initialFallbackTopic = isDemoMode ? DEMO_WALKTHROUGH_TOPIC : getDefaultTopicForSubject(initialSub);

  const [subject, setSubject] = useState(initialSub);
  const [chapter, setChapter] = useState(preselectedTopic?.chapter ?? initialFallbackTopic.chapter);
  const [concept, setConcept] = useState(preselectedTopic?.concept ?? initialFallbackTopic.concept);
  const [videoLanguage, setVideoLanguage] = useState<SupportedLanguage>(profile.preferredLanguage);
  const [durationPreset, setDurationPreset] = useState<VideoDurationPreset>('2min');
  const [lesson, setLesson] = useState<VideoLesson | null>(
    isDemoMode && !preselectedTopic ? DEMO_WALKTHROUGH_LESSON : null
  );
  const [savedVideos, setSavedVideos] = useState<SavedVideoLessonEntry[]>(() =>
    loadSavedVideoLessons(profile.uid)
  );
  const [watchedHistory, setWatchedHistory] = useState<WatchedVideoRecord[]>(() =>
    isDemoMode ? loadDemoWatchedVideos(profile.uid) : []
  );
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.75);
  const [voiceName, setVoiceName] = useState<StudioVoiceId>('Kore');
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [narrationStatus, setNarrationStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [exportingVideo, setExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ pct: number; label: string } | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);
  const [exportedFilename, setExportedFilename] = useState<string>('study-sphere-lesson.webm');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCleanupRef = useRef<(() => void) | null>(null);
  const autoNextTimerRef = useRef<number | null>(null);
  const playSessionTokenRef = useRef<number>(0);
  const lastRecordedVideoKeyRef = useRef<string>('');
  const t = getTranslations(profile.preferredLanguage);

  const activeVideoKey = useMemo(
    () => buildVideoKey(profile.board, profile.classLevel, subject, chapter, concept),
    [profile.board, profile.classLevel, subject, chapter, concept]
  );

  const personalizedRecs = useMemo(
    () =>
      buildPersonalizedVideoRecommendations({
        profile,
        syllabi,
        progressMap,
        exams,
        watchedVideos: watchedHistory,
      }),
    [profile, syllabi, progressMap, exams, watchedHistory]
  );

  useEffect(() => {
    setVideoLanguage(profile.preferredLanguage);
  }, [profile.preferredLanguage]);

  useEffect(() => {
    if (isDemoMode) {
      setWatchedHistory(loadDemoWatchedVideos(profile.uid));
      return;
    }
    const unsub = subscribeToWatchedVideos(profile.uid, setWatchedHistory);
    return () => unsub();
  }, [profile.uid, isDemoMode]);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
    };
  }, [exportedVideoUrl]);

  useEffect(() => {
    if (preselectedTopic) {
      setSubject(preselectedTopic.subject);
      setChapter(preselectedTopic.chapter);
      setConcept(preselectedTopic.concept);
    }
  }, [preselectedTopic]);

  const subjectChapters = useMemo(() => {
    const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === subject.toLowerCase());
    if (!matchedSyl) return [];
    return matchedSyl.units.flatMap((u) => u.chapters.map((c) => c.title));
  }, [syllabi, subject]);

  const handleSubjectChange = (nextSub: string) => {
    const prevKnownDefaults = new Set(
      [
        DEMO_WALKTHROUGH_TOPIC.chapter,
        DEMO_WALKTHROUGH_TOPIC.concept,
        'Light — Reflection and Refraction',
        'Refraction and Snell’s Law',
        ...syllabi.flatMap((s) =>
          s.units.flatMap((u) => u.chapters.flatMap((c) => [c.title, c.topics?.[0]?.title || '']))
        ),
      ]
        .filter(Boolean)
        .map((x) => x.trim().toLowerCase())
    );
    setSubject(nextSub);
    const chTrim = chapter.trim().toLowerCase();
    const conTrim = concept.trim().toLowerCase();
    // Preserve custom typed lesson if student typed it before changing subject; otherwise switch cleanly to new subject's chapter
    const userTypedCustomChapter = Boolean(chTrim) && !prevKnownDefaults.has(chTrim);
    const userTypedCustomConcept = Boolean(conTrim) && !prevKnownDefaults.has(conTrim);
    if (!userTypedCustomChapter && !userTypedCustomConcept) {
      const nextMatched = syllabi.find((s) => s.subject.toLowerCase() === nextSub.toLowerCase());
      const firstCh = nextMatched?.units?.[0]?.chapters?.[0];
      if (firstCh) {
        setChapter(firstCh.title);
        setConcept('');
      } else {
        setChapter('');
        setConcept('');
      }
    } else if (userTypedCustomChapter && !userTypedCustomConcept) {
      setConcept('');
    } else if (!userTypedCustomChapter && userTypedCustomConcept) {
      setChapter(concept);
    }
  };

  useEffect(() => {
    if (
      profile.subjects.length > 0 &&
      !profile.subjects.includes(subject) &&
      !preselectedTopic?.subject &&
      !(isDemoMode && subject === DEMO_WALKTHROUGH_TOPIC.subject)
    ) {
      handleSubjectChange(profile.subjects[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.subjects, subject, preselectedTopic, isDemoMode]);

  const stopAudio = () => {
    playSessionTokenRef.current += 1;
    if (autoNextTimerRef.current) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    if (audioCleanupRef.current) {
      audioCleanupRef.current();
      audioCleanupRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => () => stopAudio(), []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
      applyPitchPreservation(audioRef.current);
    }
  }, [playbackSpeed]);

  const persistWatchedLesson = useCallback(
    (targetLesson: VideoLesson, meta?: { subject: string; chapter: string; concept: string }) => {
      const sub = meta?.subject || subject;
      const ch = meta?.chapter || chapter;
      const con = meta?.concept || concept;
      const key = buildVideoKey(profile.board, profile.classLevel, sub, ch, con);
      if (lastRecordedVideoKeyRef.current === key) return;
      lastRecordedVideoKeyRef.current = key;
      const entry: WatchedVideoRecord = {
        id: key,
        uid: profile.uid,
        videoKey: key,
        board: profile.board,
        classLevel: profile.classLevel,
        subject: sub,
        chapter: ch,
        concept: con,
        title: targetLesson.title,
        durationLabel: targetLesson.durationLabel,
        watchedAtMs: Date.now(),
      };
      if (isDemoMode) {
        const next = [entry, ...watchedHistory.filter((w) => w.videoKey !== key)].slice(0, 30);
        setWatchedHistory(next);
        saveDemoWatchedVideos(profile.uid, next);
      } else {
        void recordWatchedVideoInFirestore(profile.uid, {
          videoKey: key,
          board: profile.board,
          classLevel: profile.classLevel,
          subject: sub,
          chapter: ch,
          concept: con,
          title: targetLesson.title,
          durationLabel: targetLesson.durationLabel,
          watchedAtMs: entry.watchedAtMs,
        }).catch(() => {
          // Non-fatal history write failure
        });
      }
    },
    [profile.uid, profile.board, profile.classLevel, subject, chapter, concept, isDemoMode, watchedHistory]
  );

  const currentScene = lesson?.scenes?.[sceneIdx];
  const currentSteps = currentScene
    ? getScenePoints(currentScene.narrationScript, currentScene.teachingSteps)
    : [];

  // Advance highlighted point cleanly while a scene is playing
  useEffect(() => {
    setActiveStepIdx(0);
    if (!playing || currentSteps.length <= 1) return;
    const msPerStep = Math.max(2200, Math.round(4200 / playbackSpeed));
    const interval = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev < currentSteps.length - 1 ? prev + 1 : prev));
    }, msPerStep);
    return () => window.clearInterval(interval);
  }, [playing, sceneIdx, playbackSpeed, currentSteps.length]);

  const playSceneNarration = async (
    idxToPlay: number,
    targetLesson: VideoLesson,
    speedOverride?: number,
    voiceOverride?: StudioVoiceId
  ) => {
    const scene = targetLesson.scenes?.[idxToPlay];
    if (!scene) return;
    persistWatchedLesson(targetLesson);
    stopAudio();
    const myToken = playSessionTokenRef.current;
    const activeSpeed = speedOverride ?? playbackSpeed;
    const activeVoice = voiceOverride ?? voiceName;

    const handleSceneComplete = () => {
      if (playSessionTokenRef.current !== myToken) return;
      if (autoAdvance && idxToPlay < targetLesson.scenes.length - 1) {
        setNarrationStatus('Pausing briefly before next scene...');
        autoNextTimerRef.current = window.setTimeout(() => {
          if (playSessionTokenRef.current !== myToken) return;
          const nextIdx = idxToPlay + 1;
          setSceneIdx(nextIdx);
          void playSceneNarration(nextIdx, targetLesson, activeSpeed, activeVoice);
        }, 1800);
      } else {
        setPlaying(false);
        setNarrationStatus('');
      }
    };

    if (muted) {
      setNarrationStatus(`Reading mode (${activeSpeed}x pace)`);
      const stepCount = Math.max(2, getScenePoints(scene.narrationScript, scene.teachingSteps).length);
      autoNextTimerRef.current = window.setTimeout(
        handleSceneComplete,
        Math.round((stepCount * 4200) / activeSpeed)
      );
      return;
    }

    setNarrationStatus(`Loading ${videoLanguage} (${activeVoice}) HD studio voice (${activeSpeed}x)...`);
    const nextScene = targetLesson.scenes?.[idxToPlay + 1];
    if (nextScene) {
      prefetchStudioTts(nextScene.narrationScript, videoLanguage, activeVoice);
    }

    try {
      const ttsEntry = await fetchStudioTtsEntry(scene.narrationScript, videoLanguage, 12_000, activeVoice);
      if (playSessionTokenRef.current !== myToken) return;
      if (ttsEntry) {
        const audio = new Audio(ttsEntry.blobUrl);
        audio.playbackRate = activeSpeed;
        applyPitchPreservation(audio);
        audioCleanupRef.current = connectStudioVocalEnhancer(audio);
        audioRef.current = audio;
        setNarrationStatus(`Playing ${videoLanguage} · ${activeVoice} HD Voice (${activeSpeed}x)`);
        audio.onended = handleSceneComplete;
        await audio.play();
        return;
      }
    } catch {
      // Fall back to Web Speech API below
    }

    if (playSessionTokenRef.current !== myToken) return;
    const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (canSpeak) {
      const targetLang = SPEECH_LANG_MAP[videoLanguage] || 'en-IN';
      setNarrationStatus(`Playing ${videoLanguage} (${activeVoice}) Narration (${activeSpeed}x)`);
      const utter = new SpeechSynthesisUtterance(scene.narrationScript);
      utter.lang = targetLang;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const matchingVoice = selectNaturalBrowserVoice(voices, targetLang, activeVoice);
      if (matchingVoice) utter.voice = matchingVoice;
      utter.rate = Math.max(0.7, Math.min(1.45, activeSpeed));
      utter.pitch = getStudioVoiceOption(activeVoice).pitchHint;
      utter.onend = handleSceneComplete;
      window.speechSynthesis.speak(utter);
    } else {
      setNarrationStatus('Audio unavailable in this browser; follow the numbered points below.');
      const stepCount = Math.max(2, getScenePoints(scene.narrationScript, scene.teachingSteps).length);
      autoNextTimerRef.current = window.setTimeout(
        handleSceneComplete,
        Math.round((stepCount * 4200) / activeSpeed)
      );
    }
  };

  const generateLesson = async (
    langOverride?: SupportedLanguage,
    topicOverride?: { subject: string; chapter: string; concept: string },
    presetOverride?: VideoDurationPreset
  ) => {
    const activeLang = langOverride || videoLanguage;
    const activeSub = (topicOverride?.subject ?? subject).trim() || 'General';
    const rawCh = (topicOverride?.chapter ?? chapter).trim();
    const rawCon = (topicOverride?.concept ?? concept).trim();

    if (!rawCh && !rawCon) {
      setErrorMsg('Please type a Lesson, Chapter, or Topic name (in English, Telugu, or Hindi) to generate your video.');
      return;
    }

    const activeCh = rawCh || rawCon;
    const activeCon = rawCon || rawCh;
    const activePreset = presetOverride || durationPreset;

    if (topicOverride) {
      setSubject(topicOverride.subject);
      setChapter(topicOverride.chapter);
      setConcept(topicOverride.concept);
    }

    stopAudio();
    setLoading(true);
    setErrorMsg(null);
    setQuizAnswers({});
    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
      setExportedVideoUrl(null);
    }
    try {
      const data = await postAiJson<VideoLesson>('/api/ai/video-lesson', {
        subject: activeSub,
        chapter: activeCh,
        concept: activeCon,
        typedLesson: rawCon || rawCh,
        classLevel: profile.classLevel,
        board: profile.board,
        language: activeLang,
        durationPreset: activePreset,
        favoriteFilmIndustry: profile.favoriteFilmIndustry,
        favoriteMovieCharacter: profile.favoriteMovieCharacter,
      });
      setLesson(data);
      setSceneIdx(0);
      setPlaying(false);
      setNarrationStatus(`Ready in ${activeLang} (${activePreset}) — tap "Play Scene" or "Create Video (.webm)" to watch anytime.`);
      persistWatchedLesson(data, { subject: activeSub, chapter: activeCh, concept: activeCon });
      onVideoGenerated?.({
        title: data.title || activeCon,
        subject: activeSub,
        chapter: activeCh,
        concept: activeCon,
      });
      const entry: SavedVideoLessonEntry = {
        id: `vid_${Date.now()}`,
        subject: activeSub,
        chapter: activeCh,
        concept: activeCon,
        language: activeLang,
        savedAt: new Date().toISOString(),
        lesson: data,
      };
      const deduped = [
        entry,
        ...savedVideos.filter(
          (v) =>
            !(
              v.subject.toLowerCase() === activeSub.toLowerCase() &&
              v.concept.toLowerCase() === activeCon.toLowerCase() &&
              (v.language || profile.preferredLanguage) === activeLang
            )
        ),
      ].slice(0, 15);
      setSavedVideos(deduped);
      saveVideoLessonList(profile.uid, deduped);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error generating animated AI teaching lesson.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportVideoFile = async () => {
    if (!lesson || exportingVideo) return;
    setExportingVideo(true);
    setErrorMsg(null);
    setExportProgress({ pct: 0, label: 'Preparing free AI video renderer...' });
    try {
      const result = await exportVideoLessonToWebM(lesson, {
        playbackSpeed,
        language: videoLanguage,
        voiceName,
        subject,
        chapter,
        concept,
        onProgress: (pct, label) => setExportProgress({ pct, label }),
      });
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
      const url = URL.createObjectURL(result.blob);
      setExportedVideoUrl(url);
      setExportedFilename(result.filename);
      setExportProgress(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to render downloadable video file.');
      setExportProgress(null);
    } finally {
      setExportingVideo(false);
    }
  };

  const handleGenerateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateLesson();
  };

  const togglePlay = () => {
    if (!currentScene || !lesson) return;
    if (playing) {
      stopAudio();
      setPlaying(false);
      setNarrationStatus('Paused');
    } else {
      setPlaying(true);
      void playSceneNarration(sceneIdx, lesson);
    }
  };

  const handleReplayScene = () => {
    if (!currentScene || !lesson) return;
    setActiveStepIdx(0);
    setPlaying(true);
    void playSceneNarration(sceneIdx, lesson);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.videosTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Subject-Authentic Gemini AI Video Lessons · Speed 0.65x–1.5x · Transcript &amp; Reviews ({videoLanguage} · $0 Free Forever)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDemoMode && (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setPlaying(false);
                setSubject(DEMO_WALKTHROUGH_TOPIC.subject);
                setChapter(DEMO_WALKTHROUGH_TOPIC.chapter);
                setConcept(DEMO_WALKTHROUGH_TOPIC.concept);
                setLesson(DEMO_WALKTHROUGH_LESSON);
                setSceneIdx(0);
                setQuizAnswers({});
                setNarrationStatus('Loaded Demo Class Walkthrough — tap Play Scene to watch how to use Study Sphere.');
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              App Walkthrough Video
            </button>
          )}
          <AiEngineSelector compact />
        </div>
      </div>

      <form
        onSubmit={handleGenerateLesson}
        className="ss-glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Subject</label>
          <select
            value={subject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/85 px-3 py-2 text-sm"
          >
            {isDemoMode && (
              <option value={DEMO_WALKTHROUGH_TOPIC.subject}>{DEMO_WALKTHROUGH_TOPIC.subject}</option>
            )}
            {profile.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
            Lesson / Chapter (Telugu, Hindi, English)
          </label>
          <input
            type="text"
            list="ss-video-chapter-suggestions"
            value={chapter}
            onChange={(e) => {
              const nextVal = e.target.value;
              setChapter(nextVal);
              if (
                concept &&
                (concept === 'Refraction and Snell’s Law' ||
                  concept === DEMO_WALKTHROUGH_TOPIC.concept ||
                  concept === chapter)
              ) {
                setConcept('');
              }
            }}
            placeholder="e.g. మాతృభూమి, कबीर के दोहे, Real Numbers"
            className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/85 px-3 py-2 text-sm"
          />
          {subjectChapters.length > 0 && (
            <datalist id="ss-video-chapter-suggestions">
              {subjectChapters.map((chName) => (
                <option key={chName} value={chName} />
              ))}
            </datalist>
          )}
        </div>
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
            Specific Topic (Optional)
          </label>
          <input
            type="text"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Leave blank to cover full lesson"
            className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/85 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-sky-500" />
            Duration
          </label>
          <select
            aria-label="Lesson duration"
            value={durationPreset}
            onChange={(e) => setDurationPreset(e.target.value as VideoDurationPreset)}
            className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/85 px-3 py-2 text-sm"
          >
            {DURATION_PRESETS.map((dp) => (
              <option key={dp.value} value={dp.value}>
                {dp.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
            <Globe className="w-3 h-3 text-indigo-500" />
            Video Language
          </label>
          <select
            aria-label="Video language"
            value={videoLanguage}
            onChange={(e) => {
              const nextLang = e.target.value as SupportedLanguage;
              setVideoLanguage(nextLang);
              if (lesson) {
                void generateLesson(nextLang);
              }
            }}
            className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/85 px-3 py-2 text-sm"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-4 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <Film className="w-4 h-4" />
          {loading ? 'Building Video...' : 'Explain with AI Video'}
        </button>
      </form>

      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Studio HD Character &amp; Creature Engine:</strong> Synchronized articulated teachers, students &amp; living creatures with crisp Gemini studio voice ({videoLanguage} · $0 Free Forever).
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          External Veo video models require a separate paid billing key, so Study Sphere runs 100% free via Studio HD.
        </span>
      </div>

      {/* Personalized Board & Syllabus Recommendations */}
      {personalizedRecs.length > 0 && (
        <section className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 dark:bg-indigo-950/20 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-500" />
              Recommended For You ({profile.board} Class {profile.classLevel})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Prioritizes weak chapters &amp; unwatched board syllabus concepts
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {personalizedRecs.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {rec.subject} · {rec.priority === 'weak_concept' ? 'Needs Boost' : rec.priority === 'low_exam_score' ? 'Score Builder' : 'Next Syllabus'}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                    {rec.concept}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {rec.reason}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void generateLesson(videoLanguage, {
                      subject: rec.subject,
                      chapter: rec.chapter,
                      concept: rec.concept,
                    })
                  }
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-3.5 h-3.5" />
                  Generate &amp; Watch
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button
            type="button"
            disabled={loading}
            onClick={() => void generateLesson()}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/15 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {!lesson ? (
        <div className="ss-glass-panel rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 min-h-[220px] bg-slate-950">
            <img
              src="/src/assets/images/futuristic_observatory_hero_1796733532814.jpg"
              alt="Study Sphere holographic open book and visual lesson studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-6 flex flex-col justify-center space-y-3">
            <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Subject-Authentic Visuals · Speed 0.65x–1.5x · Full Transcript
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Understand Every Subject at Your Exact Learning Pace
            </h2>
            <ol className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
              <li>Visuals adapt automatically to your subject — monuments &amp; timelines for History, geometry &amp; curves for Maths, flasks for Chemistry, and cells for Biology.</li>
              <li>Adjust playback speed from <strong>0.65x Very Slow</strong> up to <strong>1.5x Fast Revision</strong>, toggle Captions, or open the interactive Full Transcript.</li>
              <li>Rate any lesson, mark whether it helped, or report factual/syllabus inaccuracies directly below the player.</li>
            </ol>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="ss-glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lesson.visualEnvironment ? `${lesson.visualEnvironment} · ` : ''}
                  {lesson.durationLabel} · {videoLanguage}
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{lesson.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{lesson.simpleSummary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="Switch video playback language"
                  value={videoLanguage}
                  onChange={(e) => {
                    const nextLang = e.target.value as SupportedLanguage;
                    setVideoLanguage(nextLang);
                    void generateLesson(nextLang);
                  }}
                  className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-indigo-500 font-semibold tabular-nums">
                  Scene {sceneIdx + 1} of {lesson.scenes.length}
                </span>
              </div>
            </div>

            {/* Scene Selector Timeline Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
              {lesson.scenes.map((sc, idx) => (
                <button
                  key={sc.sceneNumber}
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setSceneIdx(idx);
                    if (playing) {
                      void playSceneNarration(idx, lesson);
                    }
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    idx === sceneIdx
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}. {sc.heading.split(' ').slice(0, 3).join(' ')}
                </button>
              ))}
            </div>

            {currentScene && (
              <>
                <StudioVideoCanvas
                  visualType={currentScene.visualType}
                  labels={currentScene.diagramLabels}
                  equation={currentScene.keyEquationOrRule}
                  activeCaption={currentSteps[activeStepIdx] || currentScene.onScreenBullet}
                  sceneHeading={currentScene.heading}
                  sceneIndex={sceneIdx}
                  totalScenes={lesson.scenes.length}
                  playing={playing}
                  subjectDomain={lesson.subjectDomain}
                  subject={subject}
                  chapter={chapter}
                  concept={concept}
                  visualEnvironment={lesson.visualEnvironment}
                  keyFigure={lesson.keyFigure}
                  isAiReconstruction={lesson.isAiReconstruction}
                  visualElements={lesson.visualElements}
                  actors={currentScene.actors}
                  characterAction={currentScene.characterAction}
                  cameraShot={currentScene.cameraShot}
                  settingBackdrop={currentScene.settingBackdrop}
                  showCaptions={showCaptions}
                  showLabels={showLabels}
                  onReplayScene={handleReplayScene}
                />

                {/* Scene Timeline Scrub Bar */}
                {lesson.scenes.length > 1 && (
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      Scene {sceneIdx + 1}/{lesson.scenes.length}
                    </span>
                    <input
                      type="range"
                      aria-label="Scrub video scenes"
                      min={0}
                      max={lesson.scenes.length - 1}
                      step={1}
                      value={sceneIdx}
                      onChange={(e) => {
                        const targetIdx = Number(e.target.value);
                        stopAudio();
                        setSceneIdx(targetIdx);
                        if (playing) {
                          void playSceneNarration(targetIdx, lesson);
                        }
                      }}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      ~{currentScene.durationSeconds}s
                    </span>
                  </div>
                )}

                {/* Player, Captions, Labels, Transcript & Speed Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPlaying(false);
                        setSceneIdx((i) => Math.max(0, i - 1));
                      }}
                      disabled={sceneIdx === 0}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                      aria-label="Previous scene"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                    >
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {playing ? 'Pause Lesson' : `Play Scene (${playbackSpeed}x)`}
                    </button>
                    <button
                      type="button"
                      onClick={handleReplayScene}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Replay current scene"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Replay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPlaying(false);
                        setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1));
                      }}
                      disabled={sceneIdx === lesson.scenes.length - 1}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                      aria-label="Next scene"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPlaying(false);
                        setMuted((m) => !m);
                      }}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                      aria-label="Toggle narration audio"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Captions, Labels, Transcript, Export Video, Voice & Speed */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowCaptions((c) => !c)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                        showCaptions
                          ? 'border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {showCaptions ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {showCaptions ? 'Captions On' : 'Captions Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLabels((l) => !l)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                        showLabels
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      {showLabels ? 'Labels On' : 'Labels Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTranscript((tr) => !tr)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                        showTranscript
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {showTranscript ? 'Hide Transcript' : 'Full Transcript'}
                    </button>
                    <button
                      type="button"
                      disabled={exportingVideo}
                      onClick={() => void handleExportVideoFile()}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer disabled:opacity-60"
                    >
                      <Film className="w-3.5 h-3.5" />
                      {exportingVideo ? 'Creating Video...' : 'Create Video (.webm)'}
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer px-1">
                      <input
                        type="checkbox"
                        checked={autoAdvance}
                        onChange={(e) => setAutoAdvance(e.target.checked)}
                        className="rounded border-slate-400"
                      />
                      Auto-next
                    </label>
                    <select
                      aria-label="Choose AI narrator voice"
                      value={voiceName}
                      onChange={(e) => {
                        const nextVoice = e.target.value as StudioVoiceId;
                        setVoiceName(nextVoice);
                        if (playing && lesson) {
                          void playSceneNarration(sceneIdx, lesson, playbackSpeed, nextVoice);
                        }
                      }}
                      className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {STUDIO_AI_VOICES.map((v) => (
                        <option key={v.id} value={v.id}>
                          Voice: {v.label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Narration speed"
                      value={playbackSpeed}
                      onChange={(e) => {
                        const nextSpeed = Number(e.target.value);
                        setPlaybackSpeed(nextSpeed);
                        if (playing && typeof window !== 'undefined' && 'speechSynthesis' in window && !audioRef.current) {
                          void playSceneNarration(sceneIdx, lesson, nextSpeed);
                        }
                      }}
                      className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {SPEED_OPTIONS.map((sp) => (
                        <option key={sp.value} value={sp.value}>
                          Speed: {sp.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Full Interactive Transcript Panel */}
                {showTranscript && (
                  <div className="rounded-xl border border-indigo-500/35 bg-slate-950/90 text-slate-100 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <span className="text-xs font-semibold text-indigo-300">
                        Complete Interactive Transcript · Tap any scene to jump &amp; listen
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {lesson.scenes.length} Scenes
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                      {lesson.scenes.map((sc, idx) => (
                        <button
                          key={sc.sceneNumber}
                          type="button"
                          onClick={() => {
                            setSceneIdx(idx);
                            setPlaying(true);
                            void playSceneNarration(idx, lesson);
                          }}
                          className={`w-full text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                            idx === sceneIdx
                              ? 'border-indigo-500 bg-indigo-500/15'
                              : 'border-slate-800 bg-slate-900/70 hover:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-300 mb-1">
                            <span>
                              Scene {sc.sceneNumber}: {sc.heading}
                            </span>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              ~{sc.durationSeconds}s
                            </span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            <FormattedStudyText inline content={sc.narrationScript} />
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {exportProgress && (
                  <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-indigo-700 dark:text-indigo-200">
                      <span>{exportProgress.label}</span>
                      <span className="tabular-nums">{exportProgress.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full ss-beam transition-all duration-150"
                        style={{ width: `${exportProgress.pct}%` }}
                      />
                    </div>
                  </div>
                )}

                {exportedVideoUrl && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        Your Free AI Video File Is Ready — Watch Offline or Save Anytime
                      </div>
                      <a
                        href={exportedVideoUrl}
                        download={exportedFilename}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Video (.webm)
                      </a>
                    </div>
                    <video
                      src={exportedVideoUrl}
                      controls
                      className="w-full max-h-72 rounded-lg border border-slate-800 bg-black"
                    />
                  </div>
                )}

                {narrationStatus && (
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                    {narrationStatus}
                  </div>
                )}

                {/* Point-Wise Step-by-Step Scene Explanation */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {currentScene.sceneNumber}. {currentScene.heading}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaybackSpeed(0.65);
                        setPlaying(true);
                        void playSceneNarration(sceneIdx, lesson, 0.65);
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Replay Extra Slowly (0.65x)
                    </button>
                  </div>
                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                    Main Idea: <FormattedStudyText inline content={currentScene.onScreenBullet} />
                  </p>
                  <ol className="space-y-2 pt-1">
                    {currentSteps.map((step, sIdx) => (
                      <li
                        key={sIdx}
                        onClick={() => setActiveStepIdx(sIdx)}
                        className={`rounded-lg border px-3 py-2 text-xs sm:text-sm leading-relaxed cursor-pointer transition-colors ${
                          playing && sIdx === activeStepIdx
                            ? 'border-indigo-500 bg-indigo-500/15 text-slate-900 dark:text-white font-medium'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">
                          {sIdx + 1}.
                        </span>
                        <FormattedStudyText inline content={step} />
                      </li>
                    ))}
                  </ol>
                  {currentScene.analogyNote && (
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
                      <strong>Context Hook:</strong>{' '}
                      <FormattedStudyText inline content={currentScene.analogyNote} />
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
              <strong>Real-World Connection:</strong>{' '}
              <FormattedStudyText inline content={lesson.realLifeExample} />
            </div>
          </div>

          {/* Follow-up Check Questions */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Follow-Up Understanding Check
            </h3>
            {lesson.followUpQuestions.map((fq, qIdx) => {
              const chosen = quizAnswers[qIdx];
              return (
                <div key={qIdx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. <FormattedStudyText inline content={fq.question} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {fq.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((p) => ({ ...p, [qIdx]: opt }))}
                        className={`min-h-[40px] text-left px-3 py-2 rounded-lg border cursor-pointer ${
                          chosen === opt
                            ? opt === fq.correctAnswer
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <FormattedStudyText inline content={opt} />
                      </button>
                    ))}
                  </div>
                  {chosen && (
                    <p className="text-slate-600 dark:text-slate-300 pt-1">
                      <strong>Explanation:</strong> <FormattedStudyText inline content={fq.explanation} />
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Stage 7: Lesson Ratings, Reviews, Helpful Votes & Accuracy Reports */}
          <VideoReviewPanel
            profile={profile}
            videoKey={activeVideoKey}
            videoTitle={lesson.title}
            subject={subject}
            isDemoMode={isDemoMode}
          />
        </div>
      )}

      {/* Watched Video History (Synced to Firestore / Demo storage) */}
      {watchedHistory.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-sky-500" />
              Watched Video History
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">{watchedHistory.length} watched</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {watchedHistory.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="text-[11px] text-sky-600 dark:text-sky-400 font-medium">
                    {item.subject} · {item.board} Class {item.classLevel}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {item.chapter}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void generateLesson(videoLanguage, {
                      subject: item.subject,
                      chapter: item.chapter,
                      concept: item.concept,
                    })
                  }
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className="w-3 h-3" />
                  Rewatch Lesson
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Offline 24/7 Saved AI Video Library */}
      {savedVideos.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-indigo-500" />
              Saved AI Video Lessons (Available Offline 24/7)
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">{savedVideos.length} saved</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedVideos.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                    {item.subject} · {item.language || 'English'} · {item.lesson.scenes.length} Scenes
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 line-clamp-2">
                    {item.lesson.title}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setSubject(item.subject);
                      setChapter(item.chapter);
                      setConcept(item.concept);
                      if (item.language) setVideoLanguage(item.language);
                      setLesson(item.lesson);
                      setSceneIdx(0);
                      setPlaying(false);
                      setQuizAnswers({});
                      setNarrationStatus('Loaded from offline library — ready to play anytime.');
                    }}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                  >
                    <Play className="w-3 h-3" /> Open Video
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = savedVideos.filter((v) => v.id !== item.id);
                      setSavedVideos(next);
                      saveVideoLessonList(profile.uid, next);
                    }}
                    className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                    aria-label="Remove saved video"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bookmark,
  Building2,
  CalendarDays,
  Camera,
  Crown,
  FileText,
  History,
  Image as ImageIcon,
  Link2,
  Lock,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Mic,
  Minimize2,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Square,
  Swords,
  Tag,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ALL_INDIA_SCHOOLS, INDIAN_STATES_AND_UTS, INDIA_UDISE_SCALE_SUMMARY } from '../../data/indianSchools';
import { LeagueSeasonsPanel } from '../LeagueSeasonsPanel';
import { compressProfileAvatarFile } from '../../lib/avatarHelper';
import {
  extractSafeLinks,
  formatBytes,
  formatDurationSeconds,
  formatSessionDateHeading,
  getChatSessionDate,
  prepareAndUploadChatMedia,
  validateSafeExternalUrl,
} from '../../lib/chatMedia';
import {
  blockPeerInFirestore,
  buildSavedItemFromDirectMessage,
  buildSavedItemFromGroupMessage,
  removeSavedChatItemFromFirestore,
  saveChatItemToFirestore,
  submitChatReportToFirestore,
  subscribeToBlockedPeers,
  subscribeToSavedChatItems,
  unblockPeerInFirestore,
} from '../../lib/savedItemsService';
import {
  buildClassRoomId,
  buildDirectChatId,
  buildSectionRoomId,
  createCommunityPost,
  deleteDirectChatMessage,
  deleteSectionChatMessage,
  ensureDirectChatThread,
  fetchSchoolsDirectory,
  fetchSectionFriends,
  formatPeerAvailability,
  getLocalDateString,
  isPeerCurrentlyAvailable,
  joinDirectorySchool,
  joinSchoolWithCode,
  registerSchool,
  sendDirectChatMessage,
  sendSectionChatMessage,
  subscribeToDirectMessages,
  subscribeToMyDirectChats,
  subscribeToSectionMessages,
} from '../../lib/firestoreService';
import {
  buildInstantCustomSchool,
  filterSchoolsByQuery,
  mergeUniqueSchools,
  searchLiveIndianSchools,
} from '../../lib/schoolDirectory';
import { getTranslations } from '../../lib/i18n';
import { ChatMessageBubble, type UnifiedBubbleMessage } from '../chat/ChatMessageBubble';
import {
  BlockedPeersModal,
  ExternalLinkModal,
  ImageLightboxModal,
  ReportMessageModal,
} from '../chat/ChatModals';
import { SavedItemsDrawer } from '../chat/SavedItemsDrawer';
import { ParentPortalPanel, TeacherPortalPanel } from './RolePortalsSection';
import { UserAvatar } from '../UserAvatar';
import type {
  AppNotification,
  AvatarConfig,
  BlockedPeerRecord,
  ChatAttachmentMeta,
  ChatDeepLinkTarget,
  ChatLinkPreview,
  ChatMessageType,
  ChatReportRecord,
  CommunityPost,
  DirectChatThread,
  DirectMessage,
  ExamRecord,
  PublicProfile,
  SavedChatItem,
  School,
  SchoolAnnouncement,
  SchoolMember,
  SchoolSubmission,
  SectionMessage,
  StudentProgressSummary,
  StudyPlanItem,
  StudySquad,
  UserProfile,
} from '../../types/studySphere';
import { CoStudyFocusRoom } from '../CoStudyFocusRoom';

interface CommunityViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  members: SchoolMember[];
  announcements: SchoolAnnouncement[];
  posts: CommunityPost[];
  submissions: SchoolSubmission[];
  leaderboard: PublicProfile[];
  exams: ExamRecord[];
  studyPlans: StudyPlanItem[];
  studentSummaries?: StudentProgressSummary[];
  linkedChildren?: StudentProgressSummary[];
  linkedChildAnnouncements?: Record<string, SchoolAnnouncement[]>;
  tabJump?: {
    tab: 'school' | 'section_chat' | 'class_chat' | 'direct_chat' | 'teacher' | 'parent';
    nonce: number;
  } | null;
  onClearTabJump?: () => void;
  notifications?: AppNotification[];
  chatDeepLink?: ChatDeepLinkTarget | null;
  onClearChatDeepLink?: () => void;
  onConversationViewed?: (scope: 'direct' | 'section' | 'class', roomOrPeerId?: string) => void;
  onDirectMessageSent?: (
    peer: PublicProfile,
    chatId: string,
    previewText: string
  ) => void;
  onGroupMessageSent?: (
    scope: 'section' | 'class',
    roomId: string,
    previewText: string
  ) => void;
  onAnnouncementPublished?: (announcement: {
    title: string;
    body: string;
    type: string;
    subject?: string;
    classLevel?: string;
  }) => void;
  onApproveMember?: (memberUid: string, status: 'approved' | 'rejected') => Promise<void>;
  onReviewSubmission?: (submissionId: string, teacherMarks: number, teacherFeedback: string) => Promise<void>;
  onLinkChildByCode?: (code: string) => Promise<StudentProgressSummary | null>;
  onUnlinkChild?: (childUid: string) => Promise<void>;
  onUpdateProfileSchool: (schoolId: string, schoolName: string) => Promise<void>;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onRefreshCommunity: () => Promise<void>;
  onChallengePeer?: (peer: PublicProfile) => void;
}

function formatChatTime(raw: unknown): string {
  if (!raw) return 'Just now';
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw && typeof (raw as { toDate: () => Date }).toDate === 'function') {
    return (raw as { toDate: () => Date }).toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }
  return 'Just now';
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  profile,
  isDemoMode,
  members,
  announcements,
  posts,
  submissions,
  leaderboard,
  exams,
  studyPlans,
  studentSummaries = [],
  linkedChildren = [],
  linkedChildAnnouncements = {},
  tabJump,
  onClearTabJump,
  notifications = [],
  chatDeepLink,
  onClearChatDeepLink,
  onConversationViewed,
  onDirectMessageSent,
  onGroupMessageSent,
  onAnnouncementPublished,
  onApproveMember,
  onReviewSubmission,
  onLinkChildByCode,
  onUnlinkChild,
  onUpdateProfileSchool,
  onUpdateProfile,
  onRefreshCommunity,
  onChallengePeer,
}) => {
  const [tab, setTab] = useState<'classroom' | 'focus' | 'teacher' | 'parent'>(() =>
    profile.role === 'teacher' || profile.role === 'school_admin'
      ? 'teacher'
      : profile.role === 'parent'
      ? 'parent'
      : 'classroom'
  );
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postSubject, setPostSubject] = useState(profile.subjects[0] || 'Mathematics');

  // Chat scope: Section Group | Class & School Concept Room | 1-to-1 Direct Chat
  const [chatScope, setChatScope] = useState<'section' | 'class' | 'direct'>('class');
  const [selectedConceptTag, setSelectedConceptTag] = useState<string>('');
  const [sectionMessages, setSectionMessages] = useState<SectionMessage[]>([]);
  const [classMessages, setClassMessages] = useState<SectionMessage[]>([]);
  const [demoSectionMessages, setDemoSectionMessages] = useState<SectionMessage[]>([]);
  const [demoClassMessages, setDemoClassMessages] = useState<SectionMessage[]>([]);

  // Individual 1-to-1 Direct Chat state
  const [selectedPeerUid, setSelectedPeerUid] = useState<string | null>(null);
  const [directThreads, setDirectThreads] = useState<DirectChatThread[]>([]);
  const [readyDirectChatIds, setReadyDirectChatIds] = useState<Record<string, boolean>>({});
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [demoDirectMessages, setDemoDirectMessages] = useState<Record<string, DirectMessage[]>>({});

  // Classmates & Live Availability state
  const [sectionFriends, setSectionFriends] = useState<PublicProfile[]>([]);
  const [peerFilter, setPeerFilter] = useState<'available' | 'school' | 'class' | 'section'>('school');
  const [peerSearch, setPeerSearch] = useState('');
  const [presenceTick, setPresenceTick] = useState(0);

  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const chatPanelRef = useRef<HTMLDivElement | null>(null);

  // Stage 3: Daily Refresh & Full-Screen Chat + Search
  const [todaySessionDate, setTodaySessionDate] = useState<string>(() => getLocalDateString());
  const [selectedSessionDate, setSelectedSessionDate] = useState<string>(() => getLocalDateString());
  const [showAllDays, setShowAllDays] = useState(false);
  const [isFullscreenChat, setIsFullscreenChat] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Stage 4: Rich Messaging (Photos, Voice, PDFs/Docs, Safe Links) + Delivery & Safety
  const [stagedFile, setStagedFile] = useState<{
    file: File;
    kind: 'image' | 'document' | 'voice';
    previewUrl?: string;
    durationSec?: number;
  } | null>(null);
  const [stagedLinkUrl, setStagedLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [uploadProgressPct, setUploadProgressPct] = useState<number | null>(null);
  const [failedChatRetry, setFailedChatRetry] = useState<{ text: string; error: string } | null>(null);

  // Voice recording refs/state
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceElapsedSec, setVoiceElapsedSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<number | null>(null);
  const voiceElapsedRef = useRef<number>(0);

  // Stage 4/5: Saved Items (4 categories) & Safety Moderation (Report / Block / Link / Lightbox)
  const [savedItems, setSavedItems] = useState<SavedChatItem[]>([]);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [blockedPeers, setBlockedPeers] = useState<BlockedPeerRecord[]>([]);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [externalLinkConfirm, setExternalLinkConfirm] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    messageId: string;
    reportedUid: string;
    reportedName: string;
    excerpt: string;
  } | null>(null);
  const [submittingReport, setSubmittingReport] = useState(false);

  // School Join / Register helper
  const [schools, setSchools] = useState<School[]>([]);
  const [liveSchools, setLiveSchools] = useState<School[]>([]);
  const [liveSources, setLiveSources] = useState<{ title: string; uri: string }[]>([]);
  const [searchingLive, setSearchingLive] = useState(false);
  const [stateFilter, setStateFilter] = useState('All');
  const [schoolQuery, setSchoolQuery] = useState('');
  const [showAllIndiaBrowser, setShowAllIndiaBrowser] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState(profile.schoolId || '');
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCity, setNewSchoolCity] = useState('');
  const [newSchoolState, setNewSchoolState] = useState('Andhra Pradesh');
  const [newSchoolCode, setNewSchoolCode] = useState('STUDY-2026');
  const [notice, setNotice] = useState<string | null>(null);
  const t = getTranslations(profile.preferredLanguage);

  const sectionRoomId = useMemo(() => buildSectionRoomId(profile), [profile]);
  const classRoomId = useMemo(() => buildClassRoomId(profile), [profile]);
  const mySectionLabel = (profile.section || 'A').trim().toUpperCase();

  const { unreadClassCount, unreadSectionCount, unreadDirectTotal, unreadDirectByPeer } = useMemo(() => {
    let classCnt = 0;
    let secCnt = 0;
    let dmTotal = 0;
    const byPeer = new Map<string, number>();
    for (const n of notifications) {
      if (n.isRead || n.uid !== profile.uid) continue;
      if (n.category === 'class_chat') classCnt += 1;
      else if (n.category === 'section_chat') secCnt += 1;
      else if (n.category === 'direct_chat') {
        dmTotal += 1;
        if (n.senderUid) {
          byPeer.set(n.senderUid, (byPeer.get(n.senderUid) || 0) + 1);
        }
      }
    }
    return {
      unreadClassCount: classCnt,
      unreadSectionCount: secCnt,
      unreadDirectTotal: dmTotal,
      unreadDirectByPeer: byPeer,
    };
  }, [notifications, profile.uid]);

  useEffect(() => {
    if (!chatDeepLink) return;
    setTab('classroom');
    if (chatDeepLink.scope === 'direct' && chatDeepLink.peerUid) {
      setChatScope('direct');
      setSelectedPeerUid(chatDeepLink.peerUid);
      if (!isDemoMode) {
        const peer = leaderboard.find((p) => p.uid === chatDeepLink.peerUid);
        void ensureDirectChatThread(profile, chatDeepLink.peerUid, peer?.schoolId, peer?.classLevel).catch(() => undefined);
      }
    } else if (chatDeepLink.scope === 'section') {
      setChatScope('section');
    } else if (chatDeepLink.scope === 'class') {
      setChatScope('class');
    }
    onClearChatDeepLink?.();
  }, [chatDeepLink, isDemoMode, leaderboard, onClearChatDeepLink, profile]);

  useEffect(() => {
    if (!tabJump) return;
    if (tabJump.tab === 'teacher') {
      setTab('teacher');
    } else if (tabJump.tab === 'parent') {
      setTab('parent');
    } else {
      setTab('classroom');
      if (tabJump.tab === 'section_chat') setChatScope('section');
      else if (tabJump.tab === 'class_chat') setChatScope('class');
      else if (tabJump.tab === 'direct_chat') setChatScope('direct');
    }
    onClearTabJump?.();
  }, [tabJump, onClearTabJump]);

  useEffect(() => {
    if (tab !== 'classroom' || !onConversationViewed) return;
    if (chatScope === 'class' && unreadClassCount > 0) {
      onConversationViewed('class', classRoomId);
    } else if (chatScope === 'section' && unreadSectionCount > 0) {
      onConversationViewed('section', sectionRoomId);
    } else if (chatScope === 'direct' && selectedPeerUid && (unreadDirectByPeer.get(selectedPeerUid) || 0) > 0) {
      onConversationViewed('direct', selectedPeerUid);
    }
  }, [
    tab,
    chatScope,
    selectedPeerUid,
    classRoomId,
    sectionRoomId,
    unreadClassCount,
    unreadSectionCount,
    unreadDirectByPeer,
    onConversationViewed,
  ]);

  // Periodically refresh availability timers and roll over Daily Chat Session automatically at midnight
  useEffect(() => {
    const id = window.setInterval(() => {
      setPresenceTick((n) => n + 1);
      const nowDate = getLocalDateString();
      setTodaySessionDate((prev) => {
        if (prev !== nowDate) {
          setSelectedSessionDate((sel) => (sel === prev ? nowDate : sel));
          return nowDate;
        }
        return prev;
      });
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Clean up any active media recorder or object URL on unmount
  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Load persisted Saved Items and Blocked Peers
  useEffect(() => {
    if (isDemoMode) {
      try {
        const rawSaved = localStorage.getItem(`ss_saved_items_${profile.uid}`);
        if (rawSaved) setSavedItems(JSON.parse(rawSaved) as SavedChatItem[]);
        const rawBlocked = localStorage.getItem(`ss_blocked_peers_${profile.uid}`);
        if (rawBlocked) setBlockedPeers(JSON.parse(rawBlocked) as BlockedPeerRecord[]);
      } catch {
        // ignore localStorage read issues
      }
      return;
    }
    const unsubSaved = subscribeToSavedChatItems(profile.uid, setSavedItems);
    const unsubBlocked = subscribeToBlockedPeers(profile.uid, setBlockedPeers);
    return () => {
      unsubSaved();
      unsubBlocked();
    };
  }, [isDemoMode, profile.uid]);

  // Seed realistic demo archived messages once in demo mode so Archived Days can be explored immediately
  useEffect(() => {
    if (!isDemoMode) return;
    const yesterday = new Date(Date.now() - 86_400_000);
    const yDate = getLocalDateString(yesterday);
    setDemoClassMessages((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: `demo_arch_${yDate}_1`,
          roomId: classRoomId,
          classLevel: profile.classLevel,
          section: 'A',
          authorId: 'demo-peer-1',
          authorName: 'OrbitAce',
          conceptTag: 'Science',
          sessionDate: yDate,
          messageType: 'link',
          linkPreview: { url: 'https://ncert.nic.in/textbook.php', hostname: 'ncert.nic.in', title: 'ncert.nic.in' },
          text: 'Here is the official NCERT textbook portal for quick revision: https://ncert.nic.in/textbook.php',
          createdAt: yesterday.toISOString(),
        },
      ];
    });
  }, [isDemoMode, classRoomId, profile.classLevel]);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(postSubject)) {
      setPostSubject(profile.subjects[0]);
    }
  }, [profile.subjects, postSubject]);

  useEffect(() => {
    if (!isDemoMode) {
      fetchSchoolsDirectory().then(setSchools).catch(() => setSchools([]));
    }
  }, [isDemoMode]);

  // Subscribe to Section Group room + Class & School Concept Group room + My Direct Chat threads
  useEffect(() => {
    if (isDemoMode) {
      setSectionFriends(
        leaderboard.filter(
          (p) =>
            p.classLevel === profile.classLevel &&
            (p.section || 'A').trim().toUpperCase() === mySectionLabel
        )
      );
      return;
    }

    const unsubSection = subscribeToSectionMessages(sectionRoomId, setSectionMessages);
    const unsubClass = subscribeToSectionMessages(classRoomId, setClassMessages);
    const unsubDirectThreads = subscribeToMyDirectChats(profile.uid, setDirectThreads);

    fetchSectionFriends(profile)
      .then(setSectionFriends)
      .catch(() => {
        setSectionFriends(
          leaderboard.filter(
            (p) =>
              (!profile.schoolId || p.schoolId === profile.schoolId) &&
              p.classLevel === profile.classLevel &&
              (p.section || 'A').trim().toUpperCase() === mySectionLabel
          )
        );
      });

    return () => {
      unsubSection();
      unsubClass();
      unsubDirectThreads();
    };
  }, [isDemoMode, sectionRoomId, classRoomId, profile, leaderboard, mySectionLabel]);

  const blockedPeerUidSet = useMemo(
    () => new Set(blockedPeers.map((b) => b.peerUid)),
    [blockedPeers]
  );

  const memberRoleByUid = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) {
      if (m.status !== 'rejected') {
        map.set(m.uid, m.role);
      }
    }
    map.set(profile.uid, profile.role);
    return map;
  }, [members, profile.uid, profile.role]);

  // Unified live directory of EVERY member in the same school across ALL classes, sections, and roles
  const sameSchoolAllPeers = useMemo(() => {
    const hasRealSchool = Boolean(profile.schoolId && profile.schoolId !== 'demo_school');
    const mergedMap = new Map<string, PublicProfile>();

    const upsertPublic = (peer: PublicProfile) => {
      const existing = mergedMap.get(peer.uid);
      if (!existing) {
        mergedMap.set(peer.uid, peer);
        return;
      }
      const bestXp = Math.max(existing.xp || 0, peer.xp || 0);
      const preferIncoming = (peer.lastActiveMs || 0) >= (existing.lastActiveMs || 0);
      const base = preferIncoming ? peer : existing;
      mergedMap.set(peer.uid, {
        ...base,
        xp: bestXp,
        weeklyXp: Math.max(existing.weeklyXp || 0, peer.weeklyXp || 0),
        monthlyXp: Math.max(existing.monthlyXp || 0, peer.monthlyXp || 0),
        level: Math.max(existing.level || 1, peer.level || 1),
        streakDays: Math.max(existing.streakDays || 0, peer.streakDays || 0),
      });
    };

    for (const peer of [...leaderboard, ...sectionFriends]) {
      if (peer.uid === profile.uid) continue;
      if (hasRealSchool) {
        if (peer.schoolId !== profile.schoolId) continue;
      } else if (profile.schoolId === 'demo_school') {
        if (peer.schoolId && peer.schoolId !== 'demo_school') continue;
      } else if (peer.board !== profile.board) {
        continue;
      }
      upsertPublic(peer);
    }

    for (const m of members) {
      if (m.status === 'rejected') continue;
      if (hasRealSchool && m.schoolId && m.schoolId !== profile.schoolId) continue;
      if (!mergedMap.has(m.uid)) {
        upsertPublic({
          uid: m.uid,
          displayName: m.displayName,
          nickname: m.displayName,
          board: profile.board,
          classLevel: m.classLevel || profile.classLevel,
          academicYear: m.academicYear || profile.academicYear,
          schoolId: m.schoolId || profile.schoolId || '',
          section: m.section || 'A',
          xp: 0,
          weeklyXp: 0,
          monthlyXp: 0,
          level: 1,
          streakDays: 0,
          isOnline: false,
        });
      }
    }

    const existingMe = mergedMap.get(profile.uid);
    const myBestXp = Math.max(existingMe?.xp || 0, profile.xp || 0);
    mergedMap.set(profile.uid, {
      ...(existingMe || {}),
      uid: profile.uid,
      displayName: profile.displayName,
      nickname: profile.nickname || profile.displayName,
      avatarHue: profile.themePreferences?.accent || existingMe?.avatarHue || 'indigo',
      avatarDataUrl: profile.avatarDataUrl ?? existingMe?.avatarDataUrl,
      avatarConfig: profile.avatarConfig ?? existingMe?.avatarConfig,
      board: profile.board,
      classLevel: profile.classLevel,
      academicYear: profile.academicYear,
      schoolId: profile.schoolId || '',
      section: profile.section || 'A',
      xp: myBestXp,
      weeklyXp: Math.max(existingMe?.weeklyXp || 0, profile.weeklyXp || 0),
      monthlyXp: Math.max(existingMe?.monthlyXp || 0, profile.monthlyXp || 0),
      level: Math.max(existingMe?.level || 1, profile.level || 1),
      streakDays: Math.max(existingMe?.streakDays || 0, profile.streakDays || 0),
      isOnline: true,
      lastActiveMs: Math.max(existingMe?.lastActiveMs || 0, Date.now()),
    });

    const list = Array.from(mergedMap.values());
    list.sort((a, b) => {
      const aOnline = a.uid === profile.uid || isPeerCurrentlyAvailable(a) ? 1 : 0;
      const bOnline = b.uid === profile.uid || isPeerCurrentlyAvailable(b) ? 1 : 0;
      if (bOnline !== aOnline) return bOnline - aOnline;
      const aSameClass = a.classLevel === profile.classLevel ? 1 : 0;
      const bSameClass = b.classLevel === profile.classLevel ? 1 : 0;
      if (bSameClass !== aSameClass) return bSameClass - aSameClass;
      const aSameSec = (a.section || 'A').trim().toUpperCase() === mySectionLabel ? 1 : 0;
      const bSameSec = (b.section || 'A').trim().toUpperCase() === mySectionLabel ? 1 : 0;
      if (bSameSec !== aSameSec) return bSameSec - aSameSec;
      return (b.xp || 0) - (a.xp || 0);
    });
    return list;
  }, [leaderboard, sectionFriends, members, profile, mySectionLabel, presenceTick]);

  const classAndSchoolPeers = useMemo(
    () => sameSchoolAllPeers.filter((p) => p.classLevel === profile.classLevel),
    [sameSchoolAllPeers, profile.classLevel]
  );

  const otherClassmates = useMemo(
    () => sameSchoolAllPeers.filter((p) => p.uid !== profile.uid && !blockedPeerUidSet.has(p.uid)),
    [sameSchoolAllPeers, profile.uid, blockedPeerUidSet]
  );

  const onlineOtherPeers = useMemo(
    () => otherClassmates.filter((p) => isPeerCurrentlyAvailable(p)),
    [otherClassmates, presenceTick]
  );

  const mySectionOnlyPeers = useMemo(
    () =>
      classAndSchoolPeers.filter(
        (p) => (p.section || 'A').trim().toUpperCase() === mySectionLabel
      ),
    [classAndSchoolPeers, mySectionLabel]
  );

  const displayedPeers = useMemo(() => {
    const base =
      peerFilter === 'available'
        ? sameSchoolAllPeers.filter((p) => p.uid === profile.uid || isPeerCurrentlyAvailable(p))
        : peerFilter === 'class'
          ? classAndSchoolPeers
          : peerFilter === 'section'
            ? mySectionOnlyPeers
            : sameSchoolAllPeers;
    const q = peerSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((p) => {
      const name = (p.nickname || p.displayName).toLowerCase();
      const sec = (p.section || 'A').toLowerCase();
      const cls = `class ${p.classLevel}`.toLowerCase();
      const roleStr = (memberRoleByUid.get(p.uid) || 'student').replace('_', ' ').toLowerCase();
      return (
        name.includes(q) ||
        sec.includes(q) ||
        `section ${sec}`.includes(q) ||
        cls.includes(q) ||
        p.classLevel.toLowerCase() === q ||
        roleStr.includes(q)
      );
    });
  }, [peerFilter, sameSchoolAllPeers, classAndSchoolPeers, mySectionOnlyPeers, profile.uid, peerSearch, memberRoleByUid, presenceTick]);

  const selectedPeer = useMemo(() => {
    if (!selectedPeerUid) return null;
    return (
      sameSchoolAllPeers.find((p) => p.uid === selectedPeerUid) ||
      leaderboard.find((p) => p.uid === selectedPeerUid) ||
      null
    );
  }, [selectedPeerUid, sameSchoolAllPeers, leaderboard]);

  const activeDirectChatId = useMemo(() => {
    if (!selectedPeerUid || selectedPeerUid === profile.uid) return '';
    return buildDirectChatId(profile.uid, selectedPeerUid);
  }, [profile.uid, selectedPeerUid]);

  const activeDirectThreadReady = useMemo(() => {
    if (!activeDirectChatId) return false;
    return (
      Boolean(readyDirectChatIds[activeDirectChatId]) ||
      directThreads.some((th) => th.chatId === activeDirectChatId)
    );
  }, [activeDirectChatId, readyDirectChatIds, directThreads]);

  // Subscribe to 1-to-1 Direct Messages once the thread exists
  useEffect(() => {
    if (isDemoMode || chatScope !== 'direct' || !activeDirectChatId || !activeDirectThreadReady) {
      setDirectMessages([]);
      return;
    }
    const unsub = subscribeToDirectMessages(activeDirectChatId, setDirectMessages);
    return () => {
      unsub();
    };
  }, [isDemoMode, chatScope, activeDirectChatId, activeDirectThreadReady]);

  const activeGroupMessages = useMemo(() => {
    const raw =
      chatScope === 'section'
        ? isDemoMode
          ? demoSectionMessages
          : sectionMessages
        : isDemoMode
          ? demoClassMessages
          : classMessages;
    return raw.filter((m) => !blockedPeerUidSet.has(m.authorId));
  }, [chatScope, isDemoMode, demoSectionMessages, sectionMessages, demoClassMessages, classMessages, blockedPeerUidSet]);

  const activeDirectMessages = useMemo(() => {
    if (!activeDirectChatId) return [];
    const raw = isDemoMode ? demoDirectMessages[activeDirectChatId] || [] : directMessages;
    return raw.filter((m) => m.senderId === profile.uid || !blockedPeerUidSet.has(m.senderId));
  }, [activeDirectChatId, isDemoMode, demoDirectMessages, directMessages, profile.uid, blockedPeerUidSet]);

  // Deduplicated Daily Session Map (Today + Archived Past Days)
  const dailySessionMeta = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set(todaySessionDate, 0);
    const list = chatScope === 'direct' ? activeDirectMessages : activeGroupMessages;
    for (const m of list) {
      const d = getChatSessionDate(m.createdAt, m.sessionDate);
      counts.set(d, (counts.get(d) || 0) + 1);
    }
    const sortedDates = Array.from(counts.keys()).sort((a, b) => b.localeCompare(a));
    return {
      sortedDates,
      archivedDates: sortedDates.filter((d) => d !== todaySessionDate),
      counts,
    };
  }, [chatScope, activeDirectMessages, activeGroupMessages, todaySessionDate]);

  const filteredSessionGroupMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    return activeGroupMessages.filter((m) => {
      const msgDate = getChatSessionDate(m.createdAt, m.sessionDate);
      if (!showAllDays && !q && msgDate !== selectedSessionDate) return false;
      if (!q) return true;
      return (
        m.text.toLowerCase().includes(q) ||
        m.authorName.toLowerCase().includes(q) ||
        (m.conceptTag || '').toLowerCase().includes(q) ||
        (m.attachment?.name || '').toLowerCase().includes(q)
      );
    });
  }, [activeGroupMessages, selectedSessionDate, showAllDays, chatSearchQuery]);

  const filteredSessionDirectMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    return activeDirectMessages.filter((m) => {
      const msgDate = getChatSessionDate(m.createdAt, m.sessionDate);
      if (!showAllDays && !q && msgDate !== selectedSessionDate) return false;
      if (!q) return true;
      return (
        m.text.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        (m.conceptTag || '').toLowerCase().includes(q) ||
        (m.attachment?.name || '').toLowerCase().includes(q)
      );
    });
  }, [activeDirectMessages, selectedSessionDate, showAllDays, chatSearchQuery]);

  useEffect(() => {
    if (!highlightedMessageId) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [chatScope, filteredSessionGroupMessages.length, filteredSessionDirectMessages.length, selectedPeerUid, selectedSessionDate, highlightedMessageId]);

  const peerByUid = useMemo(() => {
    const map = new Map<string, PublicProfile>();
    for (const p of [...leaderboard, ...sectionFriends, ...sameSchoolAllPeers]) {
      map.set(p.uid, p);
    }
    return map;
  }, [leaderboard, sectionFriends, sameSchoolAllPeers]);

  const avatarByUid = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of [...leaderboard, ...sectionFriends, ...sameSchoolAllPeers]) {
      if (p.avatarDataUrl) map.set(p.uid, p.avatarDataUrl);
    }
    if (profile.avatarDataUrl) {
      map.set(profile.uid, profile.avatarDataUrl);
    }
    return map;
  }, [leaderboard, sectionFriends, sameSchoolAllPeers, profile.uid, profile.avatarDataUrl]);

  const avatarConfigByUid = useMemo(() => {
    const map = new Map<string, AvatarConfig>();
    for (const p of [...leaderboard, ...sectionFriends, ...sameSchoolAllPeers]) {
      if (p.avatarConfig) map.set(p.uid, p.avatarConfig);
    }
    if (profile.avatarConfig) {
      map.set(profile.uid, profile.avatarConfig);
    }
    return map;
  }, [leaderboard, sectionFriends, sameSchoolAllPeers, profile.uid, profile.avatarConfig]);

  const savedBySourceMsgId = useMemo(() => {
    const map = new Map<string, SavedChatItem>();
    for (const item of savedItems) {
      map.set(item.sourceMessageId, item);
    }
    return map;
  }, [savedItems]);

  const conceptOptions = useMemo(
    () => ['', 'Doubt', 'Exam Prep', ...profile.subjects],
    [profile.subjects]
  );

  const handleStartDirectChat = async (peer: PublicProfile) => {
    if (peer.uid === profile.uid) return;
    if (blockedPeerUidSet.has(peer.uid)) {
      setNotice(`Unblock ${peer.nickname || peer.displayName} in Blocked Users before starting a 1-to-1 chat.`);
      return;
    }
    setNotice(null);
    setSelectedPeerUid(peer.uid);
    setChatScope('direct');
    chatPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (isDemoMode) return;
    const chatId = buildDirectChatId(profile.uid, peer.uid);
    if (!directThreads.some((th) => th.chatId === chatId) && !readyDirectChatIds[chatId]) {
      try {
        await ensureDirectChatThread(profile, peer.uid, peer.schoolId, peer.classLevel);
        setReadyDirectChatIds((prev) => ({ ...prev, [chatId]: true }));
      } catch (err) {
        setNotice(err instanceof Error ? err.message : 'Unable to open 1-to-1 chat.');
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNotice(null);
    setAvatarUploading(true);
    try {
      const compressedDataUrl = await compressProfileAvatarFile(file);
      await onUpdateProfile({ avatarDataUrl: compressedDataUrl });
      setNotice('Profile picture updated! Classmates in your school and class can now see it.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to upload profile picture.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const clearStagedAttachment = () => {
    if (stagedFile?.previewUrl) {
      URL.revokeObjectURL(stagedFile.previewUrl);
    }
    setStagedFile(null);
  };

  const handleSelectChatFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'document'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    clearStagedAttachment();
    const previewUrl = kind === 'image' ? URL.createObjectURL(file) : undefined;
    setStagedFile({ file, kind, previewUrl });
    setFailedChatRetry(null);
  };

  const handleStartVoiceRecording = async () => {
    if (isRecordingVoice) {
      mediaRecorderRef.current?.stop();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('Voice recording requires a browser with microphone and MediaRecorder support.');
      return;
    }
    setNotice(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      voiceChunksRef.current = [];
      voiceElapsedRef.current = 0;
      setVoiceElapsedSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          voiceChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (voiceTimerRef.current) {
          window.clearInterval(voiceTimerRef.current);
          voiceTimerRef.current = null;
        }
        setIsRecordingVoice(false);
        const blobType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(voiceChunksRef.current, { type: blobType });
        if (blob.size < 200) return;
        const ext = blobType.includes('ogg') ? 'ogg' : blobType.includes('mp4') ? 'm4a' : 'webm';
        const voiceFile = new File([blob], `voice_note_${Date.now()}.${ext}`, { type: blobType.split(';')[0] });
        clearStagedAttachment();
        setStagedFile({
          file: voiceFile,
          kind: 'voice',
          previewUrl: URL.createObjectURL(blob),
          durationSec: Math.max(1, voiceElapsedRef.current),
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecordingVoice(true);
      voiceTimerRef.current = window.setInterval(() => {
        voiceElapsedRef.current += 1;
        setVoiceElapsedSec(voiceElapsedRef.current);
        if (voiceElapsedRef.current >= 90) {
          recorder.stop();
        }
      }, 1000);
    } catch {
      setNotice('Microphone permission was denied. Allow mic access in browser settings to record voice messages.');
    }
  };

  const handleToggleSaveGroupMessage = async (msg: SectionMessage) => {
    const existing = savedBySourceMsgId.get(msg.id);
    if (existing) {
      setSavedItems((prev) => {
        const next = prev.filter((item) => item.id !== existing.id);
        if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
        return next;
      });
      if (!isDemoMode) {
        await removeSavedChatItemFromFirestore(profile.uid, existing.id);
      }
      return;
    }
    const scope = chatScope === 'section' ? 'section' : 'class';
    const roomId = scope === 'section' ? sectionRoomId : classRoomId;
    const item = buildSavedItemFromGroupMessage(profile.uid, scope, roomId, msg);
    if (!item) return;
    setSavedItems((prev) => {
      const next = [item, ...prev.filter((i) => i.id !== item.id)];
      if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
      return next;
    });
    if (!isDemoMode) {
      await saveChatItemToFirestore(profile.uid, item);
    }
  };

  const handleToggleSaveDirectMessage = async (msg: DirectMessage) => {
    const existing = savedBySourceMsgId.get(msg.id);
    if (existing) {
      setSavedItems((prev) => {
        const next = prev.filter((item) => item.id !== existing.id);
        if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
        return next;
      });
      if (!isDemoMode) {
        await removeSavedChatItemFromFirestore(profile.uid, existing.id);
      }
      return;
    }
    if (!selectedPeer) return;
    const item = buildSavedItemFromDirectMessage(
      profile.uid,
      activeDirectChatId,
      selectedPeer.uid,
      selectedPeer.nickname || selectedPeer.displayName,
      msg
    );
    if (!item) return;
    setSavedItems((prev) => {
      const next = [item, ...prev.filter((i) => i.id !== item.id)];
      if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
      return next;
    });
    if (!isDemoMode) {
      await saveChatItemToFirestore(profile.uid, item);
    }
  };

  const handleRemoveSavedItem = async (itemId: string) => {
    setSavedItems((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
      return next;
    });
    if (!isDemoMode) {
      await removeSavedChatItemFromFirestore(profile.uid, itemId);
    }
  };

  const handleJumpToSavedMessage = (item: SavedChatItem) => {
    setSavedDrawerOpen(false);
    setChatSearchQuery('');
    setShowAllDays(false);
    setSelectedSessionDate(item.sessionDate || todaySessionDate);
    if (item.sourceScope === 'direct' && item.peerUid) {
      setChatScope('direct');
      setSelectedPeerUid(item.peerUid);
    } else if (item.sourceScope === 'section') {
      setChatScope('section');
    } else {
      setChatScope('class');
    }
    setHighlightedMessageId(item.sourceMessageId);
    window.setTimeout(() => {
      const el = document.getElementById(`chat-msg-${item.sourceMessageId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 180);
    window.setTimeout(() => setHighlightedMessageId(null), 3200);
  };

  const handleBlockPeer = async (peerUid: string, peerName: string) => {
    if (peerUid === profile.uid) return;
    const rec: BlockedPeerRecord = {
      uid: profile.uid,
      peerUid,
      peerName,
      blockedAtMs: Date.now(),
    };
    setBlockedPeers((prev) => {
      const next = [rec, ...prev.filter((p) => p.peerUid !== peerUid)];
      if (isDemoMode) localStorage.setItem(`ss_blocked_peers_${profile.uid}`, JSON.stringify(next));
      return next;
    });
    if (selectedPeerUid === peerUid) setSelectedPeerUid(null);
    setNotice(`Blocked ${peerName}. Their messages are hidden; manage blocked classmates anytime in Blocked Users.`);
    if (!isDemoMode) {
      await blockPeerInFirestore(profile.uid, peerUid, peerName);
    }
  };

  const handleUnblockPeer = async (peerUid: string) => {
    setBlockedPeers((prev) => {
      const next = prev.filter((p) => p.peerUid !== peerUid);
      if (isDemoMode) localStorage.setItem(`ss_blocked_peers_${profile.uid}`, JSON.stringify(next));
      return next;
    });
    if (!isDemoMode) {
      await unblockPeerInFirestore(profile.uid, peerUid);
    }
  };

  const handleSubmitMessageReport = async (reason: ChatReportRecord['reason'], details: string) => {
    if (!reportTarget) return;
    setSubmittingReport(true);
    try {
      const roomOrChatId =
        chatScope === 'direct'
          ? activeDirectChatId
          : chatScope === 'section'
            ? sectionRoomId
            : classRoomId;
      if (!isDemoMode) {
        await submitChatReportToFirestore(profile, {
          reportedUid: reportTarget.reportedUid,
          reportedName: reportTarget.reportedName,
          sourceScope: chatScope,
          roomOrChatId,
          messageId: reportTarget.messageId,
          reason,
          details,
          messageExcerpt: reportTarget.excerpt,
        });
      }
      setNotice(`Safety report submitted against message from ${reportTarget.reportedName}.`);
      setReportTarget(null);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to submit safety report.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent, overrideText?: string) => {
    e.preventDefault();
    const rawText = (overrideText ?? chatText).trim();
    const hasLinkInput = Boolean(stagedLinkUrl.trim());
    if ((!rawText && !stagedFile && !hasLinkInput) || sendingChat) return;

    if (chatScope === 'direct' && !selectedPeer) {
      setNotice('Choose a classmate from the Available or Same Class list to send a 1-to-1 message.');
      return;
    }
    if (chatScope === 'direct' && selectedPeer && blockedPeerUidSet.has(selectedPeer.uid)) {
      setNotice('This classmate is blocked. Unblock them first to send a direct message.');
      return;
    }

    let validatedLink: ChatLinkPreview | undefined;
    if (hasLinkInput) {
      const check = validateSafeExternalUrl(stagedLinkUrl);
      if (!check.valid || !check.normalized || !check.hostname) {
        setNotice(check.reason || 'Please enter a valid http:// or https:// website URL.');
        return;
      }
      validatedLink = { url: check.normalized, hostname: check.hostname, title: check.hostname };
    } else {
      const inlineLinks = extractSafeLinks(rawText);
      if (inlineLinks.length > 0) {
        validatedLink = inlineLinks[0];
      }
    }

    const composedText = validatedLink && !rawText.includes(validatedLink.url)
      ? rawText
        ? `${rawText}\n${validatedLink.url}`
        : validatedLink.url
      : rawText;

    setNotice(null);
    setFailedChatRetry(null);
    setSendingChat(true);
    const activeToday = getLocalDateString();
    setTodaySessionDate(activeToday);
    setSelectedSessionDate(activeToday);
    setShowAllDays(false);

    try {
      let uploadedAttachment: ChatAttachmentMeta | undefined;
      let messageType: ChatMessageType = validatedLink ? 'link' : 'text';

      if (stagedFile) {
        setUploadProgressPct(5);
        const scopeId =
          chatScope === 'direct'
            ? activeDirectChatId || 'direct'
            : chatScope === 'class'
              ? classRoomId
              : sectionRoomId;
        uploadedAttachment = await prepareAndUploadChatMedia({
          file: stagedFile.file,
          uid: profile.uid,
          scopeId,
          kind: stagedFile.kind,
          isDemoMode,
          durationSec: stagedFile.durationSec,
          onProgress: (pct) => setUploadProgressPct(pct),
        });
        messageType =
          stagedFile.kind === 'image'
            ? 'image'
            : stagedFile.kind === 'voice'
              ? 'voice'
              : uploadedAttachment.mimeType === 'application/pdf'
                ? 'pdf'
                : 'document';
      }

      if (chatScope === 'direct' && selectedPeer) {
        if (isDemoMode) {
          const chatId = buildDirectChatId(profile.uid, selectedPeer.uid);
          const myMsg: DirectMessage = {
            id: `demo_dm_${Date.now()}`,
            chatId,
            senderId: profile.uid,
            senderName: profile.nickname || profile.displayName,
            ...(profile.avatarDataUrl ? { senderAvatarUrl: profile.avatarDataUrl } : {}),
            recipientId: selectedPeer.uid,
            ...(selectedConceptTag ? { conceptTag: selectedConceptTag } : {}),
            sessionDate: activeToday,
            messageType,
            ...(uploadedAttachment ? { attachment: uploadedAttachment } : {}),
            ...(validatedLink ? { linkPreview: validatedLink } : {}),
            deliveryStatus: 'delivered',
            text: composedText || uploadedAttachment?.name || 'Attachment',
            createdAt: new Date().toISOString(),
          };
          setDemoDirectMessages((prev) => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), myMsg],
          }));
        } else {
          const res = await sendDirectChatMessage(
            profile,
            {
              uid: selectedPeer.uid,
              schoolId: selectedPeer.schoolId,
              classLevel: selectedPeer.classLevel,
            },
            composedText,
            selectedConceptTag || undefined,
            {
              sessionDate: activeToday,
              messageType,
              attachment: uploadedAttachment,
              linkPreview: validatedLink,
            }
          );
          if (res.chatId) {
            setReadyDirectChatIds((prev) => ({ ...prev, [res.chatId]: true }));
          }
          onDirectMessageSent?.(
            selectedPeer,
            res.chatId || buildDirectChatId(profile.uid, selectedPeer.uid),
            composedText || uploadedAttachment?.name || 'Attachment'
          );
        }
        if (isDemoMode) {
          onDirectMessageSent?.(
            selectedPeer,
            buildDirectChatId(profile.uid, selectedPeer.uid),
            composedText || uploadedAttachment?.name || 'Attachment'
          );
        }
      } else {
        const isClassScope = chatScope === 'class';
        const targetRoomId = isClassScope ? classRoomId : sectionRoomId;
        const roomSection = isClassScope ? 'ALL' : mySectionLabel;

        if (isDemoMode) {
          const demoMsg: SectionMessage = {
            id: `demo_msg_${Date.now()}`,
            roomId: targetRoomId,
            classLevel: profile.classLevel,
            section: mySectionLabel,
            authorId: profile.uid,
            authorName: profile.nickname || profile.displayName,
            ...(profile.avatarDataUrl ? { authorAvatarUrl: profile.avatarDataUrl } : {}),
            ...(selectedConceptTag ? { conceptTag: selectedConceptTag } : {}),
            sessionDate: activeToday,
            messageType,
            ...(uploadedAttachment ? { attachment: uploadedAttachment } : {}),
            ...(validatedLink ? { linkPreview: validatedLink } : {}),
            deliveryStatus: 'delivered',
            text: composedText || uploadedAttachment?.name || 'Attachment',
            createdAt: new Date().toISOString(),
          };
          if (isClassScope) {
            setDemoClassMessages((prev) => [...prev, demoMsg]);
          } else {
            setDemoSectionMessages((prev) => [...prev, demoMsg]);
          }
          onGroupMessageSent?.(
            isClassScope ? 'class' : 'section',
            targetRoomId,
            composedText || uploadedAttachment?.name || 'Attachment'
          );
        } else {
          await sendSectionChatMessage(targetRoomId, profile, composedText, {
            sectionOverride: roomSection,
            conceptTag: selectedConceptTag || undefined,
            sessionDate: activeToday,
            messageType,
            attachment: uploadedAttachment,
            linkPreview: validatedLink,
          });
          onGroupMessageSent?.(
            isClassScope ? 'class' : 'section',
            targetRoomId,
            composedText || uploadedAttachment?.name || 'Attachment'
          );
        }
      }

      setChatText('');
      setStagedLinkUrl('');
      setShowLinkInput(false);
      clearStagedAttachment();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setFailedChatRetry({ text: rawText, error: msg });
      setNotice(msg);
    } finally {
      setSendingChat(false);
      setUploadProgressPct(null);
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return;
    if (isDemoMode || !profile.schoolId) {
      setNotice('Sign in with a verified school membership to publish posts to your private classroom.');
      return;
    }
    setNotice(null);
    try {
      await createCommunityPost(profile.schoolId, {
        schoolId: profile.schoolId,
        classLevel: profile.classLevel,
        section: profile.section || 'A',
        subject: postSubject,
        title: postTitle.trim(),
        body: postBody.trim(),
        authorId: profile.uid,
        authorName: profile.nickname || profile.displayName,
      });
      setPostTitle('');
      setPostBody('');
      await onRefreshCommunity();
      setNotice('Study discussion published to your classroom.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to publish discussion post.');
    }
  };

  const allCombinedSchools = useMemo(
    () => mergeUniqueSchools(liveSchools, schools, ALL_INDIA_SCHOOLS),
    [liveSchools, schools]
  );

  const filteredDirectorySchools = useMemo(
    () => filterSchoolsByQuery(allCombinedSchools, schoolQuery, stateFilter),
    [allCombinedSchools, schoolQuery, stateFilter]
  );

  const lastAutoSchoolSearchRef = useRef('');

  useEffect(() => {
    const q = schoolQuery.trim();
    if (q.length < 2) return;
    const key = `${q.toLowerCase()}|${stateFilter}`;
    if (lastAutoSchoolSearchRef.current === key) return;

    const timer = window.setTimeout(() => {
      lastAutoSchoolSearchRef.current = key;
      setSearchingLive(true);
      searchLiveIndianSchools(q, stateFilter)
        .then((res) => {
          if (res.schools?.length) {
            setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
          }
          if (res.sources?.length) {
            setLiveSources(res.sources);
          }
        })
        .catch(() => {
          // Fallback add button stays ready
        })
        .finally(() => {
          setSearchingLive(false);
        });
    }, 280);

    return () => window.clearTimeout(timer);
  }, [schoolQuery, stateFilter]);

  const handleLiveIndiaSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? schoolQuery).trim();
    if (overrideQuery !== undefined) setSchoolQuery(overrideQuery);
    if (q.length < 2 && stateFilter === 'All') {
      setNotice('Type a school name, town, mandal, PIN code, or district (or choose a State) to search all 14.9 lakh Indian schools.');
      return;
    }
    setSearchingLive(true);
    setNotice(null);
    try {
      const res = await searchLiveIndianSchools(q, stateFilter);
      setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
      setLiveSources(res.sources || []);
      if (res.schools?.length) {
        setNotice(`Found ${res.schools.length} live schools matching "${q || stateFilter}". Tap "Connect" on your school or register any unlisted branch below.`);
      } else {
        setNotice(`No live results found for "${q}". Use the "Add & Connect Now" card or the Register form below.`);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Live school lookup failed.');
    } finally {
      setSearchingLive(false);
    }
  };

  const handleJoinSchool = async (targetSchoolId?: string) => {
    const idToJoin = targetSchoolId || selectedSchoolId;
    if (!idToJoin) return;
    const chosen = allCombinedSchools.find((s) => s.id === idToJoin);
    if (isDemoMode) {
      await onUpdateProfileSchool(idToJoin, chosen?.name || 'School');
      setNotice(`Demo preview switched to "${chosen?.name || 'School'}".`);
      return;
    }
    setNotice(null);
    try {
      const alreadyInFirestore = schools.some((s) => s.id === idToJoin);
      const status = chosen && !alreadyInFirestore
        ? await joinDirectorySchool(chosen, profile, joinCode)
        : await joinSchoolWithCode(idToJoin, profile, joinCode);
      await onUpdateProfileSchool(idToJoin, chosen?.name || 'School');
      setNotice(
        status === 'approved'
          ? `Connected to ${chosen?.name || 'your school'}! Welcome to your private classroom.`
          : 'Membership request submitted for teacher/school admin approval.'
      );
      await onRefreshCommunity();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not join school.');
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName.trim() || !newSchoolCity.trim() || isDemoMode) return;
    setNotice(null);
    try {
      const created = await registerSchool(
        {
          name: newSchoolName.trim(),
          city: newSchoolCity.trim(),
          state: newSchoolState,
          country: profile.country || 'India',
          board: profile.board,
          verificationCode: newSchoolCode.trim() || 'STUDY-2026',
          createdBy: profile.uid,
        },
        profile
      );
      await onUpdateProfileSchool(created.id, created.name);
      setNotice(`Registered "${created.name}" (${newSchoolCity.trim()}, ${newSchoolState}) with verification code ${created.verificationCode}.`);
      setSchools((p) => [created, ...p]);
      setNewSchoolName('');
      setNewSchoolCity('');
      await onRefreshCommunity();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not register school.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.communityTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.sections.communityDesc} · {profile.schoolName || 'School'} · {t.classLabel} {profile.classLevel} · {t.sectionLabel} {mySectionLabel} · {profile.academicYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setTab('classroom')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'classroom' ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Classmates & Chat
          </button>
          <button
            type="button"
            onClick={() => setTab('focus')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'focus' ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Co-Study Room
          </button>
          <button
            type="button"
            onClick={() => setTab('teacher')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'teacher' ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Teacher Portal
          </button>
          <button
            type="button"
            onClick={() => setTab('parent')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'parent' ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Parent Progress
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2.5 text-xs text-indigo-800 dark:text-indigo-200 flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-semibold hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* All-India School Directory Toggle & Join Panel */}
      <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-500" />
              All-India Schools Directory ({INDIA_UDISE_SCALE_SUMMARY.totalSchoolsLabel} UDISE+ Coverage · {allCombinedSchools.length} Loaded + Live Search)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {profile.schoolName
                ? `Current School: ${profile.schoolName} — connect with all Class ${profile.classLevel} classmates here`
                : 'Search Rajahmundry schools (Tirumala, Sri Gowthami, Bhashyam, ZPHS) or run a live search across all 14.9 lakh+ Indian schools.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllIndiaBrowser((p) => !p)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {showAllIndiaBrowser || !profile.schoolId ? 'Hide Directory' : 'Browse All-India Schools'}
          </button>
        </div>

        {(showAllIndiaBrowser || !profile.schoolId) && (
          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={schoolQuery}
                  onChange={(e) => setSchoolQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleLiveIndiaSearch();
                    }
                  }}
                  placeholder="Search school, town, mandal, district (e.g. Tirumala, Sri Gowthami, Rajahmundry)..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                aria-label="Filter schools by State or UT"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="All">All 28 States &amp; 8 UTs</option>
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void handleLiveIndiaSearch()}
                disabled={searchingLive}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
              >
                <Search className="w-3.5 h-3.5" />
                {searchingLive ? 'Searching India...' : 'Search 14.9L+ Live'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Quick find:</span>
              {['Rajahmundry', 'Tirumala', 'Sri Gowthami', 'Kakinada', 'Vijayawada', 'Hyderabad', 'Kendriya Vidyalaya'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSchoolQuery(preset)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
              {filteredDirectorySchools.slice(0, 60).map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{s.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {s.city}{s.district && s.district !== s.city ? ` (${s.district})` : ''}, {s.state || s.country}
                    </div>
                    <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {s.board} · {s.schoolType || 'Verified School'}
                      {s.udiseCode ? ` · UDISE ${s.udiseCode}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                    <span className="font-mono text-[10px] text-slate-500">{s.verificationCode}</span>
                    <button
                      type="button"
                      onClick={() => void handleJoinSchool(s.id)}
                      className="px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer"
                    >
                      {profile.schoolId === s.id ? 'Connected' : 'Connect'}
                    </button>
                  </div>
                </div>
              ))}
              {schoolQuery.trim().length >= 2 &&
                !filteredDirectorySchools.some((s) => s.name.toLowerCase() === schoolQuery.trim().toLowerCase()) && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/8 p-3.5 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        + {schoolQuery.trim()}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {searchingLive ? 'Checking live directory...' : 'Can’t see your exact branch? Add & connect immediately!'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const custom = buildInstantCustomSchool({
                          query: schoolQuery,
                          state: stateFilter,
                          board: profile.board,
                        });
                        setLiveSchools((prev) => mergeUniqueSchools([custom], prev));
                        setSelectedSchoolId(custom.id);
                        if (isDemoMode) {
                          void onUpdateProfileSchool(custom.id, custom.name);
                          setNotice(`Switched preview school to "${custom.name}".`);
                        } else {
                          void joinDirectorySchool(custom, profile, 'SCH-2026').then(() =>
                            onUpdateProfileSchool(custom.id, custom.name)
                          );
                          setNotice(`Added and connected to "${custom.name}" immediately!`);
                        }
                      }}
                      className="px-3 py-1.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-500 cursor-pointer self-start"
                    >
                      Add &amp; Connect Now
                    </button>
                  </div>
                )}
              {filteredDirectorySchools.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-3">
                  <span>
                    {searchingLive
                      ? `Searching India's directory for "${schoolQuery}"...`
                      : `No exact local match for "${schoolQuery}".`}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleLiveIndiaSearch()}
                    disabled={searchingLive}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-500 cursor-pointer"
                  >
                    {searchingLive ? 'Searching...' : 'Search 14.9L+ Live Directory'}
                  </button>
                </div>
              )}
            </div>

            {liveSources.length > 0 && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-1">
                <span>Verified sources:</span>
                {liveSources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {src.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* School Verification Panel if no school linked yet */}
      {!profile.schoolId && !isDemoMode && (
        <div className="ss-glass-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-500" />
              Join With Teacher Verification Code
            </h2>
            <select
              value={selectedSchoolId}
              onChange={(e) => setSelectedSchoolId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">Select school...</option>
              {filteredDirectorySchools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.city}{s.state ? `, ${s.state}` : ''} ({s.board})
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="School Verification Code (optional for Directory)"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => void handleJoinSchool()}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                Join
              </button>
            </div>
          </div>

          <form onSubmit={handleCreateSchool} className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              Register Any Unlisted School in India
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="School Full Name"
                value={newSchoolName}
                onChange={(e) => setNewSchoolName(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="City / Town / Village"
                value={newSchoolCity}
                onChange={(e) => setNewSchoolCity(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <select
                aria-label="Select School State or UT"
                value={newSchoolState}
                onChange={(e) => setNewSchoolState(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Unique Code (e.g. TPS-10A)"
                value={newSchoolCode}
                onChange={(e) => setNewSchoolCode(e.target.value.toUpperCase())}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Register &amp; Connect
              </button>
            </div>
          </form>
        </div>
      )}

      {tab === 'classroom' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Unified Group & 1-to-1 Individual Concept Chat Box (Supports Fullscreen & Daily Refresh) */}
            <div
              ref={chatPanelRef}
              className={
                isFullscreenChat
                  ? 'fixed inset-0 z-50 flex flex-col h-[100dvh] w-screen bg-white dark:bg-slate-950'
                  : 'ss-glass-panel rounded-2xl overflow-hidden flex flex-col'
              }
            >
              <div className="p-3.5 sm:p-5 border-b border-slate-200/80 dark:border-slate-800/80 space-y-3 shrink-0 bg-white/95 dark:bg-slate-950/95">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isFullscreenChat && (
                      <button
                        type="button"
                        onClick={() => setIsFullscreenChat(false)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back
                      </button>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 truncate">
                        {chatScope === 'direct' ? (
                          <Lock className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0" />
                        )}
                        <span className="truncate">
                          {chatScope === 'direct'
                            ? selectedPeer
                              ? `1-to-1 Chat · ${selectedPeer.nickname || selectedPeer.displayName}`
                              : 'Individual 1-to-1 Direct Chat'
                            : chatScope === 'class'
                              ? `Class ${profile.classLevel} · ${profile.schoolName || profile.board} Concept Group`
                              : `Class ${profile.classLevel} · Section ${mySectionLabel} Group`}
                        </span>
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {chatScope === 'direct'
                          ? selectedPeer
                            ? `${formatPeerAvailability(selectedPeer)} · Class ${selectedPeer.classLevel} Sec ${selectedPeer.section || 'A'}`
                            : 'Pick any available or same-class classmate for a private 1-to-1 chat.'
                          : chatScope === 'class'
                            ? `${profile.schoolName || profile.board} · Class ${profile.classLevel} across all sections`
                            : `${profile.schoolName || profile.board} · Class ${profile.classLevel}${mySectionLabel}`}
                      </p>
                    </div>
                  </div>

                  {/* Action Toolbar: Search, Saved Items (4 categories), Blocked Users, Profile Pic, Fullscreen */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowChatSearch((p) => !p)}
                      title="Search chat messages"
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        showChatSearch
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Search</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSavedDrawerOpen(true)}
                      className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Saved ({savedItems.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBlockedModalOpen(true)}
                      title="Manage blocked users"
                      className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">Blocked ({blockedPeers.length})</span>
                    </button>

                    {!isFullscreenChat && (
                      <label className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                        <Camera className="w-3.5 h-3.5" />
                        {avatarUploading ? 'Saving...' : 'Pic'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={avatarUploading}
                          onChange={(e) => void handleAvatarUpload(e)}
                          className="hidden"
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsFullscreenChat((p) => !p)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                    >
                      {isFullscreenChat ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      <span>{isFullscreenChat ? 'Exit Full Screen' : 'Full Screen'}</span>
                    </button>
                  </div>
                </div>

                {/* Group vs 1-to-1 Chat Scope Switcher */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setChatScope('class')}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${
                      chatScope === 'class'
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Class {profile.classLevel} Group</span>
                    {unreadClassCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadClassCount > 99 ? '99+' : unreadClassCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatScope('section')}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${
                      chatScope === 'section'
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Section {mySectionLabel}</span>
                    {unreadSectionCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadSectionCount > 99 ? '99+' : unreadSectionCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatScope('direct')}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${
                      chatScope === 'direct'
                        ? 'bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">1-to-1 Private</span>
                    {unreadDirectTotal > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadDirectTotal > 99 ? '99+' : unreadDirectTotal}
                      </span>
                    )}
                  </button>
                </div>

                {/* Daily Chat Refresh Banner + Archived Past Days Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold">
                    <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
                    <span>
                      {showAllDays
                        ? 'All Days History'
                        : formatSessionDateHeading(selectedSessionDate, todaySessionDate)}
                    </span>
                    {!showAllDays && selectedSessionDate === todaySessionDate && (
                      <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        · Fresh Daily Session
                      </span>
                    )}
                    {!showAllDays && selectedSessionDate !== todaySessionDate && (
                      <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                        · Archived Session (Preserved)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllDays(false);
                        setSelectedSessionDate(todaySessionDate);
                      }}
                      className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer shrink-0 ${
                        !showAllDays && selectedSessionDate === todaySessionDate
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Today ({dailySessionMeta.counts.get(todaySessionDate) || 0})
                    </button>

                    {dailySessionMeta.archivedDates.length > 0 && (
                      <select
                        aria-label="Open Archived Day Chat"
                        value={!showAllDays && selectedSessionDate !== todaySessionDate ? selectedSessionDate : ''}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          setShowAllDays(false);
                          setSelectedSessionDate(e.target.value);
                        }}
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-medium cursor-pointer"
                      >
                        <option value="">
                          Archived Days ({dailySessionMeta.archivedDates.length})
                        </option>
                        {dailySessionMeta.archivedDates.map((d) => (
                          <option key={d} value={d}>
                            {d} ({dailySessionMeta.counts.get(d) || 0} msgs)
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAllDays((p) => !p)}
                      className={`px-2.5 py-1 rounded-lg border font-medium cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                        showAllDays
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <History className="w-3 h-3" />
                      All Days
                    </button>
                  </div>
                </div>

                {/* Search across current & archived chat sessions */}
                {showChatSearch && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      placeholder="Search messages, files, senders, or concept tags across all days..."
                      className="w-full min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-8 py-1.5 text-xs"
                    />
                    {chatSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setChatSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Live Available Now Quick-Chat Strip */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Available now ({onlineOtherPeers.length}):
                  </span>
                  {onlineOtherPeers.length === 0 ? (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      No other classmates active in the last 3m — start a group note or pick a classmate from the right panel.
                    </span>
                  ) : (
                    onlineOtherPeers.map((peer) => {
                      const isSelected = chatScope === 'direct' && selectedPeerUid === peer.uid;
                      const peerUnread = unreadDirectByPeer.get(peer.uid) || 0;
                      return (
                        <button
                          key={peer.uid}
                          type="button"
                          onClick={() => void handleStartDirectChat(peer)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium shrink-0 cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                              : 'border-slate-200 dark:border-slate-700 bg-white/75 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-emerald-500/60'
                          }`}
                        >
                          <UserAvatar
                            name={peer.nickname || peer.displayName}
                            avatarDataUrl={peer.avatarDataUrl}
                            avatarConfig={peer.avatarConfig}
                            hue={peer.avatarHue}
                            size="xs"
                            isOnline
                          />
                          <span>{peer.nickname || peer.displayName}</span>
                          <span className="text-[10px] text-slate-400">Sec {peer.section || 'A'}</span>
                          {peerUnread > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                              {peerUnread}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Recent 1-to-1 Conversations Selector when in Direct mode */}
                {chatScope === 'direct' && (directThreads.length > 0 || otherClassmates.length > 0) && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                      1-to-1 Classmates:
                    </span>
                    {otherClassmates.slice(0, 12).map((peer) => {
                      const online = isPeerCurrentlyAvailable(peer);
                      const active = selectedPeerUid === peer.uid;
                      const peerUnread = unreadDirectByPeer.get(peer.uid) || 0;
                      return (
                        <button
                          key={peer.uid}
                          type="button"
                          onClick={() => void handleStartDirectChat(peer)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium shrink-0 cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          <span>{peer.nickname || peer.displayName}</span>
                          {peerUnread > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                              {peerUnread}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Scrollable Chat Messages Feed */}
              <div
                className={`p-3.5 sm:p-5 space-y-3 overflow-y-auto bg-slate-50/55 dark:bg-slate-950/40 ${
                  isFullscreenChat ? 'flex-1 min-h-0' : 'max-h-[48dvh] sm:max-h-[28rem] min-h-[240px]'
                }`}
              >
                {chatScope === 'direct' ? (
                  !selectedPeer ? (
                    <div className="py-10 text-center space-y-2.5">
                      <MessageCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Select a classmate to chat 1-to-1
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        Tap anyone in the Available now bar above or pick a Class {profile.classLevel} classmate to start.
                      </p>
                    </div>
                  ) : filteredSessionDirectMessages.length === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <MessageCircle className="w-7 h-7 text-emerald-500 mx-auto" />
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                        {chatSearchQuery
                          ? `No direct messages matching "${chatSearchQuery}"`
                          : selectedSessionDate === todaySessionDate
                            ? `Fresh daily session (${todaySessionDate}) with ${selectedPeer.nickname || selectedPeer.displayName}`
                            : `No messages on ${selectedSessionDate}`}
                      </p>
                      {dailySessionMeta.archivedDates.length > 0 && selectedSessionDate === todaySessionDate && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowAllDays(false);
                            setSelectedSessionDate(dailySessionMeta.archivedDates[0]);
                          }}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          View archived messages from {dailySessionMeta.archivedDates[0]}
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredSessionDirectMessages.map((msg) => {
                      const isMe = msg.senderId === profile.uid;
                      const resolvedAvatar = msg.senderAvatarUrl || avatarByUid.get(msg.senderId);
                      const bubbleMsg: UnifiedBubbleMessage = {
                        id: msg.id,
                        senderId: msg.senderId,
                        senderName: msg.senderName,
                        senderAvatarUrl: resolvedAvatar,
                        senderAvatarConfig: isMe ? profile.avatarConfig : avatarConfigByUid.get(msg.senderId),
                        conceptTag: msg.conceptTag,
                        messageType: msg.messageType,
                        attachment: msg.attachment,
                        linkPreview: msg.linkPreview,
                        deliveryStatus: msg.deliveryStatus,
                        text: msg.text,
                        timeLabel: formatChatTime(msg.createdAt),
                      };
                      return (
                        <ChatMessageBubble
                          key={msg.id}
                          message={bubbleMsg}
                          isMe={isMe}
                          isDirect
                          isSaved={savedBySourceMsgId.has(msg.id)}
                          isHighlighted={highlightedMessageId === msg.id}
                          isDemoMode={isDemoMode}
                          onToggleSave={() => void handleToggleSaveDirectMessage(msg)}
                          onDelete={isMe ? () => void deleteDirectChatMessage(activeDirectChatId, msg.id) : undefined}
                          onReport={
                            !isMe
                              ? () =>
                                  setReportTarget({
                                    messageId: msg.id,
                                    reportedUid: msg.senderId,
                                    reportedName: msg.senderName,
                                    excerpt: msg.text || msg.attachment?.name || 'Shared item',
                                  })
                              : undefined
                          }
                          onBlockPeer={!isMe ? () => void handleBlockPeer(msg.senderId, msg.senderName) : undefined}
                          onOpenExternalUrl={(url) => setExternalLinkConfirm(url)}
                          onPreviewImage={(url, title) => setLightboxImage({ url, title })}
                        />
                      );
                    })
                  )
                ) : filteredSessionGroupMessages.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <MessageSquare className="w-7 h-7 text-indigo-400 mx-auto" />
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {chatSearchQuery
                        ? `No messages matching "${chatSearchQuery}"`
                        : selectedSessionDate === todaySessionDate
                          ? `Fresh daily session (${todaySessionDate}) — no messages sent today yet`
                          : `No archived messages on ${selectedSessionDate}`}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Send text, study photos, voice explanations, PDFs, or safe resource links below. Past days remain archived in the date selector above.
                    </p>
                    {dailySessionMeta.archivedDates.length > 0 && selectedSessionDate === todaySessionDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowAllDays(false);
                          setSelectedSessionDate(dailySessionMeta.archivedDates[0]);
                        }}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Open previous day ({dailySessionMeta.archivedDates[0]})
                      </button>
                    )}
                  </div>
                ) : (
                  filteredSessionGroupMessages.map((msg) => {
                    const isMe = msg.authorId === profile.uid;
                    const resolvedAvatar = msg.authorAvatarUrl || avatarByUid.get(msg.authorId);
                    const authorPeer = peerByUid.get(msg.authorId);
                    const authorSec = authorPeer?.section || (msg.section !== 'ALL' ? msg.section : '');
                    const currentRoomId = chatScope === 'class' ? classRoomId : sectionRoomId;
                    const bubbleMsg: UnifiedBubbleMessage = {
                      id: msg.id,
                      senderId: msg.authorId,
                      senderName: msg.authorName,
                      senderAvatarUrl: resolvedAvatar,
                      senderAvatarConfig: isMe ? profile.avatarConfig : avatarConfigByUid.get(msg.authorId),
                      sectionLabel: chatScope === 'class' ? authorSec : undefined,
                      conceptTag: msg.conceptTag,
                      messageType: msg.messageType,
                      attachment: msg.attachment,
                      linkPreview: msg.linkPreview,
                      deliveryStatus: msg.deliveryStatus,
                      text: msg.text,
                      timeLabel: formatChatTime(msg.createdAt),
                    };
                    return (
                      <ChatMessageBubble
                        key={msg.id}
                        message={bubbleMsg}
                        isMe={isMe}
                        isOnline={isMe || (authorPeer ? isPeerCurrentlyAvailable(authorPeer) : undefined)}
                        isSaved={savedBySourceMsgId.has(msg.id)}
                        isHighlighted={highlightedMessageId === msg.id}
                        isDemoMode={isDemoMode}
                        onToggleSave={() => void handleToggleSaveGroupMessage(msg)}
                        onDelete={isMe ? () => void deleteSectionChatMessage(currentRoomId, msg.id) : undefined}
                        onReport={
                          !isMe
                            ? () =>
                                setReportTarget({
                                  messageId: msg.id,
                                  reportedUid: msg.authorId,
                                  reportedName: msg.authorName,
                                  excerpt: msg.text || msg.attachment?.name || 'Shared item',
                                })
                            : undefined
                        }
                        onBlockPeer={!isMe ? () => void handleBlockPeer(msg.authorId, msg.authorName) : undefined}
                        onOpenExternalUrl={(url) => setExternalLinkConfirm(url)}
                        onPreviewImage={(url, title) => setLightboxImage({ url, title })}
                      />
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Sticky Composer Footer (Mobile-keyboard & safe-area friendly) */}
              <div className="border-t border-slate-200/80 dark:border-slate-800/80 p-3 sm:p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5 shrink-0 bg-white/95 dark:bg-slate-950/95">
                {/* Concept Tag Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    <Tag className="w-3 h-3" />
                    Concept:
                  </span>
                  {conceptOptions.map((tag) => {
                    const label = tag || 'General';
                    const active = selectedConceptTag === tag;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setSelectedConceptTag(tag)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium shrink-0 cursor-pointer border transition-colors ${
                          active
                            ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Upload Progress / Retry / Staged Attachment Previews */}
                {uploadProgressPct !== null && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold">
                      <span>Uploading attachment...</span>
                      <span className="tabular-nums">{uploadProgressPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-150"
                        style={{ width: `${uploadProgressPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {failedChatRetry && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2">
                    <span className="truncate">Failed: {failedChatRetry.error}</span>
                    <button
                      type="button"
                      onClick={(ev) => void handleSendChatMessage(ev, failedChatRetry.text)}
                      className="font-semibold underline shrink-0 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {stagedFile && (
                  <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {stagedFile.kind === 'image' && stagedFile.previewUrl ? (
                        <img
                          src={stagedFile.previewUrl}
                          alt={stagedFile.file.name}
                          className="w-11 h-11 rounded-lg object-cover shrink-0"
                        />
                      ) : stagedFile.kind === 'voice' && stagedFile.previewUrl ? (
                        <audio controls src={stagedFile.previewUrl} className="h-8 max-w-[200px]" />
                      ) : (
                        <FileText className="w-6 h-6 text-indigo-500 shrink-0" />
                      )}
                      <div className="min-w-0 text-xs">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          {stagedFile.file.name}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {stagedFile.kind === 'voice'
                            ? `${formatDurationSeconds(stagedFile.durationSec)} · `
                            : ''}
                          {formatBytes(stagedFile.file.size)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearStagedAttachment}
                      aria-label="Remove staged attachment"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {showLinkInput && (
                  <div className="flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-indigo-500 shrink-0" />
                    <input
                      type="url"
                      value={stagedLinkUrl}
                      onChange={(e) => setStagedLinkUrl(e.target.value)}
                      placeholder="Paste safe study URL (https://ncert.nic.in/...)"
                      className="flex-1 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowLinkInput(false);
                        setStagedLinkUrl('');
                      }}
                      aria-label="Close link input"
                      className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Rich Media Controls + Text Input + Send */}
                <form onSubmit={(e) => void handleSendChatMessage(e)} className="flex items-center gap-1.5 sm:gap-2">
                  <label
                    title="Attach Photo"
                    className="min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 cursor-pointer shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={sendingChat}
                      onChange={(e) => handleSelectChatFile(e, 'image')}
                      className="hidden"
                    />
                  </label>

                  <label
                    title="Attach PDF or Document"
                    className="min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 cursor-pointer shrink-0"
                  >
                    <Paperclip className="w-4 h-4" />
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,application/pdf"
                      disabled={sendingChat}
                      onChange={(e) => handleSelectChatFile(e, 'document')}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => void handleStartVoiceRecording()}
                    title={isRecordingVoice ? 'Stop voice recording' : 'Record voice message'}
                    className={`min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1 rounded-xl border text-xs font-semibold cursor-pointer shrink-0 ${
                      isRecordingVoice
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    {isRecordingVoice ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-4 h-4" />}
                    {isRecordingVoice && <span className="tabular-nums">{formatDurationSeconds(voiceElapsedSec)}</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLinkInput((p) => !p)}
                    title="Share website link"
                    className={`min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border cursor-pointer shrink-0 ${
                      showLinkInput
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    <Link2 className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    maxLength={1000}
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    disabled={chatScope === 'direct' && !selectedPeer}
                    placeholder={
                      chatScope === 'direct'
                        ? selectedPeer
                          ? `Message ${selectedPeer.nickname || selectedPeer.displayName}...`
                          : 'Pick a classmate first...'
                        : chatScope === 'class'
                          ? `Discuss a concept with Class ${profile.classLevel}...`
                          : `Message Section ${mySectionLabel}...`
                    }
                    className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={
                      sendingChat ||
                      (!chatText.trim() && !stagedFile && !stagedLinkUrl.trim()) ||
                      (chatScope === 'direct' && !selectedPeer)
                    }
                    className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0 ${
                      chatScope === 'direct' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-indigo-600 hover:bg-indigo-500'
                    }`}
                  >
                    <Send className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    <span className="hidden sm:inline">{sendingChat ? 'Sending...' : 'Send'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Announcements & Assignments */}
            <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Classroom Announcements &amp; Assignments
              </h2>
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No announcements yet for Class {profile.classLevel} Section {mySectionLabel}.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {announcements.map((a) => (
                    <div key={a.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{a.type.toUpperCase()} · {a.subject || 'General'}</span>
                        {a.dueDate && <span>Due: {a.dueDate}</span>}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{a.body}</p>
                      <div className="text-[11px] text-slate-400">Posted by {a.authorName}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Study Discussion Feed */}
            <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-500" />
                Class {profile.classLevel} Concept Discussion Board
              </h2>
              <form onSubmit={handlePublishPost} className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={postSubject}
                    onChange={(e) => setPostSubject(e.target.value)}
                    className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                  >
                    {profile.subjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Share a concept insight or study doubt with classmates..."
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Explain what you tried or share your intuition..."
                    value={postBody}
                    onChange={(e) => setPostBody(e.target.value)}
                    className="flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Post
                  </button>
                </div>
              </form>

              {posts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Start a structured topic thread for your verified school classmates here, or use Group &amp; 1-to-1 Chat above for live conversation.
                </p>
              ) : (
                <div className="space-y-3">
                  {posts.map((p) => (
                    <div key={p.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                      <div className="text-xs text-slate-500">{p.subject} · by {p.authorName}</div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{p.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: All Same-School Members Updated Live + Full Directory */}
          <div className="lg:col-span-4 space-y-6">
            <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-500" />
                    {profile.schoolName ? `${profile.schoolName} Members` : 'Same School Roster'} ({sameSchoolAllPeers.length})
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {onlineOtherPeers.length} online right now · All classes, sections &amp; staff updated live
                  </p>
                </div>
              </div>

              {/* Filter Tabs: All School | Available Now | My Class | My Section */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPeerFilter('school')}
                  className={`min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${
                    peerFilter === 'school'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  All ({sameSchoolAllPeers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPeerFilter('available')}
                  className={`min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${
                    peerFilter === 'available'
                      ? 'bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Live ({sameSchoolAllPeers.filter((p) => p.uid === profile.uid || isPeerCurrentlyAvailable(p)).length})
                </button>
                <button
                  type="button"
                  onClick={() => setPeerFilter('class')}
                  className={`min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${
                    peerFilter === 'class'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Cls {profile.classLevel} ({classAndSchoolPeers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPeerFilter('section')}
                  className={`min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${
                    peerFilter === 'section'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Sec {mySectionLabel} ({mySectionOnlyPeers.length})
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={peerSearch}
                  onChange={(e) => setPeerSearch(e.target.value)}
                  placeholder="Find member by name, class, section, or role..."
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
                />
              </div>

              {displayedPeers.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                  {peerFilter === 'available'
                    ? 'No school members currently active in the last 3m. Switch to "All" to view or message everyone in your school.'
                    : `No matching members found. Invite classmates & teachers to join ${profile.schoolName || 'your school'}!`}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[28rem] overflow-y-auto pr-1">
                  {displayedPeers.map((friend) => {
                    const isMe = friend.uid === profile.uid;
                    const online = isMe || isPeerCurrentlyAvailable(friend);
                    const statusLabel = isMe ? 'Available now (You)' : formatPeerAvailability(friend);
                    const display = friend.nickname || friend.displayName;
                    const isDmActive = chatScope === 'direct' && selectedPeerUid === friend.uid;
                    const peerUnread = !isMe ? unreadDirectByPeer.get(friend.uid) || 0 : 0;
                    const roleSlug = memberRoleByUid.get(friend.uid) || 'student';
                    const roleLabel = roleSlug === 'school_admin' ? 'Admin' : roleSlug.charAt(0).toUpperCase() + roleSlug.slice(1);
                    return (
                      <div key={friend.uid} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar
                            name={display}
                            avatarDataUrl={friend.avatarDataUrl}
                            avatarConfig={friend.avatarConfig}
                            hue={friend.avatarHue}
                            size="sm"
                            isOnline={online}
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5">
                              <span className="truncate">
                                {display} {isMe ? '(You)' : ''}
                              </span>
                              {roleSlug !== 'student' && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold shrink-0">
                                  {roleLabel}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-slate-500 dark:text-slate-400">
                              <span className={online ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                                {statusLabel}
                              </span>
                              <span>· Cls {friend.classLevel}{friend.section || 'A'}</span>
                              <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                                · Lv.{friend.level} · {(friend.xp || 0).toLocaleString()} XP
                              </span>
                              {(friend.streakDays || 0) > 0 && (
                                <span className="tabular-nums">· {friend.streakDays}d</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {!isMe && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            {onChallengePeer && (
                              <button
                                type="button"
                                onClick={() => onChallengePeer(friend)}
                                title={`Challenge ${display} to a Live Quiz Battle`}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3 h-3" />
                                <span>Duel</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleStartDirectChat(friend)}
                              className={`relative min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 inline-flex items-center gap-1 transition-colors ${
                                isDmActive
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20'
                              }`}
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>{isDmActive ? 'Chatting' : 'Chat 1:1'}</span>
                              {peerUnread > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                                  {peerUnread}
                                </span>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                Full School Directory ({sameSchoolAllPeers.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every student, teacher, and parent in your school with live level, XP, and availability.
              </p>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1">
                {sameSchoolAllPeers.map((peer) => {
                  const isMe = peer.uid === profile.uid;
                  const roleLabel = (memberRoleByUid.get(peer.uid) || 'student').replace('_', ' ');
                  const online = isMe || isPeerCurrentlyAvailable(peer);
                  return (
                    <div key={peer.uid} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserAvatar
                          name={peer.nickname || peer.displayName}
                          avatarDataUrl={peer.avatarDataUrl || avatarByUid.get(peer.uid)}
                          avatarConfig={peer.avatarConfig || avatarConfigByUid.get(peer.uid)}
                          hue={peer.avatarHue}
                          size="xs"
                          isOnline={online}
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 dark:text-slate-100 truncate">
                            {peer.nickname || peer.displayName} {isMe ? '(You)' : ''}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate">
                            {roleLabel} · Class {peer.classLevel}{peer.section || 'A'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div className="font-semibold text-indigo-600 dark:text-indigo-400">
                          Lv.{peer.level} · {(peer.xp || 0).toLocaleString()} XP
                        </div>
                        <div className={`text-[10px] ${online ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                          {isMe ? 'Online' : formatPeerAvailability(peer)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'focus' && <CoStudyFocusRoom profile={profile} />}

      {tab === 'teacher' && (
        <TeacherPortalPanel
          profile={profile}
          isDemoMode={isDemoMode}
          members={members}
          announcements={announcements}
          submissions={submissions}
          leaderboard={leaderboard}
          studentSummaries={studentSummaries}
          onUpdateProfile={onUpdateProfile}
          onApproveMember={onApproveMember}
          onReviewSubmission={onReviewSubmission}
          onAnnouncementPublished={onAnnouncementPublished}
          onRefreshCommunity={onRefreshCommunity}
        />
      )}

      {tab === 'parent' && (
        <ParentPortalPanel
          profile={profile}
          isDemoMode={isDemoMode}
          exams={exams}
          studyPlans={studyPlans}
          announcements={announcements}
          linkedChildren={linkedChildren}
          linkedChildAnnouncements={linkedChildAnnouncements}
          onUpdateProfile={onUpdateProfile}
          onLinkChildByCode={onLinkChildByCode}
          onUnlinkChild={onUnlinkChild}
        />
      )}
      <SavedItemsDrawer
        open={savedDrawerOpen}
        items={savedItems}
        onClose={() => setSavedDrawerOpen(false)}
        onJumpToMessage={handleJumpToSavedMessage}
        onRemoveItem={(id) => void handleRemoveSavedItem(id)}
        onOpenExternalUrl={(url) => setExternalLinkConfirm(url)}
        onPreviewImage={(url, title) => setLightboxImage({ url, title })}
      />

      <ExternalLinkModal
        url={externalLinkConfirm}
        onClose={() => setExternalLinkConfirm(null)}
      />

      <ImageLightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      <ReportMessageModal
        target={reportTarget}
        submitting={submittingReport}
        onClose={() => setReportTarget(null)}
        onSubmit={handleSubmitMessageReport}
      />

      <BlockedPeersModal
        open={blockedModalOpen}
        blockedPeers={blockedPeers}
        onClose={() => setBlockedModalOpen(false)}
        onUnblock={handleUnblockPeer}
      />
    </div>
  );
};

interface LeaderboardsViewProps {
  profile: UserProfile;
  leaderboard: PublicProfile[];
  onOpenSquads?: () => void;
  onPlayLeagueQualifier?: (mode: 'tournament' | 'boss') => void;
  onRefreshAllXp?: () => Promise<void> | void;
}

export const LeaderboardsView: React.FC<LeaderboardsViewProps> = ({
  profile,
  leaderboard,
  onOpenSquads,
  onPlayLeagueQualifier,
  onRefreshAllXp,
}) => {
  const [scope, setScope] = useState<'section' | 'class' | 'school' | 'weekly' | 'monthly' | 'subject' | 'improvement'>(
    profile.schoolId ? 'school' : 'section'
  );
  const [refreshingXp, setRefreshingXp] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [squads, setSquads] = useState<StudySquad[]>([]);
  const t = getTranslations(profile.preferredLanguage);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) {
      setSelectedSubject(profile.subjects[0]);
    }
  }, [profile.subjects, selectedSubject]);

  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/squads/list?schoolId=${encodeURIComponent(profile.schoolId || '')}&classLevel=${encodeURIComponent(profile.classLevel)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { squads?: StudySquad[] } | null) => {
        if (!cancelled && data && Array.isArray(data.squads)) {
          setSquads(data.squads);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [profile.schoolId, profile.classLevel]);

  // Everyone is visible to everyone across all sections and school rankings
  const visiblePeers = useMemo(() => leaderboard, [leaderboard]);

  const filtered = visiblePeers.filter((p) => {
    if (scope === 'section') {
      return (
        (!profile.schoolId || p.schoolId === profile.schoolId) &&
        p.classLevel === profile.classLevel &&
        (p.section || 'A').trim().toUpperCase() === (profile.section || 'A').trim().toUpperCase()
      );
    }
    if (scope === 'class') {
      return (!profile.schoolId || p.schoolId === profile.schoolId) && p.classLevel === profile.classLevel;
    }
    if (scope === 'school' && profile.schoolId) {
      return p.schoolId === profile.schoolId;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (scope === 'weekly') return b.weeklyXp - a.weeklyXp;
    if (scope === 'monthly') return b.monthlyXp - a.monthlyXp;
    if (scope === 'improvement') return (b.improvementScore || 0) - (a.improvementScore || 0);
    if (scope === 'subject') {
      return (b.subjectXp?.[selectedSubject] || 0) - (a.subjectXp?.[selectedSubject] || 0);
    }
    return b.xp - a.xp;
  });

  const getScore = (entry: PublicProfile) =>
    scope === 'weekly'
      ? entry.weeklyXp
      : scope === 'monthly'
      ? entry.monthlyXp
      : scope === 'improvement'
      ? entry.improvementScore || 0
      : scope === 'subject'
      ? entry.subjectXp?.[selectedSubject] || 0
      : entry.xp;

  const scoreUnitLabel = scope === 'improvement' ? '% Boost' : ' XP';

  const topMaxXp = Math.max(20, ...sorted.slice(0, 5).map(getScore));

  const championForSubject = (sub: string) => {
    const top = [...visiblePeers].sort(
      (a, b) => (b.subjectXp?.[sub] || 0) - (a.subjectXp?.[sub] || 0)
    )[0];
    return top && (top.subjectXp?.[sub] || 0) > 0
      ? `${top.nickname || top.displayName} (${top.subjectXp?.[sub]} XP)`
      : 'Open for Champion';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.leaderboardsTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.sections.leaderboardsDesc}
          </p>
        </div>
        {onRefreshAllXp && (
          <button
            type="button"
            disabled={refreshingXp}
            onClick={() => {
              setRefreshingXp(true);
              void Promise.resolve(onRefreshAllXp()).finally(() => setRefreshingXp(false));
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/50 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingXp ? 'animate-spin' : ''}`} />
            {refreshingXp ? 'Refreshing XP...' : 'Refresh Everyone’s XP'}
          </button>
        )}
      </div>

      {/* School-vs-School & Class League Seasons */}
      <LeagueSeasonsPanel
        profile={profile}
        leaderboard={visiblePeers}
        onPlayQualifier={onPlayLeagueQualifier}
      />

      {/* Subject Champions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(profile.subjects.length ? profile.subjects.slice(0, 4) : ['Mathematics', 'Science', 'English', 'Social Science']).map((sub) => (
          <div key={sub} className="ss-glass-panel rounded-xl p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              {sub} Champion
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1 truncate">
              {championForSubject(sub)}
            </div>
          </div>
        ))}
      </section>

      {/* Scope Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar max-w-full">
          {(
            [
              ['section', 'Section'],
              ['class', 'Class'],
              ['school', 'School'],
              ['weekly', 'Weekly'],
              ['monthly', 'Monthly'],
              ['subject', 'Subject-Wise'],
              ['improvement', 'Most Improved'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setScope(id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                scope === id ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {scope === 'subject' && (
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium"
          >
            {profile.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}
      </div>

      {/* Top Scholars XP Bar Comparison */}
      {sorted.length > 0 && (
        <section className="ss-glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              Top Scholars Comparison
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {scope === 'weekly'
                ? 'Weekly XP'
                : scope === 'monthly'
                ? 'Monthly XP'
                : scope === 'improvement'
                ? 'Score Improvement %'
                : scope === 'subject'
                ? `${selectedSubject} XP`
                : 'Total XP'}
            </span>
          </div>
          <div className="space-y-2.5">
            {sorted.slice(0, 5).map((entry, idx) => {
              const score = getScore(entry);
              const pct = Math.max(4, Math.round((score / topMaxXp) * 100));
              const isMe = entry.uid === profile.uid;
              return (
                <div key={entry.uid} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      #{idx + 1} {entry.nickname || entry.displayName} {isMe ? '(You)' : ''}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                      {scope === 'improvement' ? `+${score}% Boost` : `${score} XP`} · {entry.streakDays}d streak
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isMe ? 'bg-indigo-500' : idx === 0 ? 'bg-amber-500' : 'bg-sky-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Rankings: Mobile Card Rows + Desktop Table */}
      <div className="ss-glass-panel rounded-2xl overflow-hidden">
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {sorted.map((entry, idx) => {
            const isMe = entry.uid === profile.uid;
            const online = isMe || isPeerCurrentlyAvailable(entry);
            const score = getScore(entry);
            return (
              <div
                key={entry.uid}
                className={`p-3.5 flex items-center justify-between gap-3 ${
                  isMe ? 'bg-indigo-500/10' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    #{idx + 1}
                  </span>
                  <UserAvatar
                    name={entry.nickname || entry.displayName}
                    avatarDataUrl={entry.avatarDataUrl}
                    avatarConfig={entry.avatarConfig}
                    hue={entry.avatarHue}
                    size="sm"
                    isOnline={online}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {entry.nickname || entry.displayName} {isMe ? '(You)' : ''}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Class {entry.classLevel}{entry.section || 'A'} · {entry.board}
                      {entry.squadName ? ` · ${entry.squadName}` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                    {score}{scoreUnitLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Lv.{entry.level}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-medium">Rank</th>
                <th className="py-3 px-4 font-medium">Scholar</th>
                <th className="py-3 px-4 font-medium">Class / Squad</th>
                <th className="py-3 px-4 font-medium text-right">Level</th>
                <th className="py-3 px-4 font-medium text-right">
                  {scope === 'weekly'
                    ? 'Weekly XP'
                    : scope === 'monthly'
                    ? 'Monthly XP'
                    : scope === 'improvement'
                    ? 'Improvement Boost'
                    : scope === 'subject'
                    ? `${selectedSubject} XP`
                    : 'Total XP'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {sorted.map((entry, idx) => {
                const isMe = entry.uid === profile.uid;
                const online = isMe || isPeerCurrentlyAvailable(entry);
                const score = getScore(entry);
                return (
                  <tr
                    key={entry.uid}
                    className={isMe ? 'bg-indigo-500/10 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                  >
                    <td className="py-3 px-4 tabular-nums">#{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={entry.nickname || entry.displayName}
                          avatarDataUrl={entry.avatarDataUrl}
                          avatarConfig={entry.avatarConfig}
                          hue={entry.avatarHue}
                          size="xs"
                          isOnline={online}
                        />
                        <span>
                          {entry.nickname || entry.displayName} {isMe ? '(You)' : ''}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400">
                      Class {entry.classLevel}{entry.section || 'A'} · {entry.board}
                      {entry.squadName ? ` · ${entry.squadName}` : ''}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">Lv.{entry.level}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold">
                      {score}{scoreUnitLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Study Squads Leaderboard */}
      {squads.length > 0 && (
        <section className="ss-glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Users className="w-4 h-4 text-indigo-500" />
              Study Squad Team Leaderboard · Class {profile.classLevel}
            </div>
            {onOpenSquads && (
              <button
                type="button"
                onClick={onOpenSquads}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Manage My Squad
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {squads.slice(0, 4).map((sq, idx) => (
              <div
                key={sq.squadId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    #{idx + 1} Squad · {sq.members.length} Scholars
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {sq.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {sq.teamBadges.join(' · ')}
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                    {sq.weeklyScore} pts
                  </div>
                  <div className="text-[11px] text-slate-500">this week</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

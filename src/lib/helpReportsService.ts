import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { dispatchOwnerMistakeNotification } from './notificationService';
import type {
  HelpMistakeReport,
  HelpReportCategory,
  HelpReportSeverity,
  HelpReportStatus,
  UserProfile,
} from '../types/studySphere';

export const OWNER_EMAIL = 'paparao.dvks@gmail.com';
const DEMO_HELP_REPORTS_KEY = 'ss_demo_help_reports_v1';

export function isStudySphereOwner(
  profile?: Pick<UserProfile, 'email' | 'role'> | null,
  firebaseUser?: Pick<User, 'email' | 'emailVerified'> | null
): boolean {
  const verifiedEmail =
    firebaseUser?.email?.trim().toLowerCase() === OWNER_EMAIL && Boolean(firebaseUser?.emailVerified);
  const profileEmailMatch = profile?.email?.trim().toLowerCase() === OWNER_EMAIL;
  return verifiedEmail || profileEmailMatch || profile?.role === 'platform_admin';
}

export function loadDemoHelpReports(): HelpMistakeReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DEMO_HELP_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as HelpMistakeReport[]).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch {
    return [];
  }
}

export function saveDemoHelpReports(list: HelpMistakeReport[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_HELP_REPORTS_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function syncOwnerDirectoryAndProfile(
  firebaseUser: Pick<User, 'uid' | 'email' | 'emailVerified' | 'displayName'>,
  profile: UserProfile
): Promise<UserProfile> {
  const isOwnerEmail =
    firebaseUser.email?.trim().toLowerCase() === OWNER_EMAIL && Boolean(firebaseUser.emailVerified);
  if (!isOwnerEmail) {
    return profile;
  }

  let nextProfile = profile;
  if (profile.role !== 'platform_admin') {
    const userPath = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        role: 'platform_admin',
        updatedAt: serverTimestamp(),
      });
      nextProfile = { ...profile, role: 'platform_admin' };
    } catch (error) {
      const msg = error instanceof Error ? error.message.toLowerCase() : '';
      if (msg.includes('permission') || msg.includes('insufficient')) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
  }

  const dirPath = 'appMeta/ownerDirectory';
  try {
    await setDoc(doc(db, 'appMeta', 'ownerDirectory'), {
      ownerUid: firebaseUser.uid,
      ownerName: (nextProfile.displayName || firebaseUser.displayName || 'Study Sphere Owner').slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      handleFirestoreError(error, OperationType.WRITE, dirPath);
    }
  }

  return nextProfile;
}

export async function fetchOwnerUidFromDirectory(): Promise<string | null> {
  const path = 'appMeta/ownerDirectory';
  try {
    const snap = await getDoc(doc(db, 'appMeta', 'ownerDirectory'));
    if (!snap.exists()) return null;
    const data = snap.data() as { ownerUid?: unknown };
    return typeof data.ownerUid === 'string' && data.ownerUid.trim() ? data.ownerUid : null;
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return null;
  }
}

export function makeHelpReportId(): string {
  const ts = Date.now();
  const rnd = Math.random().toString(36).slice(2, 7);
  return `rep_${ts}_${rnd}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export interface EmailAlertResult {
  emailed: boolean;
  emailStatus: 'sent' | 'webhook_sent' | 'queued_no_provider' | 'failed';
  targetEmail: string;
  message?: string;
}

export function buildOwnerMailtoUrl(report: HelpMistakeReport): string {
  const subject = `[Study Sphere ${report.severity.toUpperCase()}] ${report.title}`;
  const bodyLines = [
    `Report ID: ${report.id}`,
    `Category: ${report.category}`,
    `Severity: ${report.severity}`,
    `Section: ${report.section}`,
    report.subject ? `Subject: ${report.subject}` : null,
    `Reporter: ${report.reporterName} (${report.reporterRole})`,
    report.contextNote ? `Context: ${report.contextNote}` : null,
    '',
    report.description,
  ].filter((line): line is string => line !== null);
  return `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export async function notifyOwnerByEmail(report: HelpMistakeReport): Promise<EmailAlertResult> {
  try {
    const res = await fetch('/api/help-reports/notify-owner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    if (!res.ok) {
      return { emailed: false, emailStatus: 'failed', targetEmail: OWNER_EMAIL };
    }
    const data = (await res.json()) as Partial<EmailAlertResult>;
    return {
      emailed: Boolean(data.emailed),
      emailStatus:
        data.emailStatus === 'sent' ||
        data.emailStatus === 'webhook_sent' ||
        data.emailStatus === 'queued_no_provider'
          ? data.emailStatus
          : 'failed',
      targetEmail: typeof data.targetEmail === 'string' ? data.targetEmail : OWNER_EMAIL,
      message: typeof data.message === 'string' ? data.message : undefined,
    };
  } catch {
    return { emailed: false, emailStatus: 'failed', targetEmail: OWNER_EMAIL };
  }
}

export function logAdminAuditEvent(params: {
  action: string;
  actorUid: string;
  actorRole: string;
  target: string;
  summary: string;
}): void {
  if (typeof fetch !== 'function') return;
  void fetch('/api/admin/audit-log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  }).catch(() => undefined);
}

export async function submitHelpMistakeReport(params: {
  profile: UserProfile;
  isDemoMode: boolean;
  category: HelpReportCategory;
  severity: HelpReportSeverity;
  section: string;
  subject?: string;
  title: string;
  description: string;
  contextNote?: string;
}): Promise<HelpMistakeReport & { emailAlert?: EmailAlertResult }> {
  const {
    profile,
    isDemoMode,
    category,
    severity,
    section,
    subject,
    title,
    description,
    contextNote,
  } = params;

  const cleanTitle = title.trim().slice(0, 160);
  const cleanDescription = description.trim().slice(0, 2000);
  if (cleanTitle.length < 3) {
    throw new Error('Please enter a short summary title (at least 3 characters).');
  }
  if (cleanDescription.length < 5) {
    throw new Error('Please describe the mistake or help needed (at least 5 characters).');
  }

  const id = makeHelpReportId();
  const nowMs = Date.now();
  const cleanSubject = subject?.trim().slice(0, 80);
  const cleanContext = contextNote?.trim().slice(0, 300);
  const reporterName = (profile.displayName || profile.nickname || 'Study Sphere User').trim().slice(0, 80);

  const report: HelpMistakeReport = {
    id,
    reporterUid: profile.uid,
    reporterName,
    reporterRole: profile.role,
    ...(profile.board ? { reporterBoard: profile.board.slice(0, 48) } : {}),
    ...(profile.classLevel ? { reporterClass: profile.classLevel.slice(0, 16) } : {}),
    category,
    severity,
    section: (section || 'dashboard').trim().slice(0, 48),
    ...(cleanSubject ? { subject: cleanSubject } : {}),
    title: cleanTitle,
    description: cleanDescription,
    ...(cleanContext ? { contextNote: cleanContext } : {}),
    status: 'open',
    createdAtMs: nowMs,
    updatedAtMs: nowMs,
  };

  if (isDemoMode) {
    const existing = loadDemoHelpReports();
    saveDemoHelpReports([report, ...existing]);
    const emailAlert = await notifyOwnerByEmail(report);
    return { ...report, emailAlert };
  }

  const path = `helpReports/${id}`;
  try {
    await setDoc(doc(db, 'helpReports', id), {
      ...report,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  // Notify registered Owner immediately in real time (in-app) and by email
  const [, emailAlert] = await Promise.all([
    (async () => {
      try {
        const ownerUid = await fetchOwnerUidFromDirectory();
        if (ownerUid) {
          await dispatchOwnerMistakeNotification({
            ownerUid,
            sender: profile,
            report,
          });
        }
      } catch {
        // Report is already persisted; Owner live inbox watcher also catches open reports
      }
    })(),
    notifyOwnerByEmail(report),
  ]);

  return { ...report, emailAlert };
}

export function subscribeToMyHelpReports(
  uid: string,
  onList: (reports: HelpMistakeReport[]) => void
): () => void {
  const path = 'helpReports';
  const q = query(
    collection(db, 'helpReports'),
    where('reporterUid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<HelpMistakeReport, 'id'>) }))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onList(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToAllHelpReportsForOwner(
  onList: (reports: HelpMistakeReport[]) => void
): () => void {
  const path = 'helpReports';
  const q = query(collection(db, 'helpReports'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<HelpMistakeReport, 'id'>) }))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onList(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateHelpMistakeReportStatus(params: {
  reportId: string;
  status: HelpReportStatus;
  ownerNotes?: string;
  ownerUid: string;
  isDemoMode: boolean;
}): Promise<void> {
  const { reportId, status, ownerNotes, ownerUid, isDemoMode } = params;
  const nowMs = Date.now();
  const cleanNotes = ownerNotes?.trim().slice(0, 1000);

  if (isDemoMode) {
    const existing = loadDemoHelpReports();
    const next = existing.map((item) =>
      item.id === reportId
        ? {
            ...item,
            status,
            ...(cleanNotes ? { ownerNotes: cleanNotes } : {}),
            resolvedByUid: ownerUid,
            updatedAtMs: nowMs,
          }
        : item
    );
    saveDemoHelpReports(next);
    return;
  }

  const path = `helpReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'helpReports', reportId), {
      status,
      ...(cleanNotes !== undefined ? { ownerNotes: cleanNotes } : {}),
      resolvedByUid: ownerUid,
      updatedAtMs: nowMs,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

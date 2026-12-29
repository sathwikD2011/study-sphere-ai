import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const SCHOOL_REGISTRY_FILE = path.join(DATA_DIR, 'schools-registry.json');
const AUDIT_LOG_FILE = path.join(DATA_DIR, 'admin-audit-log.json');
const DEFAULT_OWNER_EMAIL = 'paparao.dvks@gmail.com';

export type SchoolVerificationStatus = 'pending_verification' | 'verified' | 'rejected';

export interface RegisteredSchoolRecord {
  id: string;
  schoolName: string;
  officialEmail: string;
  contactPhone: string;
  country: string;
  state: string;
  city: string;
  address: string;
  website?: string;
  board: string;
  schoolType: string;
  principalName: string;
  affiliationCode?: string;
  verificationNotes?: string;
  status: SchoolVerificationStatus;
  reviewNote?: string;
  submittedAtIso: string;
  reviewedAtIso?: string;
  reviewedBy?: string;
}

function safeDataPath(filePath: string): string {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

function readJsonArray<T>(filePath: string): T[] {
  try {
    const target = safeDataPath(filePath);
    if (!fs.existsSync(target)) return [];
    const parsed = JSON.parse(fs.readFileSync(target, 'utf8'));
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(filePath: string, items: T[]): void {
  const target = safeDataPath(filePath);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(target, JSON.stringify(items.slice(0, 500), null, 2), 'utf8');
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLen);
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
}

function sanitizeWebsite(raw: string): string {
  if (!raw) return '';
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.toString().slice(0, 200);
  } catch {
    return '';
  }
}

// Per-IP sliding-window limiter for school registration submissions
const regBuckets = new Map<string, number[]>();
function allowRegistration(ip: string): boolean {
  const now = Date.now();
  const recent = (regBuckets.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 6) return false;
  recent.push(now);
  regBuckets.set(ip, recent);
  return true;
}

function getOwnerEmail(): string {
  const envVal = process.env.OWNER_ALERT_EMAIL?.trim().toLowerCase();
  return envVal || DEFAULT_OWNER_EMAIL;
}

export function registerSchoolRegistryRoutes(app: Express): void {
  // Public school verification status list (hides internal emails/phones for student privacy)
  app.get('/api/schools/registry', (req: Request, res: Response) => {
    const includeContact = req.query.scope === 'owner' && cleanStr(req.headers['x-owner-email'], 120).toLowerCase() === getOwnerEmail();
    const list = readJsonArray<RegisteredSchoolRecord>(SCHOOL_REGISTRY_FILE);
    if (includeContact) {
      res.json({ schools: list });
      return;
    }
    res.json({
      schools: list.map((s) => ({
        id: s.id,
        schoolName: s.schoolName,
        country: s.country,
        state: s.state,
        city: s.city,
        board: s.board,
        schoolType: s.schoolType,
        affiliationCode: s.affiliationCode,
        status: s.status,
        submittedAtIso: s.submittedAtIso,
      })),
    });
  });

  // Register a new school (always starts as pending_verification — never auto-verified)
  app.post('/api/schools/register', (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!allowRegistration(ip)) {
      res.status(429).json({ error: 'Too many school registrations submitted. Please wait a minute.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const schoolName = cleanStr(body.schoolName, 140);
    const officialEmail = cleanStr(body.officialEmail, 120).toLowerCase();
    const contactPhone = cleanStr(body.contactPhone, 30);
    const country = cleanStr(body.country, 60) || 'India';
    const state = cleanStr(body.state, 80);
    const city = cleanStr(body.city, 80);
    const address = cleanStr(body.address, 300);
    const website = sanitizeWebsite(cleanStr(body.website, 200));
    const board = cleanStr(body.board, 60) || 'CBSE';
    const schoolType = cleanStr(body.schoolType, 40) || 'Private';
    const principalName = cleanStr(body.principalName, 100);
    const affiliationCode = cleanStr(body.affiliationCode, 60);
    const verificationNotes = cleanStr(body.verificationNotes, 500);

    if (!schoolName || !officialEmail || !state || !city || !principalName) {
      res.status(400).json({
        error: 'School name, official email, state, city, and principal/admin name are required.',
      });
      return;
    }
    if (!isValidEmail(officialEmail)) {
      res.status(400).json({ error: 'Please provide a valid official school email address.' });
      return;
    }

    const record: RegisteredSchoolRecord = {
      id: `sch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      schoolName,
      officialEmail,
      contactPhone,
      country,
      state,
      city,
      address,
      website: website || undefined,
      board,
      schoolType,
      principalName,
      affiliationCode: affiliationCode || undefined,
      verificationNotes: verificationNotes || undefined,
      status: 'pending_verification',
      submittedAtIso: new Date().toISOString(),
    };

    const existing = readJsonArray<RegisteredSchoolRecord>(SCHOOL_REGISTRY_FILE);
    writeJsonArray(SCHOOL_REGISTRY_FILE, [record, ...existing]);

    res.status(201).json({
      school: record,
      message:
        'School registration submitted with status Pending Verification. A Study Sphere platform administrator will review it before marking it verified.',
    });
  });

  // Owner-only school verification decision
  app.post('/api/schools/registry/:id/decision', (req: Request, res: Response) => {
    const actorEmail = cleanStr(req.headers['x-owner-email'], 120).toLowerCase();
    if (actorEmail !== getOwnerEmail()) {
      res.status(403).json({ error: 'Only the verified platform administrator can verify or reject schools.' });
      return;
    }

    const schoolId = cleanStr(req.params.id, 80);
    const body = (req.body || {}) as Record<string, unknown>;
    const statusRaw = cleanStr(body.status, 30);
    const status: SchoolVerificationStatus | null =
      statusRaw === 'verified' || statusRaw === 'rejected' || statusRaw === 'pending_verification'
        ? statusRaw
        : null;
    const reviewNote = cleanStr(body.reviewNote, 300);

    if (!status) {
      res.status(400).json({ error: 'Invalid verification decision.' });
      return;
    }

    const list = readJsonArray<RegisteredSchoolRecord>(SCHOOL_REGISTRY_FILE);
    const idx = list.findIndex((s) => s.id === schoolId);
    if (idx === -1) {
      res.status(404).json({ error: 'School registration record not found.' });
      return;
    }

    const updated: RegisteredSchoolRecord = {
      ...list[idx],
      status,
      reviewNote: reviewNote || undefined,
      reviewedAtIso: new Date().toISOString(),
      reviewedBy: actorEmail,
    };
    list[idx] = updated;
    writeJsonArray(SCHOOL_REGISTRY_FILE, list);

    const audits = readJsonArray<Record<string, unknown>>(AUDIT_LOG_FILE);
    writeJsonArray(AUDIT_LOG_FILE, [
      {
        id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        action: `school_${status}`,
        actorUid: 'owner',
        actorRole: 'platform_admin',
        target: updated.id,
        summary: `Marked ${updated.schoolName} (${updated.city}, ${updated.state}) as ${status}.`,
        createdAtIso: new Date().toISOString(),
      },
      ...audits,
    ]);

    res.json({ school: updated });
  });

  // Owner-only recent audit log reader
  app.get('/api/admin/audit-log', (req: Request, res: Response) => {
    const actorEmail = cleanStr(req.headers['x-owner-email'], 120).toLowerCase();
    if (actorEmail !== getOwnerEmail()) {
      res.status(403).json({ error: 'Owner access required.' });
      return;
    }
    const entries = readJsonArray<Record<string, unknown>>(AUDIT_LOG_FILE);
    res.json({ entries: entries.slice(0, 60) });
  });
}

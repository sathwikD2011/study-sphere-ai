import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';

const DEFAULT_OWNER_EMAIL = 'paparao.dvks@gmail.com';
const DATA_DIR = path.resolve(process.cwd(), '.data');
const PROBLEM_LOG_FILE = path.join(DATA_DIR, 'problem-reports-log.json');
const AUDIT_LOG_FILE = path.join(DATA_DIR, 'admin-audit-log.json');

interface LoggedProblemReport {
  id: string;
  category: string;
  severity: string;
  section: string;
  subject?: string;
  title: string;
  description: string;
  reporterName: string;
  reporterRole: string;
  reporterBoard?: string;
  reporterClass?: string;
  contextNote?: string;
  createdAtIso: string;
  emailStatus: 'sent' | 'webhook_sent' | 'queued_no_provider' | 'failed';
  provider: string;
}

interface AdminAuditEntry {
  id: string;
  action: string;
  actorUid: string;
  actorRole: string;
  target: string;
  summary: string;
  createdAtIso: string;
}

function resolveSafeDataPath(filePath: string): string {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid log storage path.');
  }
  return resolved;
}

function readJsonArray<T>(filePath: string): T[] {
  try {
    const safePath = resolveSafeDataPath(filePath);
    if (!fs.existsSync(safePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function appendJsonEntry<T>(filePath: string, entry: T, maxItems: number): void {
  try {
    const safePath = resolveSafeDataPath(filePath);
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const existing = readJsonArray<T>(safePath);
    const next = [entry, ...existing].slice(0, maxItems);
    const tmp = `${safePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8');
    fs.renameSync(tmp, safePath);
  } catch {
    // Non-fatal local audit persistence
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function getOwnerAlertEmail(): string {
  const envEmail = (process.env.OWNER_ALERT_EMAIL || '').trim();
  if (envEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(envEmail)) {
    return envEmail;
  }
  return DEFAULT_OWNER_EMAIL;
}

function getConfiguredEmailProvider(): {
  provider: 'resend' | 'webhook' | 'none';
  configured: boolean;
} {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey && !resendKey.startsWith('MY_')) {
    return { provider: 'resend', configured: true };
  }
  const webhookUrl = (process.env.OWNER_ALERT_WEBHOOK_URL || '').trim();
  if (webhookUrl && isSafeExternalHttpsUrl(webhookUrl)) {
    return { provider: 'webhook', configured: true };
  }
  return { provider: 'none', configured: false };
}

function isSafeExternalHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Per-IP sliding-window rate limiter strictly for problem reports & audit logs
const reportBuckets = new Map<string, number[]>();
const REPORT_WINDOW_MS = 60_000;
const REPORT_MAX_PER_MIN = 10;

function checkReportRateLimit(ip: string): boolean {
  const now = Date.now();
  const kept = (reportBuckets.get(ip) || []).filter((t) => now - t < REPORT_WINDOW_MS);
  if (kept.length >= REPORT_MAX_PER_MIN) return false;
  kept.push(now);
  reportBuckets.set(ip, kept);
  return true;
}

const ALLOWED_CATEGORIES = new Set([
  'ai_mistake',
  'syllabus_error',
  'video_topic_error',
  'ui_bug',
  'account_help',
  'other',
]);

const ALLOWED_SEVERITIES = new Set(['low', 'medium', 'high', 'critical']);

export function registerEmailAlertAndAuditRoutes(app: Express): void {
  // Public status check — never leaks secrets or API keys
  app.get('/api/help-reports/email-status', (_req: Request, res: Response) => {
    const status = getConfiguredEmailProvider();
    res.json({
      configured: status.configured,
      provider: status.provider,
      targetEmail: getOwnerAlertEmail(),
    });
  });

  // Automatically notify Study Sphere owner by email whenever a user logs a problem
  app.post('/api/help-reports/notify-owner', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkReportRateLimit(ip)) {
      res.status(429).json({
        emailed: false,
        emailStatus: 'failed',
        error: 'Too many problem reports submitted in a short time. Please wait a minute.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const id = cleanStr(body.id, 120) || `rep_${Date.now()}`;
    const rawCat = cleanStr(body.category, 40);
    const category = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'other';
    const rawSev = cleanStr(body.severity, 20);
    const severity = ALLOWED_SEVERITIES.has(rawSev) ? rawSev : 'medium';
    const section = cleanStr(body.section, 60) || 'dashboard';
    const subject = cleanStr(body.subject, 80);
    const title = cleanStr(body.title, 160);
    const description = cleanStr(body.description, 2000);
    const reporterName = cleanStr(body.reporterName, 80) || 'Study Sphere User';
    const reporterRole = cleanStr(body.reporterRole, 32) || 'student';
    const reporterBoard = cleanStr(body.reporterBoard, 48);
    const reporterClass = cleanStr(body.reporterClass, 16);
    const contextNote = cleanStr(body.contextNote, 300);

    if (title.length < 3 || description.length < 5) {
      res.status(400).json({
        emailed: false,
        emailStatus: 'failed',
        error: 'Title and description are required.',
      });
      return;
    }

    const targetEmail = getOwnerAlertEmail();
    const emailConfig = getConfiguredEmailProvider();
    const createdAtIso = new Date().toISOString();

    const safeTitleSingleLine = title.replace(/[\r\n]+/g, ' ').trim();
    const emailSubject = `[Study Sphere ${severity.toUpperCase()}] ${safeTitleSingleLine}`;
    const plainBody = [
      `New problem logged in Study Sphere`,
      `--------------------------------`,
      `Report ID: ${id}`,
      `Category: ${category}`,
      `Severity: ${severity}`,
      `Section: ${section}`,
      subject ? `Subject: ${subject}` : null,
      `Reported by: ${reporterName} (${reporterRole})`,
      reporterBoard || reporterClass ? `Academic: ${reporterBoard} ${reporterClass ? `Class ${reporterClass}` : ''}` : null,
      contextNote ? `Context: ${contextNote}` : null,
      `Time (UTC): ${createdAtIso}`,
      ``,
      `Summary:`,
      title,
      ``,
      `Details:`,
      description,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    const htmlBody = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
        <h2 style="margin:0 0 8px;color:#4f46e5;">Study Sphere — Problem Report</h2>
        <p style="margin:0 0 16px;font-size:13px;color:#475569;">A user logged an issue inside Study Sphere.</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Report ID</strong></td><td style="padding:4px 8px;">${escapeHtml(id)}</td></tr>
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Category</strong></td><td style="padding:4px 8px;">${escapeHtml(category)}</td></tr>
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Severity</strong></td><td style="padding:4px 8px;">${escapeHtml(severity.toUpperCase())}</td></tr>
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Section</strong></td><td style="padding:4px 8px;">${escapeHtml(section)}</td></tr>
          ${subject ? `<tr><td style="padding:4px 8px;color:#64748b;"><strong>Subject</strong></td><td style="padding:4px 8px;">${escapeHtml(subject)}</td></tr>` : ''}
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Reporter</strong></td><td style="padding:4px 8px;">${escapeHtml(reporterName)} (${escapeHtml(reporterRole)})</td></tr>
          ${reporterBoard || reporterClass ? `<tr><td style="padding:4px 8px;color:#64748b;"><strong>Class / Board</strong></td><td style="padding:4px 8px;">${escapeHtml(`${reporterBoard} ${reporterClass ? `Class ${reporterClass}` : ''}`.trim())}</td></tr>` : ''}
          ${contextNote ? `<tr><td style="padding:4px 8px;color:#64748b;"><strong>Context</strong></td><td style="padding:4px 8px;">${escapeHtml(contextNote)}</td></tr>` : ''}
          <tr><td style="padding:4px 8px;color:#64748b;"><strong>Logged At</strong></td><td style="padding:4px 8px;">${escapeHtml(createdAtIso)}</td></tr>
        </table>
        <div style="padding:12px 14px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;">
          <div style="font-weight:700;margin-bottom:6px;">${escapeHtml(title)}</div>
          <div style="white-space:pre-wrap;font-size:13px;line-height:1.5;">${escapeHtml(description)}</div>
        </div>
      </div>
    `;

    let emailStatus: LoggedProblemReport['emailStatus'] = 'queued_no_provider';
    let emailed = false;
    let message = `Saved to Owner Inbox & server log. Add RESEND_API_KEY (or OWNER_ALERT_WEBHOOK_URL) in server Secrets to auto-email ${targetEmail}.`;

    if (emailConfig.provider === 'resend') {
      try {
        const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
        const fromEmail =
          (process.env.ALERT_FROM_EMAIL || '').trim() || 'Study Sphere <onboarding@resend.dev>';
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [targetEmail],
            subject: emailSubject,
            text: plainBody,
            html: htmlBody,
          }),
          signal: AbortSignal.timeout(8_000),
        });
        if (response.ok) {
          emailed = true;
          emailStatus = 'sent';
          message = `Email alert sent to ${targetEmail}.`;
        } else {
          emailStatus = 'failed';
          message = `Saved to Owner Inbox, but email delivery failed (provider HTTP ${response.status}).`;
        }
      } catch {
        emailStatus = 'failed';
        message = 'Saved to Owner Inbox, but email provider request timed out.';
      }
    } else if (emailConfig.provider === 'webhook') {
      try {
        const webhookUrl = (process.env.OWNER_ALERT_WEBHOOK_URL || '').trim();
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: targetEmail,
            subject: emailSubject,
            text: plainBody,
            report: {
              id,
              category,
              severity,
              section,
              subject,
              title,
              description,
              reporterName,
              reporterRole,
              reporterBoard,
              reporterClass,
              contextNote,
              createdAtIso,
            },
          }),
          signal: AbortSignal.timeout(8_000),
        });
        if (response.ok) {
          emailed = true;
          emailStatus = 'webhook_sent';
          message = `Problem report forwarded to email webhook for ${targetEmail}.`;
        } else {
          emailStatus = 'failed';
          message = `Saved to Owner Inbox, but webhook delivery failed (HTTP ${response.status}).`;
        }
      } catch {
        emailStatus = 'failed';
        message = 'Saved to Owner Inbox, but email webhook request timed out.';
      }
    }

    appendJsonEntry<LoggedProblemReport>(
      PROBLEM_LOG_FILE,
      {
        id,
        category,
        severity,
        section,
        ...(subject ? { subject } : {}),
        title,
        description,
        reporterName,
        reporterRole,
        ...(reporterBoard ? { reporterBoard } : {}),
        ...(reporterClass ? { reporterClass } : {}),
        ...(contextNote ? { contextNote } : {}),
        createdAtIso,
        emailStatus,
        provider: emailConfig.provider,
      },
      250
    );

    res.json({
      emailed,
      emailStatus,
      provider: emailConfig.provider,
      targetEmail,
      message,
    });
  });

  // Safe audit log writer for important administrative actions
  app.post('/api/admin/audit-log', (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkReportRateLimit(ip)) {
      res.status(429).json({ error: 'Rate limit exceeded.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const action = cleanStr(body.action, 80);
    const actorUid = cleanStr(body.actorUid, 128);
    const actorRole = cleanStr(body.actorRole, 32);
    const target = cleanStr(body.target, 160);
    const summary = cleanStr(body.summary, 400);

    if (!action || !actorUid) {
      res.status(400).json({ error: 'action and actorUid are required.' });
      return;
    }

    const entry: AdminAuditEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      action,
      actorUid,
      actorRole: actorRole || 'unknown',
      target: target || 'system',
      summary,
      createdAtIso: new Date().toISOString(),
    };
    appendJsonEntry<AdminAuditEntry>(AUDIT_LOG_FILE, entry, 500);
    res.json({ ok: true, id: entry.id });
  });
}

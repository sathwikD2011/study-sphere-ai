# Study Sphere — Phase 2: Foundation, Backup, Recovery & Email Alert Guide

## 1. Enabling Live Email Delivery for Problem Reports

Every problem/mistake logged in **Help Box & Report Mistake** is automatically:
1. Saved permanently to Firestore (`helpReports/{id}`).
2. Sent as a real-time notification to the Owner account inside Study Sphere.
3. Dispatched to the server route `POST /api/help-reports/notify-owner`, which targets `paparao.dvks@gmail.com` (overrideable via `OWNER_ALERT_EMAIL`).
4. Recorded in the bounded server log (`.data/problem-reports-log.json`).

To deliver real emails directly to your Gmail inbox, add **one** of the following in **Settings → Secrets** (never commit keys into GitHub):

- **Option A — Resend (recommended, free tier available)**:
  - `RESEND_API_KEY` — API key from resend.com
  - `ALERT_FROM_EMAIL` — Verified sender (optional, defaults to `Study Sphere <onboarding@resend.dev>`)
  - `OWNER_ALERT_EMAIL` — `paparao.dvks@gmail.com`
- **Option B — HTTPS Email Webhook (e.g. Zapier / Make / Google Apps Script web app)**:
  - `OWNER_ALERT_WEBHOOK_URL` — `https://...` endpoint that forwards the JSON payload to Gmail.

Until one of these is set, reports are still saved in **Owner Inbox** and users get a one-click **Open in Email** fallback button.

## 2. Cloud Storage Rules Deployment

`/storage.rules` restricts file uploads for:
- `chatMedia/{uid}/{scope}/{fileName}` (images/audio ≤ 15 MB, PDFs/docs ≤ 25 MB, verified email required)
- `studyFiles/{uid}/**` (private owner-only read/write)
- `answerSheets/{uid}/**` (private owner-only read/write)
- `studioProjects/{uid}/**` (private owner-only read/write)
- Everything else: denied by default.

Deploy `storage.rules` from Firebase Console → Storage → Rules (or via `firebase deploy --only storage`).

## 3. Database & File Backup Strategy

- **Firestore Managed Exports** (recommended for production on Blaze plan): schedule daily automated exports of `ai-studio-89b899ef-987f-4dab-a090-734fa25a177d` to a dedicated Google Cloud Storage backup bucket (`gs://<backup-bucket>/firestore-exports/`).
- **Pre-Migration Rule**: Never execute destructive schema migrations without first exporting Firestore and verifying a rollback copy.
- **File Backups**: Enable **Object Versioning** and a 30-day soft-delete policy on the Firebase Storage bucket (`instant-impulse-qdrm3.firebasestorage.app`).
- **Audit Logs**: Administrative actions are logged via `POST /api/admin/audit-log` to `.data/admin-audit-log.json` (recommended to migrate to a Firestore `adminAuditLogs` collection or Cloud Logging once Firebase Admin SDK is configured).

## 4. Recovery Procedures

1. **Corrupted or Accidental Delete**: Restore affected Firestore collections from the latest GCS export into a staging database first, verify integrity, then copy back only the affected documents.
2. **Bad Release**: Roll back to the previous Git commit / Cloud Run revision; Web PWA clients auto-update cleanly on next load.
3. **Key Rotation**: Rotate `GEMINI_API_KEY`, `RESEND_API_KEY`, or `REWARD_SIGNING_SECRET` immediately in Settings → Secrets if suspected compromised.

## 5. External Costs Summary

- **Resend**: Free tier (100 emails/day, 3,000/month) — sufficient for early student problem reports.
- **Firebase Spark vs. Blaze**: Spark works for initial rollout; Blaze is needed for scheduled Firestore backups, Cloud Storage overages, and FCM/Admin server tooling.
- **Gemini API**: Usage-based beyond free-tier rate limits.
- **Zero changes made to XP**: No XP values or refresh routines were modified during Phase 2.

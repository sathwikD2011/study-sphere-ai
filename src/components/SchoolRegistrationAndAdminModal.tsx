import React, { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../data/indianSchools';

interface SchoolRegistryEntry {
  id: string;
  schoolName: string;
  officialEmail?: string;
  contactPhone?: string;
  country: string;
  state: string;
  city: string;
  board: string;
  schoolType: string;
  principalName?: string;
  affiliationCode?: string;
  status: 'pending_verification' | 'verified' | 'rejected';
  reviewNote?: string;
  submittedAtIso: string;
}

interface AuditEntry {
  id: string;
  action: string;
  actorRole: string;
  target: string;
  summary: string;
  createdAtIso: string;
}

interface SchoolRegistrationAndAdminModalProps {
  open: boolean;
  initialTab?: 'register' | 'directory' | 'admin';
  isOwner: boolean;
  ownerEmail?: string;
  onClose: () => void;
}

export const SchoolRegistrationAndAdminModal: React.FC<SchoolRegistrationAndAdminModalProps> = ({
  open,
  initialTab = 'register',
  isOwner,
  ownerEmail = '',
  onClose,
}) => {
  const [tab, setTab] = useState<'register' | 'directory' | 'admin'>(initialTab);
  const [schools, setSchools] = useState<SchoolRegistryEntry[]>([]);
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [aiStatus, setAiStatus] = useState<{ ok: boolean; aiConfigured: boolean } | null>(null);
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    provider: string;
    targetEmail: string;
  } | null>(null);
  const [loadingList, setLoadingList] = useState(false);

  // Registration form fields
  const [schoolName, setSchoolName] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [schoolType, setSchoolType] = useState('Private');
  const [principalName, setPrincipalName] = useState('');
  const [affiliationCode, setAffiliationCode] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadRegistry = async () => {
    setLoadingList(true);
    try {
      const headers: Record<string, string> = {};
      if (isOwner && ownerEmail) headers['x-owner-email'] = ownerEmail;
      const url = isOwner ? '/api/schools/registry?scope=owner' : '/api/schools/registry';
      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = (await res.json()) as { schools?: SchoolRegistryEntry[] };
        setSchools(Array.isArray(data.schools) ? data.schools : []);
      }
      if (isOwner && ownerEmail) {
        const [healthRes, emailRes, auditRes] = await Promise.all([
          fetch('/api/health').catch(() => null),
          fetch('/api/help-reports/email-status').catch(() => null),
          fetch('/api/admin/audit-log', { headers: { 'x-owner-email': ownerEmail } }).catch(
            () => null
          ),
        ]);
        if (healthRes?.ok) setAiStatus(await healthRes.json());
        if (emailRes?.ok) setEmailStatus(await emailRes.json());
        if (auditRes?.ok) {
          const ad = (await auditRes.json()) as { entries?: AuditEntry[] };
          setAudits(Array.isArray(ad.entries) ? ad.entries : []);
        }
      }
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setTab(initialTab === 'admin' && !isOwner ? 'register' : initialTab);
    setFeedback(null);
    void loadRegistry();
  }, [open, initialTab, isOwner, ownerEmail]);

  if (!open) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/schools/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolName,
          officialEmail,
          contactPhone,
          country,
          state: stateName,
          city,
          address,
          website,
          board,
          schoolType,
          principalName,
          affiliationCode,
          verificationNotes,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ kind: 'err', text: data.error || 'Could not submit school registration.' });
        return;
      }
      setFeedback({
        kind: 'ok',
        text: data.message || 'School submitted as Pending Verification.',
      });
      setSchoolName('');
      setOfficialEmail('');
      setContactPhone('');
      setCity('');
      setAddress('');
      setWebsite('');
      setPrincipalName('');
      setAffiliationCode('');
      setVerificationNotes('');
      await loadRegistry();
    } catch {
      setFeedback({ kind: 'err', text: 'Network error. Please retry in a moment.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id: string, status: 'verified' | 'rejected') => {
    if (!isOwner || !ownerEmail) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/schools/registry/${encodeURIComponent(id)}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-owner-email': ownerEmail,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadRegistry();
      }
    } finally {
      setBusyId(null);
    }
  };

  const badge = (status: SchoolRegistryEntry['status']) => {
    if (status === 'verified') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-3 h-3" /> Verified
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
          <XCircle className="w-3 h-3" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
        <Clock className="w-3 h-3" /> Pending Verification
      </span>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="School Registration and Platform Admin Console"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold">
                {isOwner ? 'School Portal & Super Admin Console' : 'School Registration Portal'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Schools always start as Pending Verification until approved by the platform owner.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close school portal"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              tab === 'register'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            Register School
          </button>
          <button
            type="button"
            onClick={() => setTab('directory')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              tab === 'directory'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            Verification Status ({schools.length})
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'admin'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Super Admin Console
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'register' && (
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Official School Name *</label>
                  <input
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g., Sri Gowthami Smart School"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Official School Email *</label>
                  <input
                    required
                    type="email"
                    value={officialEmail}
                    onChange={(e) => setOfficialEmail(e.target.value)}
                    placeholder="principal@school.edu.in"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Principal / Admin Name *</label>
                  <input
                    required
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    placeholder="Full name"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Contact Number</label>
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Country</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">State / UT *</label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  >
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                    <option value="Other">Other / International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City / Town *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City name"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Education Board</label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  >
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE / ISC</option>
                    <option value="AP SSC">AP SSC (Andhra Pradesh)</option>
                    <option value="Telangana SSC">Telangana State Board</option>
                    <option value="State Board">Other State Board</option>
                    <option value="IGCSE / IB">IGCSE / IB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">School Type</label>
                  <select
                    value={schoolType}
                    onChange={(e) => setSchoolType(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  >
                    <option value="Private">Private</option>
                    <option value="Government">Government</option>
                    <option value="Aided">Government Aided</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">UDISE / Affiliation No.</label>
                  <input
                    value={affiliationCode}
                    onChange={(e) => setAffiliationCode(e.target.value)}
                    placeholder="Optional official code"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Complete Address</label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street / Area / Pincode"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">School Website (optional)</label>
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Verification Notes</label>
                <textarea
                  rows={2}
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  placeholder="Share sections, classes offered, or verification reference details..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs"
                />
              </div>
              {feedback && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    feedback.kind === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-xl ss-btn-primary px-5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit School for Verification
              </button>
            </form>
          )}

          {tab === 'directory' && (
            <div className="space-y-3">
              {loadingList && <p className="text-xs text-slate-500">Loading school records...</p>}
              {!loadingList && schools.length === 0 && (
                <p className="text-xs text-slate-500">
                  No new school registration requests yet. Submit one in the Register School tab.
                </p>
              )}
              {schools.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-sm">{s.schoolName}</div>
                    <div className="text-xs text-slate-500">
                      {s.city}, {s.state} ({s.country}) · {s.board} · {s.schoolType}
                      {s.affiliationCode ? ` · ${s.affiliationCode}` : ''}
                    </div>
                  </div>
                  {badge(s.status)}
                </div>
              ))}
            </div>
          )}

          {tab === 'admin' && isOwner && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5 text-xs space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" /> AI Service Health
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    {aiStatus
                      ? aiStatus.aiConfigured
                        ? 'Server reachable · GEMINI_API_KEY configured'
                        : 'Server reachable · GEMINI_API_KEY missing in Secrets'
                      : 'Checking...'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5 text-xs space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-sky-500" /> Problem Report Alerts
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    {emailStatus
                      ? emailStatus.configured
                        ? `Active via ${emailStatus.provider} -> ${emailStatus.targetEmail}`
                        : `Email provider secret missing (target: ${emailStatus.targetEmail})`
                      : 'Checking...'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  School Verification Queue
                </h3>
                {schools.length === 0 ? (
                  <p className="text-xs text-slate-500">No submitted school registrations yet.</p>
                ) : (
                  schools.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm">{s.schoolName}</div>
                          <div className="text-xs text-slate-500">
                            {s.city}, {s.state} · {s.board} · Principal: {s.principalName || '—'} ·{' '}
                            {s.officialEmail || 'Hidden'}
                          </div>
                        </div>
                        {badge(s.status)}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === s.id || s.status === 'verified'}
                          onClick={() => void handleDecision(s.id, 'verified')}
                          className="min-h-[34px] rounded-lg bg-emerald-600 text-white px-3 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Approve &amp; Verify
                        </button>
                        <button
                          type="button"
                          disabled={busyId === s.id || s.status === 'rejected'}
                          onClick={() => void handleDecision(s.id, 'rejected')}
                          className="min-h-[34px] rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-300 px-3 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recent Admin Audit Log
                </h3>
                {audits.length === 0 ? (
                  <p className="text-xs text-slate-500">No audit events recorded yet.</p>
                ) : (
                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {audits.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-lg bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-[11px] flex justify-between gap-2"
                      >
                        <span>{a.summary}</span>
                        <span className="text-slate-400 shrink-0">
                          {new Date(a.createdAtIso).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

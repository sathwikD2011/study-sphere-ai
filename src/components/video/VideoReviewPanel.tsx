import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  MessageSquare,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  computeVideoRatingSummary,
  subscribeToVideoReviews,
  upsertVideoReviewInFirestore,
} from '../../lib/videoEngagementService';
import { submitHelpMistakeReport } from '../../lib/helpReportsService';
import type { UserProfile, VideoReviewRecord } from '../../types/studySphere';

interface VideoReviewPanelProps {
  profile: UserProfile;
  videoKey: string;
  videoTitle: string;
  subject: string;
  isDemoMode?: boolean;
}

const DEMO_REVIEWS_KEY_PREFIX = 'ss_demo_video_reviews_v1_';

function loadDemoReviews(videoKey: string): VideoReviewRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${DEMO_REVIEWS_KEY_PREFIX}${videoKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VideoReviewRecord[]) : [];
  } catch {
    return [];
  }
}

function saveDemoReviews(videoKey: string, list: VideoReviewRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${DEMO_REVIEWS_KEY_PREFIX}${videoKey}`, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export const VideoReviewPanel: React.FC<VideoReviewPanelProps> = ({
  profile,
  videoKey,
  videoTitle,
  subject,
  isDemoMode = false,
}) => {
  const [reviews, setReviews] = useState<VideoReviewRecord[]>([]);
  const [rating, setRating] = useState<number>(5);
  const [easyToUnderstand, setEasyToUnderstand] = useState<boolean>(true);
  const [helpfulVote, setHelpfulVote] = useState<'helpful' | 'not_helpful' | 'none'>('helpful');
  const [reviewText, setReviewText] = useState<string>('');
  const [reportedIncorrect, setReportedIncorrect] = useState<boolean>(false);
  const [incorrectDetails, setIncorrectDetails] = useState<string>('');
  const [improvementSuggestion, setImprovementSuggestion] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStatusMsg(null);
    setErrorMsg(null);
    if (isDemoMode) {
      setReviews(loadDemoReviews(videoKey));
      return;
    }
    const unsub = subscribeToVideoReviews(videoKey, setReviews);
    return () => unsub();
  }, [videoKey, isDemoMode]);

  const myReview = useMemo(
    () => reviews.find((r) => r.uid === profile.uid) || null,
    [reviews, profile.uid]
  );

  // Pre-fill student's existing single review when loaded or video changes
  useEffect(() => {
    if (myReview) {
      setRating(myReview.rating);
      setEasyToUnderstand(myReview.easyToUnderstand);
      setHelpfulVote(myReview.helpfulVote);
      setReviewText(myReview.reviewText);
      setReportedIncorrect(myReview.reportedIncorrect);
      setIncorrectDetails(myReview.incorrectDetails || '');
      setImprovementSuggestion(myReview.improvementSuggestion || '');
    } else {
      setRating(5);
      setEasyToUnderstand(true);
      setHelpfulVote('helpful');
      setReviewText('');
      setReportedIncorrect(false);
      setIncorrectDetails('');
      setImprovementSuggestion('');
    }
  }, [myReview, videoKey]);

  const summary = useMemo(() => computeVideoRatingSummary(reviews), [reviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      if (reportedIncorrect && !incorrectDetails.trim()) {
        throw new Error('Please briefly describe the factual or syllabus error you noticed.');
      }

      if (isDemoMode) {
        const nextRecord: VideoReviewRecord = {
          id: `${videoKey}__${profile.uid}`,
          videoKey,
          videoTitle,
          subject,
          board: profile.board,
          classLevel: profile.classLevel,
          uid: profile.uid,
          studentName: profile.nickname || profile.displayName,
          rating,
          reviewText: reviewText.trim().slice(0, 1200),
          easyToUnderstand,
          helpfulVote,
          reportedIncorrect,
          ...(incorrectDetails.trim()
            ? { incorrectDetails: incorrectDetails.trim().slice(0, 500) }
            : {}),
          ...(improvementSuggestion.trim()
            ? { improvementSuggestion: improvementSuggestion.trim().slice(0, 500) }
            : {}),
        };
        const updated = [nextRecord, ...reviews.filter((r) => r.uid !== profile.uid)];
        setReviews(updated);
        saveDemoReviews(videoKey, updated);
        if (reportedIncorrect) {
          await submitHelpMistakeReport({
            profile,
            isDemoMode: true,
            category: 'video_topic_error',
            severity: 'high',
            section: 'videos',
            subject,
            title: `Video Lesson Mistake: ${videoTitle}`.slice(0, 150),
            description: incorrectDetails.trim(),
            contextNote: `VideoKey: ${videoKey} | Lang: ${profile.preferredLanguage}`,
          }).catch(() => undefined);
        }
        setStatusMsg(myReview ? 'Your review was updated (1 review per student).' : 'Review saved!');
      } else {
        await upsertVideoReviewInFirestore(profile, {
          videoKey,
          videoTitle,
          subject,
          rating,
          reviewText,
          easyToUnderstand,
          helpfulVote,
          reportedIncorrect,
          incorrectDetails,
          improvementSuggestion,
          existingCreatedAt: myReview?.createdAt,
        });
        if (reportedIncorrect) {
          await submitHelpMistakeReport({
            profile,
            isDemoMode: false,
            category: 'video_topic_error',
            severity: 'high',
            section: 'videos',
            subject,
            title: `Video Lesson Mistake: ${videoTitle}`.slice(0, 150),
            description: incorrectDetails.trim(),
            contextNote: `VideoKey: ${videoKey} | Lang: ${profile.preferredLanguage}`,
          }).catch(() => undefined);
        }
        setStatusMsg(
          myReview
            ? 'Your review was updated. Only one review per student is kept for each lesson.'
            : 'Thank you! Your review & accuracy check have been saved.'
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save video review.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-500" />
            Lesson Quality Rating &amp; Student Feedback
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            One review per student per lesson. Report syllabus mistakes or suggest clearer explanations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-300 tabular-nums">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{summary.totalReviews > 0 ? `${summary.averageRating.toFixed(1)} / 5.0` : 'No ratings yet'}</span>
            <span className="text-slate-400 font-normal">({summary.totalReviews})</span>
          </div>
          {summary.totalReviews > 0 && (
            <>
              <span className="text-emerald-600 dark:text-emerald-300 font-medium tabular-nums">
                {Math.round((summary.easyCount / summary.totalReviews) * 100)}% Easy to understand
              </span>
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                {summary.helpfulCount} Helpful · {summary.notHelpfulCount} Not helpful
              </span>
            </>
          )}
          {summary.reportCount > 0 && (
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-300 font-semibold tabular-nums">
              <AlertTriangle className="w-3.5 h-3.5" />
              {summary.reportCount} Accuracy report{summary.reportCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmitReview} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Star Rating */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              1. Rate this video lesson
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  aria-label={`Rate ${starVal} star${starVal > 1 ? 's' : ''}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-amber-500/10 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Easy to understand */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              2. Clarity check
            </div>
            <button
              type="button"
              onClick={() => setEasyToUnderstand((prev) => !prev)}
              className={`min-h-[44px] w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                easyToUnderstand
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>{easyToUnderstand ? 'Easy to understand' : 'Needs simpler steps'}</span>
              {easyToUnderstand && <Check className="w-4 h-4" />}
            </button>
          </div>

          {/* Helpful Vote */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              3. Helpful for exams?
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHelpfulVote(helpfulVote === 'helpful' ? 'none' : 'helpful')}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  helpfulVote === 'helpful'
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Helpful
              </button>
              <button
                type="button"
                onClick={() => setHelpfulVote(helpfulVote === 'not_helpful' ? 'none' : 'not_helpful')}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  helpfulVote === 'not_helpful'
                    ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                Not helpful
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Write your review
            </label>
            <textarea
              rows={2}
              maxLength={1200}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="What worked well? Which scene helped you understand the concept?"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Suggest improvement (optional)
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={improvementSuggestion}
              onChange={(e) => setImprovementSuggestion(e.target.value)}
              placeholder="E.g., Add one more solved example or slow down scene 3..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={reportedIncorrect}
              onChange={(e) => setReportedIncorrect(e.target.checked)}
              className="rounded border-slate-400"
            />
            <span className="inline-flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              Report incorrect information or outdated syllabus detail
            </span>
          </label>
          {reportedIncorrect && (
            <textarea
              rows={2}
              maxLength={500}
              required
              value={incorrectDetails}
              onChange={(e) => setIncorrectDetails(e.target.value)}
              placeholder="Describe the inaccurate fact, formula, or non-syllabus topic so it can be corrected..."
              className="w-full rounded-lg border border-rose-400/60 bg-rose-500/5 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          )}
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : myReview ? 'Update My Review' : 'Submit Review'}
          </button>
        </div>
      </form>

      {reviews.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Student Reviews ({reviews.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reviews.slice(0, 8).map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {rev.studentName}
                    {rev.uid === profile.uid ? ' (You)' : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-500 font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}/5
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {rev.easyToUnderstand ? 'Easy to understand' : 'Requested simpler steps'}
                  {rev.helpfulVote !== 'none'
                    ? ` · ${rev.helpfulVote === 'helpful' ? 'Marked helpful' : 'Marked not helpful'}`
                    : ''}
                </div>
                {rev.reviewText && (
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rev.reviewText}
                  </p>
                )}
                {rev.improvementSuggestion && (
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-300">
                    Suggestion: {rev.improvementSuggestion}
                  </p>
                )}
                {rev.reportedIncorrect && rev.incorrectDetails && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-300">
                    Accuracy Report: {rev.incorrectDetails}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

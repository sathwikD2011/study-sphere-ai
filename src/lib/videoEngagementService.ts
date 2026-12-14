import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { UserProfile, VideoReviewRecord, WatchedVideoRecord } from '../types/studySphere';

export function buildVideoReviewDocId(videoKey: string, uid: string): string {
  const cleanVideo = videoKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 56);
  const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 56);
  return `${cleanVideo}__${cleanUid}`.slice(0, 120);
}

export function subscribeToWatchedVideos(
  uid: string,
  onList: (items: WatchedVideoRecord[]) => void
): () => void {
  const path = `users/${uid}/watchedVideos`;
  const q = query(
    collection(db, 'users', uid, 'watchedVideos'),
    where('uid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<WatchedVideoRecord, 'id'>) }))
        .sort((a, b) => (b.watchedAtMs || 0) - (a.watchedAtMs || 0));
      onList(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordWatchedVideoInFirestore(
  uid: string,
  record: Omit<WatchedVideoRecord, 'id' | 'uid' | 'updatedAt'>
): Promise<void> {
  const cleanId = record.videoKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/watchedVideos/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'watchedVideos', cleanId), {
      uid,
      videoKey: record.videoKey.slice(0, 64),
      board: record.board.slice(0, 48),
      classLevel: record.classLevel.slice(0, 8),
      subject: record.subject.slice(0, 64),
      chapter: record.chapter.slice(0, 160),
      concept: record.concept.slice(0, 200),
      title: record.title.slice(0, 200),
      durationLabel: record.durationLabel.slice(0, 40),
      watchedAtMs: record.watchedAtMs,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToVideoReviews(
  videoKey: string,
  onReviews: (reviews: VideoReviewRecord[]) => void
): () => void {
  const path = 'videoReviews';
  const q = query(
    collection(db, 'videoReviews'),
    where('videoKey', '==', videoKey),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<VideoReviewRecord, 'id'>) }))
        .sort((a, b) => {
          const getMs = (raw: unknown) =>
            raw && typeof raw === 'object' && 'toMillis' in raw && typeof (raw as { toMillis: () => number }).toMillis === 'function'
              ? (raw as { toMillis: () => number }).toMillis()
              : 0;
          return getMs(b.updatedAt) - getMs(a.updatedAt);
        });
      onReviews(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Enforces strictly ONE review per (studentUid, videoKey) by writing to deterministic
 * document ID `${videoKey}__${uid}`. Subsequent submissions update the existing review.
 */
export async function upsertVideoReviewInFirestore(
  profile: UserProfile,
  payload: {
    videoKey: string;
    videoTitle: string;
    subject: string;
    rating: number;
    reviewText: string;
    easyToUnderstand: boolean;
    helpfulVote: 'helpful' | 'not_helpful' | 'none';
    reportedIncorrect: boolean;
    incorrectDetails?: string;
    improvementSuggestion?: string;
    existingCreatedAt?: unknown;
  }
): Promise<VideoReviewRecord> {
  const docId = buildVideoReviewDocId(payload.videoKey, profile.uid);
  const path = `videoReviews/${docId}`;
  const cleanRating = Math.min(5, Math.max(1, Math.round(payload.rating)));
  const cleanReviewText = payload.reviewText.trim().slice(0, 1200);
  const cleanIncorrect = (payload.incorrectDetails || '').trim().slice(0, 500);
  const cleanSuggestion = (payload.improvementSuggestion || '').trim().slice(0, 500);

  const docPayload: Record<string, unknown> = {
    videoKey: payload.videoKey.slice(0, 64),
    videoTitle: payload.videoTitle.slice(0, 200),
    subject: payload.subject.slice(0, 64),
    board: profile.board.slice(0, 48),
    classLevel: profile.classLevel.slice(0, 8),
    uid: profile.uid,
    studentName: (profile.nickname || profile.displayName).slice(0, 80),
    rating: cleanRating,
    reviewText: cleanReviewText,
    easyToUnderstand: Boolean(payload.easyToUnderstand),
    helpfulVote: payload.helpfulVote,
    reportedIncorrect: Boolean(payload.reportedIncorrect),
    ...(cleanIncorrect ? { incorrectDetails: cleanIncorrect } : {}),
    ...(cleanSuggestion ? { improvementSuggestion: cleanSuggestion } : {}),
    createdAt: payload.existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'videoReviews', docId), docPayload);
    return {
      id: docId,
      videoKey: payload.videoKey,
      videoTitle: payload.videoTitle,
      subject: payload.subject,
      board: profile.board,
      classLevel: profile.classLevel,
      uid: profile.uid,
      studentName: (profile.nickname || profile.displayName).slice(0, 80),
      rating: cleanRating,
      reviewText: cleanReviewText,
      easyToUnderstand: Boolean(payload.easyToUnderstand),
      helpfulVote: payload.helpfulVote,
      reportedIncorrect: Boolean(payload.reportedIncorrect),
      ...(cleanIncorrect ? { incorrectDetails: cleanIncorrect } : {}),
      ...(cleanSuggestion ? { improvementSuggestion: cleanSuggestion } : {}),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function computeVideoRatingSummary(reviews: VideoReviewRecord[]): {
  averageRating: number;
  totalReviews: number;
  easyCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  reportCount: number;
} {
  const totalReviews = reviews.length;
  if (totalReviews === 0) {
    return {
      averageRating: 0,
      totalReviews: 0,
      easyCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      reportCount: 0,
    };
  }
  let sum = 0;
  let easyCount = 0;
  let helpfulCount = 0;
  let notHelpfulCount = 0;
  let reportCount = 0;
  for (const r of reviews) {
    sum += Number(r.rating || 0);
    if (r.easyToUnderstand) easyCount += 1;
    if (r.helpfulVote === 'helpful') helpfulCount += 1;
    if (r.helpfulVote === 'not_helpful') notHelpfulCount += 1;
    if (r.reportedIncorrect) reportCount += 1;
  }
  return {
    averageRating: Math.round((sum / totalReviews) * 10) / 10,
    totalReviews,
    easyCount,
    helpfulCount,
    notHelpfulCount,
    reportCount,
  };
}

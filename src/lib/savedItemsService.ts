import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { extractSafeLinks, getChatSessionDate } from './chatMedia';
import type {
  BlockedPeerRecord,
  ChatReportRecord,
  DirectMessage,
  SavedChatCategory,
  SavedChatItem,
  SectionMessage,
  UserProfile,
} from '../types/studySphere';

export function buildSavedItemId(uid: string, sourceMessageId: string, category: SavedChatCategory): string {
  const cleanMsg = sourceMessageId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return `sav_${category}_${cleanMsg}`.slice(0, 120);
}

export function inferSavedCategoryFromMessage(
  msg: Pick<SectionMessage | DirectMessage, 'messageType' | 'attachment' | 'linkPreview' | 'text'>
): SavedChatCategory | null {
  if (msg.messageType === 'image' || msg.attachment?.mimeType?.startsWith('image/')) return 'photos';
  if (msg.messageType === 'voice' || msg.attachment?.mimeType?.startsWith('audio/')) return 'voice';
  if (msg.messageType === 'pdf' || msg.messageType === 'document' || msg.attachment) return 'documents';
  if (msg.messageType === 'link' || msg.linkPreview?.url) return 'links';
  const links = extractSafeLinks(msg.text || '');
  if (links.length > 0) return 'links';
  return null;
}

export function buildSavedItemFromGroupMessage(
  uid: string,
  scope: 'class' | 'section',
  roomId: string,
  msg: SectionMessage
): SavedChatItem | null {
  const category = inferSavedCategoryFromMessage(msg);
  if (!category) return null;
  const links = extractSafeLinks(msg.text || '');
  const linkUrl = msg.linkPreview?.url || links[0]?.url;
  return {
    id: buildSavedItemId(uid, msg.id, category),
    uid,
    category,
    sourceScope: scope,
    sourceRoomOrChatId: roomId,
    sourceMessageId: msg.id,
    sessionDate: getChatSessionDate(msg.createdAt, msg.sessionDate),
    senderId: msg.authorId,
    senderName: msg.authorName,
    text: (msg.text || '').slice(0, 1000),
    ...(linkUrl ? { linkUrl: linkUrl.slice(0, 500) } : {}),
    ...(msg.attachment ? { attachment: msg.attachment } : {}),
    ...(msg.conceptTag ? { conceptTag: msg.conceptTag } : {}),
    savedAtMs: Date.now(),
  };
}

export function buildSavedItemFromDirectMessage(
  uid: string,
  chatId: string,
  peerUid: string,
  peerName: string,
  msg: DirectMessage
): SavedChatItem | null {
  const category = inferSavedCategoryFromMessage(msg);
  if (!category) return null;
  const links = extractSafeLinks(msg.text || '');
  const linkUrl = msg.linkPreview?.url || links[0]?.url;
  return {
    id: buildSavedItemId(uid, msg.id, category),
    uid,
    category,
    sourceScope: 'direct',
    sourceRoomOrChatId: chatId,
    sourceMessageId: msg.id,
    peerUid,
    peerName,
    sessionDate: getChatSessionDate(msg.createdAt, msg.sessionDate),
    senderId: msg.senderId,
    senderName: msg.senderName,
    text: (msg.text || '').slice(0, 1000),
    ...(linkUrl ? { linkUrl: linkUrl.slice(0, 500) } : {}),
    ...(msg.attachment ? { attachment: msg.attachment } : {}),
    ...(msg.conceptTag ? { conceptTag: msg.conceptTag } : {}),
    savedAtMs: Date.now(),
  };
}

export function subscribeToSavedChatItems(
  uid: string,
  onItems: (items: SavedChatItem[]) => void
): () => void {
  const path = `users/${uid}/savedChatItems`;
  const q = query(
    collection(db, 'users', uid, 'savedChatItems'),
    where('uid', '==', uid),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SavedChatItem, 'id'>) }))
        .sort((a, b) => (b.savedAtMs || 0) - (a.savedAtMs || 0));
      onItems(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveChatItemToFirestore(uid: string, item: SavedChatItem): Promise<void> {
  const path = `users/${uid}/savedChatItems/${item.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedChatItems', item.id), {
      ...item,
      uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedChatItemFromFirestore(uid: string, itemId: string): Promise<void> {
  const path = `users/${uid}/savedChatItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedChatItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToBlockedPeers(
  uid: string,
  onBlocked: (list: BlockedPeerRecord[]) => void
): () => void {
  const path = `users/${uid}/blockedPeers`;
  const q = query(
    collection(db, 'users', uid, 'blockedPeers'),
    where('uid', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      onBlocked(snap.docs.map((d) => d.data() as BlockedPeerRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function blockPeerInFirestore(
  uid: string,
  peerUid: string,
  peerName: string
): Promise<void> {
  const cleanPeer = peerUid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${uid}/blockedPeers/${cleanPeer}`;
  try {
    await setDoc(doc(db, 'users', uid, 'blockedPeers', cleanPeer), {
      uid,
      peerUid,
      peerName: peerName.slice(0, 80),
      blockedAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function unblockPeerInFirestore(uid: string, peerUid: string): Promise<void> {
  const cleanPeer = peerUid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${uid}/blockedPeers/${cleanPeer}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'blockedPeers', cleanPeer));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitChatReportToFirestore(
  reporterProfile: UserProfile,
  payload: Omit<ChatReportRecord, 'id' | 'reporterUid' | 'reporterName' | 'status' | 'createdAt'>
): Promise<string> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `chatReports/${reportId}`;
  try {
    await setDoc(doc(db, 'chatReports', reportId), {
      id: reportId,
      reporterUid: reporterProfile.uid,
      reporterName: (reporterProfile.nickname || reporterProfile.displayName).slice(0, 80),
      reportedUid: payload.reportedUid,
      reportedName: payload.reportedName.slice(0, 80),
      sourceScope: payload.sourceScope,
      roomOrChatId: payload.roomOrChatId.slice(0, 128),
      messageId: payload.messageId.slice(0, 128),
      reason: payload.reason,
      ...(payload.details ? { details: payload.details.trim().slice(0, 500) } : {}),
      messageExcerpt: (payload.messageExcerpt || '[attachment]').slice(0, 200),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

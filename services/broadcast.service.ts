import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  Broadcast,
  JoinRequest,
  CreateBroadcastData,
  CreateJoinRequestData,
} from '@/types/broadcast.types';

const BROADCASTS_COLLECTION = 'broadcasts';
const JOIN_REQUESTS_COLLECTION = 'joinRequests';

export async function createBroadcast(data: CreateBroadcastData): Promise<string> {
  const expiresAt = Date.now() + data.durationMinutes * 60 * 1000;
  const docRef = await addDoc(collection(db, BROADCASTS_COLLECTION), {
    groupId: data.groupId,
    groupName: data.groupName,
    memberCount: data.memberCount,
    createdBy: data.createdBy,
    location: data.location,
    activity: data.activity,
    expiresAt,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function deleteBroadcast(broadcastId: string): Promise<void> {
  await deleteDoc(doc(db, BROADCASTS_COLLECTION, broadcastId));
}

export function subscribeToActiveBroadcasts(
  onData: (broadcasts: Broadcast[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, BROADCASTS_COLLECTION),
    where('expiresAt', '>', Date.now()),
  );
  return onSnapshot(q, (snapshot) => {
    const now = Date.now();
    const broadcasts = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() } as Broadcast))
      .filter((b) => b.expiresAt > now);
    onData(broadcasts);
  }, onError);
}

export function subscribeToGroupBroadcast(
  groupId: string,
  onData: (broadcast: Broadcast | null) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, BROADCASTS_COLLECTION),
    where('groupId', '==', groupId),
    where('expiresAt', '>', Date.now()),
  );
  return onSnapshot(q, (snapshot) => {
    const now = Date.now();
    const active = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() } as Broadcast))
      .filter((b) => b.expiresAt > now);
    onData(active.length > 0 ? active[0] : null);
  }, onError);
}

export async function createJoinRequest(data: CreateJoinRequestData): Promise<string> {
  const docRef = await addDoc(collection(db, JOIN_REQUESTS_COLLECTION), {
    broadcastId: data.broadcastId,
    requestingGroupId: data.requestingGroupId,
    requestingGroupName: data.requestingGroupName,
    requestingMemberCount: data.requestingMemberCount,
    targetGroupId: data.targetGroupId,
    message: data.message,
    status: 'pending',
    requestedBy: data.requestedBy,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function respondToJoinRequest(
  requestId: string,
  status: 'accepted' | 'declined',
  respondedBy: string,
): Promise<void> {
  await updateDoc(doc(db, JOIN_REQUESTS_COLLECTION, requestId), {
    status,
    respondedBy,
    respondedAt: Date.now(),
  });
}

export function subscribeToGroupJoinRequests(
  groupId: string,
  onData: (requests: JoinRequest[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, JOIN_REQUESTS_COLLECTION),
    where('targetGroupId', '==', groupId),
    where('status', '==', 'pending'),
  );
  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as JoinRequest));
    onData(requests);
  }, onError);
}

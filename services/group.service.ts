import {
  collection,
  doc,
  addDoc,
  getDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Group, GroupInvitation } from '@/types/group.types';

const GROUPS_COLLECTION = 'groups';
const INVITATIONS_COLLECTION = 'groupInvitations';

export async function createGroup(name: string, creatorId: string): Promise<string> {
  const docRef = await addDoc(collection(db, GROUPS_COLLECTION), {
    name,
    createdBy: creatorId,
    memberIds: [creatorId],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export function subscribeToUserGroups(
  uid: string,
  onData: (groups: Group[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, GROUPS_COLLECTION),
    where('memberIds', 'array-contains', uid),
  );
  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Group));
    onData(groups);
  }, onError);
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const snapshot = await getDoc(doc(db, GROUPS_COLLECTION, groupId));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() } as Group;
}

export async function leaveGroup(groupId: string, uid: string): Promise<void> {
  const groupRef = doc(db, GROUPS_COLLECTION, groupId);
  await updateDoc(groupRef, {
    memberIds: arrayRemove(uid),
    updatedAt: serverTimestamp(),
  });
}

// --- Invitations ---

export async function inviteToGroup(
  groupId: string,
  groupName: string,
  invitedEmail: string,
  invitedBy: string,
  invitedByName: string,
): Promise<string> {
  const docRef = await addDoc(collection(db, INVITATIONS_COLLECTION), {
    groupId,
    groupName,
    invitedEmail: invitedEmail.toLowerCase(),
    invitedBy,
    invitedByName,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export function subscribeToPendingInvitations(
  email: string,
  onData: (invitations: GroupInvitation[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, INVITATIONS_COLLECTION),
    where('invitedEmail', '==', email.toLowerCase()),
    where('status', '==', 'pending'),
  );
  return onSnapshot(q, (snapshot) => {
    const invitations = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as GroupInvitation));
    onData(invitations);
  }, onError);
}

export async function acceptInvitation(invitationId: string, groupId: string, uid: string): Promise<void> {
  const invRef = doc(db, INVITATIONS_COLLECTION, invitationId);
  await updateDoc(invRef, { status: 'accepted' });

  const groupRef = doc(db, GROUPS_COLLECTION, groupId);
  await updateDoc(groupRef, {
    memberIds: arrayUnion(uid),
    updatedAt: serverTimestamp(),
  });
}

export async function declineInvitation(invitationId: string): Promise<void> {
  const invRef = doc(db, INVITATIONS_COLLECTION, invitationId);
  await updateDoc(invRef, { status: 'declined' });
}

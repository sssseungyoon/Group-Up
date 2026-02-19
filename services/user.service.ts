import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { User, CreateUserData, UpdateUserData } from '@/types/user.types';

const USERS_COLLECTION = 'users';

export async function createUserProfile(data: CreateUserData): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, data.uid);
  await setDoc(userRef, {
    ...data,
    university: '',
    bio: '',
    profilePictureUrl: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) return null;
  return snapshot.data() as User;
}

export async function updateUserProfile(uid: string, data: UpdateUserData): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

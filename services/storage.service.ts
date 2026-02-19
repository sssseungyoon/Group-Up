import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

export async function uploadProfilePicture(uid: string, uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const storageRef = ref(storage, `profilePictures/${uid}`);
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}

export async function deleteProfilePicture(uid: string): Promise<void> {
  const storageRef = ref(storage, `profilePictures/${uid}`);
  await deleteObject(storageRef);
}

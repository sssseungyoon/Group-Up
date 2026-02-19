import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useUser } from '@/hooks/useUser';
import { useImagePicker } from '@/hooks/useImagePicker';
import { logout } from '@/services/auth.service';
import { createUserProfile, updateUserProfile } from '@/services/user.service';
import { uploadProfilePicture } from '@/services/storage.service';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { EditProfileModal } from '@/components/profile/EditProfileModal';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Colors } from '@/constants/colors';

export default function ProfileScreen() {
  const { user: authUser } = useAuth();
  const { user: profile, loading } = useUser(authUser?.uid);
  const { pickImage } = useImagePicker();
  const [editModalVisible, setEditModalVisible] = useState(false);

  useEffect(() => {
    if (!loading && !profile && authUser) {
      createUserProfile({
        uid: authUser.uid,
        email: authUser.email ?? '',
        name: authUser.displayName ?? authUser.email?.split('@')[0] ?? 'User',
      });
    }
  }, [loading, profile, authUser]);

  if (loading || !profile) {
    return <LoadingSpinner />;
  }

  async function handleEditPhoto() {
    const uri = await pickImage();
    if (uri && authUser) {
      try {
        const downloadUrl = await uploadProfilePicture(authUser.uid, uri);
        await updateUserProfile(authUser.uid, { profilePictureUrl: downloadUrl });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to upload photo';
        Alert.alert('Error', message);
      }
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ProfileHeader user={profile} onEditPhoto={handleEditPhoto} />

      <View style={styles.actions}>
        <Button title="Edit Profile" onPress={() => setEditModalVisible(true)} variant="outline" />
        <View style={styles.spacer} />
        <Button title="Log Out" onPress={handleLogout} variant="danger" />
      </View>

      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        user={profile}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 24,
  },
  actions: {
    marginTop: 24,
  },
  spacer: {
    height: 12,
  },
});

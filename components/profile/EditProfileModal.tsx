import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { updateUserProfile } from '@/services/user.service';
import { isValidName } from '@/utils/validation.utils';
import type { User } from '@/types/user.types';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  user: User;
}

export function EditProfileModal({ visible, onClose, user }: EditProfileModalProps) {
  const [name, setName] = useState(user.name);
  const [university, setUniversity] = useState(user.university);
  const [bio, setBio] = useState(user.bio);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    const nameError = isValidName(name);
    if (nameError) {
      Alert.alert('Validation Error', nameError);
      return;
    }

    setLoading(true);
    try {
      await updateUserProfile(user.uid, {
        name: name.trim(),
        university: university.trim(),
        bio: bio.trim(),
      });
      onClose();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update profile';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Edit Profile</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Input label="Name" value={name} onChangeText={setName} autoCapitalize="words" />
          <Input label="University" value={university} onChangeText={setUniversity} placeholder="Your university" />
          <Input
            label="Bio"
            value={bio}
            onChangeText={setBio}
            placeholder="Tell us about yourself"
            multiline
            numberOfLines={3}
            style={styles.bioInput}
          />
          <Button title="Save" onPress={handleSave} loading={loading} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancel: {
    color: Colors.primary,
    fontSize: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
  },
  placeholder: {
    width: 50,
  },
  form: {
    padding: 24,
  },
  bioInput: {
    height: 80,
    textAlignVertical: 'top',
  },
});

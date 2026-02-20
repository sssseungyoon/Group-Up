import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Group } from '@/types/group.types';
import type { Broadcast } from '@/types/broadcast.types';

interface JoinRequestModalProps {
  visible: boolean;
  broadcast: Broadcast | null;
  groups: Group[];
  onClose: () => void;
  onSubmit: (requestingGroupId: string, message: string) => Promise<void>;
}

export default function JoinRequestModal({
  visible,
  broadcast,
  groups,
  onClose,
  onSubmit,
}: JoinRequestModalProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? '');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleClose() {
    setMessage('');
    onClose();
  }

  async function handleSubmit() {
    if (!selectedGroupId) {
      Alert.alert('Error', 'Please select a group.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(selectedGroupId, message.trim());
      handleClose();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to send join request';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  if (!broadcast) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Join Request</Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Request to join <Text style={styles.bold}>{broadcast.groupName}</Text> for{' '}
            <Text style={styles.bold}>{broadcast.activity}</Text>
          </Text>

          {groups.length > 1 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Send as</Text>
              {groups.map((group) => (
                <TouchableOpacity
                  key={group.id}
                  style={[
                    styles.groupOption,
                    selectedGroupId === group.id && styles.groupOptionSelected,
                  ]}
                  onPress={() => setSelectedGroupId(group.id)}
                >
                  <Text
                    style={[
                      styles.groupOptionText,
                      selectedGroupId === group.id && styles.groupOptionTextSelected,
                    ]}
                  >
                    {group.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Message (optional)</Text>
            <Input
              placeholder="e.g. We'd love to join! We have 3 people."
              value={message}
              onChangeText={setMessage}
              maxLength={200}
              multiline
            />
          </View>

          <Button
            title="Send Request"
            onPress={handleSubmit}
            loading={loading}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 16,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '600',
    color: Colors.text,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  groupOption: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  groupOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#EBF4FF',
  },
  groupOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  groupOptionTextSelected: {
    color: Colors.primary,
  },
});

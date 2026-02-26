import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';
import type { Group } from '@/types/group.types';

interface CreateBroadcastModalProps {
  visible: boolean;
  groups: Group[];
  onClose: () => void;
  onSubmit: (groupId: string, activity: string, durationMinutes: number) => Promise<void>;
}

const CATEGORIES: { label: string; emoji: string }[] = [
  // Sports
  { label: 'Basketball', emoji: '🏀' },
  { label: 'Soccer', emoji: '⚽' },
  { label: 'Tennis', emoji: '🎾' },
  { label: 'Volleyball', emoji: '🏐' },
  { label: 'Baseball', emoji: '⚾' },
  { label: 'Golf', emoji: '⛳' },
  { label: 'Swimming', emoji: '🏊' },
  { label: 'Cycling', emoji: '🚴' },
  // Active / Outdoors
  { label: 'Hiking', emoji: '🥾' },
  { label: 'Running', emoji: '🏃' },
  { label: 'Gym', emoji: '💪' },
  { label: 'Climbing', emoji: '🧗' },
  { label: 'Skiing', emoji: '⛷️' },
  { label: 'Beach', emoji: '🏖️' },
  // Food & Social
  { label: 'Coffee', emoji: '☕' },
  { label: 'Food', emoji: '🍔' },
  { label: 'Drinks', emoji: '🍻' },
  { label: 'Picnic', emoji: '🧺' },
  // Entertainment
  { label: 'Gaming', emoji: '🎮' },
  { label: 'Music', emoji: '🎵' },
  { label: 'Movies', emoji: '🎬' },
  { label: 'Karaoke', emoji: '🎤' },
  { label: 'Art', emoji: '🎨' },
  { label: 'Study', emoji: '📚' },
];

const DURATION_OPTIONS = [
  { label: '30 min', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '2 hours', value: 120 },
  { label: '3 hours', value: 180 },
];

export default function CreateBroadcastModal({
  visible,
  groups,
  onClose,
  onSubmit,
}: CreateBroadcastModalProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? '');
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);

  function handleClose() {
    setActivity('');
    setDuration(60);
    onClose();
  }

  async function handleSubmit() {
    if (!selectedGroupId) {
      Alert.alert('Error', 'Please select a group.');
      return;
    }
    if (!activity) {
      Alert.alert('Error', 'Please select an activity.');
      return;
    }
    setLoading(true);
    try {
      await onSubmit(selectedGroupId, activity, duration);
      handleClose();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to create broadcast';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Start Broadcasting</Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Group selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Group</Text>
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
                  <Text style={styles.groupOptionMeta}>
                    {group.memberIds.length}{' '}
                    {group.memberIds.length === 1 ? 'member' : 'members'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Activity category grid */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What are you doing?</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => {
                  const selected = activity === cat.label;
                  return (
                    <TouchableOpacity
                      key={cat.label}
                      style={[styles.categoryTile, selected && styles.categoryTileSelected]}
                      onPress={() => setActivity(cat.label)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                      <Text
                        style={[
                          styles.categoryLabel,
                          selected && styles.categoryLabelSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Duration */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Duration</Text>
              <View style={styles.durationRow}>
                {DURATION_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.durationOption,
                      duration === opt.value && styles.durationOptionSelected,
                    ]}
                    onPress={() => setDuration(opt.value)}
                  >
                    <Text
                      style={[
                        styles.durationText,
                        duration === opt.value && styles.durationTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <Button
            title="Start Broadcasting"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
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
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  body: {
    flexGrow: 0,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  groupOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  groupOptionMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryTile: {
    width: '31%',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  categoryTileSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#EBF4FF',
  },
  categoryEmoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  categoryLabelSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  durationRow: {
    flexDirection: 'row',
    gap: 8,
  },
  durationOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  durationOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#EBF4FF',
  },
  durationText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
  },
  durationTextSelected: {
    color: Colors.primary,
  },
  submitButton: {
    marginTop: 8,
  },
});

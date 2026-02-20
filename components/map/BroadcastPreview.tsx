import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';
import type { Broadcast } from '@/types/broadcast.types';

interface BroadcastPreviewProps {
  broadcast: Broadcast;
  isOwnGroup: boolean;
  onJoinRequest: () => void;
  onClose: () => void;
}

function formatTimeRemaining(expiresAt: number): string {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'Expired';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m remaining`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m remaining`;
}

export default function BroadcastPreview({
  broadcast,
  isOwnGroup,
  onJoinRequest,
  onClose,
}: BroadcastPreviewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.groupName}>{broadcast.groupName}</Text>
          <View style={styles.memberRow}>
            <Ionicons name="people-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.memberCount}>
              {broadcast.memberCount} {broadcast.memberCount === 1 ? 'member' : 'members'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.activityRow}>
        <Ionicons name="megaphone-outline" size={16} color={Colors.primary} />
        <Text style={styles.activity}>{broadcast.activity}</Text>
      </View>

      <View style={styles.timeRow}>
        <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
        <Text style={styles.timeText}>{formatTimeRemaining(broadcast.expiresAt)}</Text>
      </View>

      {!isOwnGroup && (
        <Button
          title="Send Join Request"
          onPress={onJoinRequest}
          style={styles.joinButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  memberCount: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    backgroundColor: Colors.surface,
    padding: 10,
    borderRadius: 8,
  },
  activity: {
    fontSize: 15,
    color: Colors.text,
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  timeText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  joinButton: {
    marginTop: 12,
  },
});

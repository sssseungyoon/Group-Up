import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import type { Broadcast } from '@/types/broadcast.types';

interface ActiveBroadcastBannerProps {
  broadcast: Broadcast;
  pendingRequestCount: number;
  onViewRequests: () => void;
  onStop: () => void;
  onPress: () => void;
}

function formatTimeRemaining(expiresAt: number): string {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'Expired';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m left`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${hours}h ${remaining}m left`;
}

export default function ActiveBroadcastBanner({
  broadcast,
  pendingRequestCount,
  onViewRequests,
  onStop,
  onPress,
}: ActiveBroadcastBannerProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.content}>
        <View style={styles.left}>
          <Ionicons name="radio" size={18} color={Colors.white} />
          <View style={styles.textContainer}>
            <Text style={styles.title} numberOfLines={1}>
              Broadcasting: {broadcast.activity}
            </Text>
            <Text style={styles.time}>{formatTimeRemaining(broadcast.expiresAt)}</Text>
          </View>
        </View>
        <View style={styles.right}>
          {pendingRequestCount > 0 && (
            <TouchableOpacity style={styles.badge} onPress={onViewRequests}>
              <Ionicons name="mail" size={14} color={Colors.white} />
              <Text style={styles.badgeText}>{pendingRequestCount}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.stopButton} onPress={onStop}>
            <Ionicons name="stop-circle" size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingTop: 56,
    paddingBottom: 12,
    paddingHorizontal: 16,
    zIndex: 10,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
  time: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  stopButton: {
    padding: 4,
  },
});

import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';
import type { JoinRequest } from '@/types/broadcast.types';

interface JoinRequestCardProps {
  request: JoinRequest;
  onAccept: (requestId: string) => Promise<void>;
  onDecline: (requestId: string) => Promise<void>;
}

export default function JoinRequestCard({ request, onAccept, onDecline }: JoinRequestCardProps) {
  const [loading, setLoading] = useState<'accept' | 'decline' | null>(null);

  async function handleAccept() {
    setLoading('accept');
    try {
      await onAccept(request.id);
    } finally {
      setLoading(null);
    }
  }

  async function handleDecline() {
    setLoading('decline');
    try {
      await onDecline(request.id);
    } finally {
      setLoading(null);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.groupName}>{request.requestingGroupName}</Text>
        <View style={styles.memberRow}>
          <Ionicons name="people-outline" size={13} color={Colors.textSecondary} />
          <Text style={styles.memberCount}>
            {request.requestingMemberCount} {request.requestingMemberCount === 1 ? 'member' : 'members'}
          </Text>
        </View>
        {request.message ? (
          <Text style={styles.message} numberOfLines={2}>
            &ldquo;{request.message}&rdquo;
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <Button
          title="Accept"
          onPress={handleAccept}
          loading={loading === 'accept'}
          style={styles.acceptButton}
          textStyle={styles.actionText}
        />
        <Button
          title="Decline"
          variant="outline"
          onPress={handleDecline}
          loading={loading === 'decline'}
          style={styles.declineButton}
          textStyle={styles.actionText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  info: {
    marginBottom: 10,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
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
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    flex: 1,
    paddingVertical: 8,
  },
  declineButton: {
    flex: 1,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 14,
  },
});

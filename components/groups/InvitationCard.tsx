import { View, Text, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import type { GroupInvitation } from '@/types/group.types';

interface InvitationCardProps {
  invitation: GroupInvitation;
  onAccept: () => void;
  onDecline: () => void;
}

export function InvitationCard({ invitation, onAccept, onDecline }: InvitationCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.groupName}>{invitation.groupName}</Text>
      <Text style={styles.invitedBy}>Invited by {invitation.invitedByName}</Text>
      <View style={styles.actions}>
        <Button title="Accept" onPress={onAccept} style={styles.button} />
        <View style={styles.spacer} />
        <Button title="Decline" onPress={onDecline} variant="outline" style={styles.button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginBottom: 12,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  invitedBy: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
  },
  spacer: {
    width: 8,
  },
});

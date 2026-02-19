import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useGroups } from '@/hooks/useGroups';
import { useInvitations } from '@/hooks/useInvitations';
import { acceptInvitation, declineInvitation } from '@/services/group.service';
import { GroupCard } from '@/components/groups/GroupCard';
import { InvitationCard } from '@/components/groups/InvitationCard';
import { CreateGroupModal } from '@/components/groups/CreateGroupModal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Colors } from '@/constants/colors';

export default function GroupsScreen() {
  const { user } = useAuth();
  const { groups, loading: groupsLoading } = useGroups(user?.uid);
  const { invitations, loading: invitationsLoading } = useInvitations(user?.email ?? undefined);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  if (groupsLoading || invitationsLoading) {
    return <LoadingSpinner />;
  }

  async function handleAccept(invitationId: string, groupId: string) {
    if (!user) return;
    try {
      await acceptInvitation(invitationId, groupId, user.uid);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to accept invitation';
      Alert.alert('Error', message);
    }
  }

  async function handleDecline(invitationId: string) {
    try {
      await declineInvitation(invitationId);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to decline invitation';
      Alert.alert('Error', message);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Groups</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {invitations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pending Invitations</Text>
            {invitations.map((inv) => (
              <InvitationCard
                key={inv.id}
                invitation={inv}
                onAccept={() => handleAccept(inv.id, inv.groupId)}
                onDecline={() => handleDecline(inv.id)}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Groups</Text>
          {groups.length === 0 ? (
            <Text style={styles.empty}>No groups yet. Create one to get started!</Text>
          ) : (
            groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onPress={() => router.push(`/(tabs)/groups/${group.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setCreateModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      {user && (
        <CreateGroupModal
          visible={createModalVisible}
          onClose={() => setCreateModalVisible(false)}
          userId={user.uid}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  content: {
    padding: 24,
    paddingTop: 0,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  empty: {
    color: Colors.textLight,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 32,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

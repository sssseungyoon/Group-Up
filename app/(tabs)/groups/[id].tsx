import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useUser } from '@/hooks/useUser';
import { getGroup, leaveGroup, inviteToGroup } from '@/services/group.service';
import { GroupMemberList } from '@/components/groups/GroupMemberList';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Colors } from '@/constants/colors';
import { isValidEmail } from '@/utils/validation.utils';
import type { Group } from '@/types/group.types';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: authUser } = useAuth();
  const { user: profile } = useUser(authUser?.uid);
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    async function fetchGroup() {
      if (!id) return;
      const data = await getGroup(id);
      setGroup(data);
      setLoading(false);
    }
    fetchGroup();
  }, [id]);

  if (loading || !group) {
    return <LoadingSpinner />;
  }

  async function handleInvite() {
    if (!authUser || !profile || !group) return;
    if (!isValidEmail(inviteEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setInviting(true);
    try {
      await inviteToGroup(group.id, group.name, inviteEmail.trim(), authUser.uid, profile.name);
      setInviteEmail('');
      Alert.alert('Sent', 'Invitation sent successfully.');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to send invitation';
      Alert.alert('Error', message);
    } finally {
      setInviting(false);
    }
  }

  async function handleLeave() {
    if (!authUser || !group) return;
    Alert.alert('Leave Group', `Are you sure you want to leave "${group.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          try {
            await leaveGroup(group.id, authUser.uid);
            router.back();
          } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to leave group';
            Alert.alert('Error', message);
          }
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{ title: group.name, headerShown: true }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.groupName}>{group.name}</Text>

        <GroupMemberList memberIds={group.memberIds} />

        <View style={styles.inviteSection}>
          <Text style={styles.sectionTitle}>Invite a Friend</Text>
          <Input
            placeholder="friend@example.com"
            value={inviteEmail}
            onChangeText={setInviteEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Button title="Send Invite" onPress={handleInvite} loading={inviting} />
        </View>

        <View style={styles.leaveSection}>
          <Button title="Leave Group" onPress={handleLeave} variant="danger" />
        </View>
      </ScrollView>
    </>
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
  groupName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  inviteSection: {
    marginTop: 32,
  },
  leaveSection: {
    marginTop: 32,
    marginBottom: 40,
  },
});

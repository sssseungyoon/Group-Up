import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { Colors } from '@/constants/colors';
import { getUserProfile } from '@/services/user.service';
import type { User } from '@/types/user.types';

interface GroupMemberListProps {
  memberIds: string[];
}

export function GroupMemberList({ memberIds }: GroupMemberListProps) {
  const [members, setMembers] = useState<User[]>([]);

  useEffect(() => {
    async function fetchMembers() {
      const profiles = await Promise.all(
        memberIds.map((id) => getUserProfile(id)),
      );
      setMembers(profiles.filter((p): p is User => p !== null));
    }
    fetchMembers();
  }, [memberIds]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Members ({memberIds.length})</Text>
      {members.map((member) => (
        <View key={member.uid} style={styles.member}>
          <Avatar uri={member.profilePictureUrl} name={member.name} size={40} />
          <View style={styles.info}>
            <Text style={styles.name}>{member.name}</Text>
            {member.university ? (
              <Text style={styles.university}>{member.university}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  info: {
    marginLeft: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  university: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

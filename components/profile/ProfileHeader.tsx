import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { Colors } from '@/constants/colors';
import type { User } from '@/types/user.types';

interface ProfileHeaderProps {
  user: User;
  onEditPhoto?: () => void;
}

export function ProfileHeader({ user, onEditPhoto }: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onEditPhoto} activeOpacity={0.7}>
        <Avatar uri={user.profilePictureUrl} name={user.name} size={100} />
        <View style={styles.editBadge}>
          <Text style={styles.editBadgeText}>Edit</Text>
        </View>
      </TouchableOpacity>
      <Text style={styles.name}>{user.name}</Text>
      {user.university ? <Text style={styles.university}>{user.university}</Text> : null}
      {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  editBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 12,
  },
  university: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  bio: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

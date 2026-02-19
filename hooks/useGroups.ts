import { useEffect, useState } from 'react';
import { subscribeToUserGroups } from '@/services/group.service';
import type { Group } from '@/types/group.types';

export function useGroups(uid: string | undefined) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setGroups([]);
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToUserGroups(
      uid,
      (data) => {
        setGroups(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to groups:', error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [uid]);

  return { groups, loading };
}

import { useEffect, useState } from 'react';
import { subscribeToGroupJoinRequests } from '@/services/broadcast.service';
import type { JoinRequest } from '@/types/broadcast.types';

export function useJoinRequests(groupIds: string[]) {
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (groupIds.length === 0) {
      setRequests([]);
      setLoading(false);
      return;
    }

    const unsubscribes = groupIds.map((groupId) =>
      subscribeToGroupJoinRequests(
        groupId,
        (data) => {
          setRequests((prev) => {
            const filtered = prev.filter((r) => r.targetGroupId !== groupId);
            return [...filtered, ...data];
          });
          setLoading(false);
        },
        (error) => {
          console.error('Error subscribing to join requests:', error);
          setLoading(false);
        },
      ),
    );

    return () => unsubscribes.forEach((unsub) => unsub());
  }, [groupIds.join(',')]);

  return { requests, loading };
}

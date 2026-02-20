import { useEffect, useState } from 'react';
import { subscribeToGroupBroadcast } from '@/services/broadcast.service';
import type { Broadcast } from '@/types/broadcast.types';

export function useGroupBroadcast(groupId: string | undefined) {
  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) {
      setBroadcast(null);
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToGroupBroadcast(
      groupId,
      (data) => {
        setBroadcast(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to group broadcast:', error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [groupId]);

  return { broadcast, loading };
}

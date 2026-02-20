import { useEffect, useState } from 'react';
import { subscribeToActiveBroadcasts } from '@/services/broadcast.service';
import type { Broadcast } from '@/types/broadcast.types';

export function useBroadcasts() {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToActiveBroadcasts(
      (data) => {
        setBroadcasts(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to broadcasts:', error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  return { broadcasts, loading };
}

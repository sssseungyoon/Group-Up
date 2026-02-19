import { useEffect, useState } from 'react';
import { subscribeToPendingInvitations } from '@/services/group.service';
import type { GroupInvitation } from '@/types/group.types';

export function useInvitations(email: string | undefined) {
  const [invitations, setInvitations] = useState<GroupInvitation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!email) {
      setInvitations([]);
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToPendingInvitations(
      email,
      (data) => {
        setInvitations(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to invitations:', error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [email]);

  return { invitations, loading };
}

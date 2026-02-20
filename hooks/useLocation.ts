import { useEffect, useState } from 'react';
import { getCurrentLocation } from '@/services/location.service';

export function useLocation() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchLocation() {
      try {
        const loc = await getCurrentLocation();
        if (!mounted) return;
        if (loc) {
          setLocation(loc);
        } else {
          setError('Location permission denied');
        }
      } catch (e) {
        if (!mounted) return;
        setError('Failed to get location');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchLocation();
    return () => { mounted = false; };
  }, []);

  return { location, loading, error };
}

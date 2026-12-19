import { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { fixSpeed, type Fix } from '../lib/trip';

export type GpsStatus = 'starting' | 'denied' | 'searching' | 'ok' | 'error';

/** Watches GPS while mounted and reports the latest fix and speed (m/s). */
export function useSpeed(onFix?: (fix: Fix) => void) {
  const [status, setStatus] = useState<GpsStatus>('starting');
  const [speed, setSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const prev = useRef<Fix | null>(null);
  const cb = useRef(onFix);
  cb.current = onFix;

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;
    (async () => {
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      if (perm !== 'granted') {
        setStatus('denied');
        return;
      }
      setStatus('searching');
      try {
        sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 0 },
          (loc) => {
            const fix: Fix = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              speed: loc.coords.speed,
              accuracy: loc.coords.accuracy,
              timestamp: loc.timestamp,
            };
            const s = fixSpeed(fix, prev.current);
            prev.current = fix;
            setSpeed(s < 0.3 ? 0 : s);
            setAccuracy(fix.accuracy);
            setStatus('ok');
            cb.current?.(fix);
          },
          () => setStatus('error'),
        );
        if (cancelled) sub.remove();
      } catch {
        setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  return { status, speed, accuracy };
}

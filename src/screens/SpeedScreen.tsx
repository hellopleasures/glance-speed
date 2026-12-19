import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useSpeed } from '../hooks/useSpeed';
import {
  addFix,
  averageMovingSpeed,
  distanceIn,
  finishTrip,
  formatDuration,
  newTrip,
  nextAlertState,
  speedIn,
  toMetersPerSecond,
  type Fix,
  type Trip,
  type TripState,
} from '../lib/trip';
import type { Settings } from '../lib/storage';
import { COLORS, THEMES } from '../lib/theme';
import { Button, Card, Stat } from '../components/ui';

type Props = {
  settings: Settings;
  isPro: boolean;
  onTripSaved: (trip: Trip) => void;
  onHudChange: (on: boolean) => void;
};

export function SpeedScreen({ settings, isPro, onTripSaved, onHudChange }: Props) {
  useKeepAwake();
  const accent = THEMES[isPro ? settings.theme : 'mint'].accent;
  const [trip, setTrip] = useState<TripState | null>(null);
  const [now, setNow] = useState(Date.now());
  const [hud, setHud] = useState(false);
  const [overLimit, setOverLimit] = useState(false);
  const armed = useRef(true);

  const onFix = useCallback((fix: Fix) => setTrip((t) => (t ? addFix(t, fix) : t)), []);
  const { status, speed, accuracy } = useSpeed(onFix);

  useEffect(() => {
    if (!trip) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [trip]);

  const alertsOn = isPro && settings.alertLimit > 0;
  useEffect(() => {
    if (!alertsOn) {
      setOverLimit(false);
      return;
    }
    const limit = toMetersPerSecond(settings.unit, settings.alertLimit);
    const next = nextAlertState(armed.current, speed, limit);
    armed.current = next.armed;
    if (next.fire) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setOverLimit(speed > limit);
  }, [speed, alertsOn, settings.alertLimit, settings.unit]);

  const toggleHud = () => {
    setHud((h) => {
      onHudChange(!h);
      return !h;
    });
  };

  const stopTrip = () => {
    if (!trip) return;
    onTripSaved(finishTrip(trip, Date.now()));
    setTrip(null);
  };

  const shown = Math.round(speedIn(settings.unit, speed));
  const unitLabel = settings.unit === 'mph' ? 'MPH' : 'KM/H';
  const distLabel = settings.unit === 'mph' ? 'mi' : 'km';
  const speedColor = overLimit ? COLORS.danger : accent;

  if (hud) {
    return (
      <Pressable style={styles.hud} onPress={toggleHud} accessibilityLabel="Exit HUD mode">
        <View style={styles.mirror}>
          <Text style={[styles.hudSpeed, { color: speedColor }]} adjustsFontSizeToFit numberOfLines={1}>
            {shown}
          </Text>
          <Text style={[styles.hudUnit, { color: speedColor }]}>{unitLabel}</Text>
        </View>
        <Text style={styles.hudHint}>Tap to exit HUD</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.wrap}>
      <GpsBadge status={status} accuracy={accuracy} />
      <View style={styles.center}>
        <Text style={[styles.speed, { color: speedColor }]} adjustsFontSizeToFit numberOfLines={1}>
          {status === 'denied' ? '--' : shown}
        </Text>
        <Text style={styles.unit}>{unitLabel}</Text>
        {alertsOn && (
          <Text style={[styles.limit, overLimit && { color: COLORS.danger }]}>
            Alert at {settings.alertLimit} {unitLabel.toLowerCase()}
          </Text>
        )}
      </View>

      {trip && (
        <Card style={styles.tripCard}>
          <View style={styles.row}>
            <Stat label="Distance" value={`${distanceIn(settings.unit, trip.distanceMeters).toFixed(2)} ${distLabel}`} />
            <Stat label="Time" value={formatDuration(now - trip.startedAt)} />
          </View>
          <View style={[styles.row, { marginTop: 14 }]}>
            <Stat label="Max" value={`${Math.round(speedIn(settings.unit, trip.maxSpeed))}`} />
            <Stat label="Avg moving" value={`${Math.round(speedIn(settings.unit, averageMovingSpeed(trip)))}`} />
          </View>
        </Card>
      )}

      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          {trip ? (
            <Button label="End trip" onPress={stopTrip} color={COLORS.danger} />
          ) : (
            <Button label="Start trip" onPress={() => setTrip(newTrip(Date.now()))} color={accent} disabled={status === 'denied'} />
          )}
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Button label="HUD mode" onPress={toggleHud} color={accent} outline />
        </View>
      </View>
    </View>
  );
}

function GpsBadge({ status, accuracy }: { status: string; accuracy: number | null }) {
  const text =
    status === 'denied'
      ? 'Location is off. Allow it in Settings to see your speed.'
      : status === 'ok'
        ? `GPS ±${accuracy != null ? Math.round(accuracy) : '?'} m`
        : status === 'error'
          ? 'GPS unavailable'
          : 'Finding GPS…';
  return <Text style={styles.badge}>{text}</Text>;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20 },
  badge: { color: COLORS.muted, textAlign: 'center', fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  speed: { fontSize: 180, fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -6 },
  unit: { color: COLORS.muted, fontSize: 22, fontWeight: '700', letterSpacing: 4 },
  limit: { color: COLORS.muted, marginTop: 10, fontSize: 14 },
  tripCard: { marginBottom: 16 },
  row: { flexDirection: 'row' },
  actions: { flexDirection: 'row', marginBottom: 8 },
  hud: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  // Mirrored so it reads correctly as a reflection on the windshield.
  mirror: { transform: [{ scaleY: -1 }], alignItems: 'center' },
  hudSpeed: { fontSize: 260, fontWeight: '800', fontVariant: ['tabular-nums'] },
  hudUnit: { fontSize: 36, fontWeight: '700', letterSpacing: 6 },
  hudHint: { position: 'absolute', bottom: 40, color: '#333', fontSize: 13 },
});

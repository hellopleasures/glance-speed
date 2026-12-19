import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { averageMovingSpeed, distanceIn, formatDuration, speedIn, type Trip } from '../lib/trip';
import type { Settings } from '../lib/storage';
import { COLORS } from '../lib/theme';
import { Card, Stat } from '../components/ui';
import { ProCard } from './ProCard';

type Props = {
  trips: Trip[];
  settings: Settings;
  isPro: boolean;
  accent: string;
  pro: { price: string; busy: boolean; message: string | null; buy: () => void; restore: () => void };
  onDelete: (id: string) => void;
};

export function TripsScreen({ trips, settings, isPro, accent, pro, onDelete }: Props) {
  const dist = settings.unit === 'mph' ? 'mi' : 'km';
  const unit = settings.unit === 'mph' ? 'mph' : 'km/h';

  if (!isPro) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.heading}>Trips</Text>
        <Text style={styles.empty}>
          Your current trip always shows on the speed screen. Unlock Pro to keep a history of every trip.
        </Text>
        <ProCard {...pro} onBuy={pro.buy} onRestore={pro.restore} accent={accent} />
      </View>
    );
  }

  const totalM = trips.reduce((s, t) => s + t.distanceMeters, 0);

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Trips</Text>
      <Text style={styles.sub}>
        {trips.length} trips · {distanceIn(settings.unit, totalM).toFixed(1)} {dist} total
      </Text>
      <FlatList
        data={trips}
        keyExtractor={(t) => t.id}
        ListEmptyComponent={<Text style={styles.empty}>No trips yet. Tap Start trip on the speed screen.</Text>}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <Pressable
            onLongPress={() =>
              Alert.alert('Delete this trip?', undefined, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
              ])
            }
          >
            <Card>
              <Text style={styles.date}>{new Date(item.startedAt).toLocaleString()}</Text>
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <Stat label={dist} value={distanceIn(settings.unit, item.distanceMeters).toFixed(2)} />
                <Stat label="time" value={formatDuration(item.endedAt - item.startedAt)} />
                <Stat label={`max ${unit}`} value={`${Math.round(speedIn(settings.unit, item.maxSpeed))}`} />
                <Stat label={`avg ${unit}`} value={`${Math.round(speedIn(settings.unit, averageMovingSpeed(item)))}`} />
              </View>
            </Card>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20 },
  heading: { color: COLORS.text, fontSize: 30, fontWeight: '800' },
  sub: { color: COLORS.muted, marginBottom: 16, marginTop: 4 },
  empty: { color: COLORS.muted, fontSize: 15, lineHeight: 21, marginVertical: 16 },
  date: { color: COLORS.text, fontWeight: '600' },
});

import { StyleSheet, Text } from 'react-native';
import { Button, Card } from '../components/ui';
import { COLORS } from '../lib/theme';

type Props = { price: string; busy: boolean; message: string | null; accent: string; onBuy: () => void; onRestore: () => void };

export function ProCard({ price, busy, message, accent, onBuy, onRestore }: Props) {
  return (
    <Card>
      <Text style={styles.title}>Glance Pro</Text>
      <Text style={styles.body}>
        Saved trip history, speed alerts and colour themes. One payment of {price}, yours forever. No subscription, no ads.
      </Text>
      <Button label={busy ? 'Working…' : `Unlock for ${price}`} onPress={onBuy} color={accent} disabled={busy} />
      <Text style={styles.restore} onPress={busy ? undefined : onRestore} accessibilityRole="button">
        Restore purchase
      </Text>
      {message && <Text style={styles.msg}>{message}</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800', marginBottom: 6 },
  body: { color: COLORS.muted, fontSize: 15, lineHeight: 21, marginBottom: 16 },
  restore: { color: COLORS.muted, textAlign: 'center', marginTop: 14, fontSize: 14, textDecorationLine: 'underline' },
  msg: { color: COLORS.text, textAlign: 'center', marginTop: 10, fontSize: 14 },
});

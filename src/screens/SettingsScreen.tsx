import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Settings, ThemeName } from '../lib/storage';
import { COLORS, PRIVACY_URL, THEMES } from '../lib/theme';
import { Card } from '../components/ui';
import { ProCard } from './ProCard';

type Props = {
  settings: Settings;
  isPro: boolean;
  accent: string;
  pro: { price: string; busy: boolean; message: string | null; buy: () => void; restore: () => void };
  onChange: (s: Settings) => void;
};

const LIMITS: Record<Settings['unit'], number[]> = {
  mph: [0, 25, 30, 35, 45, 55, 65, 70, 75, 80],
  kmh: [0, 30, 40, 50, 60, 80, 100, 110, 120, 130],
};

export function SettingsScreen({ settings, isPro, accent, pro, onChange }: Props) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.heading}>Settings</Text>

      <Text style={styles.label}>Units</Text>
      <View style={styles.chips}>
        {(['mph', 'kmh'] as const).map((u) => (
          <Chip
            key={u}
            label={u === 'mph' ? 'mph' : 'km/h'}
            on={settings.unit === u}
            accent={accent}
            onPress={() => set({ unit: u, alertLimit: 0 })}
          />
        ))}
      </View>

      <Text style={styles.label}>Speed alert {isPro ? '' : '(Pro)'}</Text>
      <View style={styles.chips}>
        {LIMITS[settings.unit].map((l) => (
          <Chip
            key={l}
            label={l === 0 ? 'Off' : `${l}`}
            on={settings.alertLimit === l}
            accent={accent}
            disabled={!isPro}
            onPress={() => set({ alertLimit: l })}
          />
        ))}
      </View>

      <Text style={styles.label}>Colour {isPro ? '' : '(Pro)'}</Text>
      <View style={styles.chips}>
        {(Object.keys(THEMES) as ThemeName[]).map((t) => (
          <Chip
            key={t}
            label={THEMES[t].label}
            on={settings.theme === t}
            accent={THEMES[t].accent}
            disabled={!isPro}
            onPress={() => set({ theme: t })}
          />
        ))}
      </View>

      <View style={{ height: 24 }} />
      {isPro ? (
        <Card>
          <Text style={styles.proOn}>Pro is unlocked. Thanks for supporting an ad-free app.</Text>
        </Card>
      ) : (
        <ProCard {...pro} onBuy={pro.buy} onRestore={pro.restore} accent={accent} />
      )}

      <Text style={styles.note}>
        Glance shows GPS speed for reference only. Always follow your vehicle's speedometer and local laws, and never
        handle your phone while driving. Location never leaves your phone.
      </Text>
      <Text style={styles.link} onPress={() => Linking.openURL(PRIVACY_URL)}>
        Privacy policy
      </Text>
    </ScrollView>
  );
}

function Chip({
  label,
  on,
  accent,
  disabled,
  onPress,
}: {
  label: string;
  on: boolean;
  accent: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, on && { backgroundColor: accent, borderColor: accent }, disabled && { opacity: 0.4 }]}
    >
      <Text style={[styles.chipText, on && { color: COLORS.bg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 40 },
  heading: { color: COLORS.text, fontSize: 30, fontWeight: '800', marginBottom: 8 },
  label: { color: COLORS.muted, marginTop: 20, marginBottom: 10, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  chipText: { color: COLORS.text, fontWeight: '600' },
  proOn: { color: COLORS.text, fontSize: 15 },
  note: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 24 },
  link: { color: COLORS.text, marginTop: 12, textDecorationLine: 'underline' },
});

import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SpeedScreen } from './src/screens/SpeedScreen';
import { TripsScreen } from './src/screens/TripsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { usePro } from './src/hooks/usePro';
import { DEFAULT_SETTINGS, deleteTrip, loadSettings, loadTrips, saveSettings, saveTrip, type Settings } from './src/lib/storage';
import { COLORS, THEMES } from './src/lib/theme';
import type { Trip } from './src/lib/trip';

type Tab = 'speed' | 'trips' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('speed');
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [hud, setHud] = useState(false);
  const pro = usePro();
  const accent = THEMES[pro.isPro ? settings.theme : 'mint'].accent;

  useEffect(() => {
    loadSettings().then(setSettings);
    loadTrips().then(setTrips);
  }, []);

  const changeSettings = useCallback((s: Settings) => {
    setSettings(s);
    saveSettings(s);
  }, []);

  const onTripSaved = useCallback(
    async (trip: Trip) => {
      // Free users see their current trip live; only Pro keeps history.
      if (pro.isPro) setTrips(await saveTrip(trip));
    },
    [pro.isPro],
  );

  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" hidden={hud} />
      {/* Speed screen stays mounted so GPS and the current trip keep running across tabs. */}
      <View style={[styles.screen, tab !== 'speed' && styles.hidden]}>
        <SpeedScreen settings={settings} isPro={pro.isPro} onTripSaved={onTripSaved} onHudChange={setHud} />
      </View>
      {tab === 'trips' && (
        <View style={styles.screen}>
          <TripsScreen
            trips={trips}
            settings={settings}
            isPro={pro.isPro}
            accent={accent}
            pro={pro}
            onDelete={async (id) => setTrips(await deleteTrip(id))}
          />
        </View>
      )}
      {tab === 'settings' && (
        <View style={styles.screen}>
          <SettingsScreen settings={settings} isPro={pro.isPro} accent={accent} pro={pro} onChange={changeSettings} />
        </View>
      )}
      {!hud && (
        <View style={styles.tabs}>
          {(['speed', 'trips', 'settings'] as Tab[]).map((t) => (
            <Pressable key={t} style={styles.tab} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }}>
              <Text style={[styles.tabText, tab === t && { color: accent }]}>
                {t === 'speed' ? 'Speed' : t === 'trips' ? 'Trips' : 'Settings'}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  screen: { flex: 1 },
  hidden: { display: 'none' },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: COLORS.border, paddingVertical: 10 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  tabText: { color: COLORS.muted, fontWeight: '700', fontSize: 15 },
});

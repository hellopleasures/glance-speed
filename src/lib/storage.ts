import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Trip, Unit } from './trip';

export type ThemeName = 'mint' | 'amber' | 'ice' | 'rose';

export type Settings = {
  unit: Unit;
  /** Alert limit in the chosen unit; 0 means off. */
  alertLimit: number;
  theme: ThemeName;
};

export const DEFAULT_SETTINGS: Settings = { unit: 'mph', alertLimit: 0, theme: 'mint' };

const KEYS = { settings: 'settings.v1', trips: 'trips.v1', pro: 'pro.v1' } as const;
export const MAX_TRIPS = 500;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export const loadSettings = () => readJson<Settings>(KEYS.settings, DEFAULT_SETTINGS);
export const saveSettings = (s: Settings) => AsyncStorage.setItem(KEYS.settings, JSON.stringify(s));

export async function loadTrips(): Promise<Trip[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.trips);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function saveTrip(trip: Trip): Promise<Trip[]> {
  const list = [trip, ...(await loadTrips())].slice(0, MAX_TRIPS);
  await AsyncStorage.setItem(KEYS.trips, JSON.stringify(list));
  return list;
}

export async function deleteTrip(id: string): Promise<Trip[]> {
  const list = (await loadTrips()).filter((t) => t.id !== id);
  await AsyncStorage.setItem(KEYS.trips, JSON.stringify(list));
  return list;
}

/** Cached Pro flag so the app works offline; the store remains the source of truth via restore. */
export const loadProCache = async () => (await AsyncStorage.getItem(KEYS.pro)) === '1';
export const saveProCache = (on: boolean) => AsyncStorage.setItem(KEYS.pro, on ? '1' : '0');

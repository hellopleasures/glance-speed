import type { ThemeName } from './storage';

export const THEMES: Record<ThemeName, { accent: string; label: string }> = {
  mint: { accent: '#3DF5A8', label: 'Mint' },
  amber: { accent: '#FFB23D', label: 'Amber' },
  ice: { accent: '#5CC8FF', label: 'Ice' },
  rose: { accent: '#FF5C8A', label: 'Rose' },
};

export const COLORS = {
  bg: '#05070A',
  card: '#10151C',
  text: '#F2F5F8',
  muted: '#7D8896',
  danger: '#FF4D4D',
  border: '#1E2630',
};

export const PRO_SKU = 'pro_unlock';
export const PRIVACY_URL = 'https://hellopleasures.github.io/glance-speed-site/privacy/';

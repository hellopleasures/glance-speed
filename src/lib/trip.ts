export type Unit = 'mph' | 'kmh';

export const MPS_TO: Record<Unit, number> = { mph: 2.2369362920544, kmh: 3.6 };
export const METERS_PER: Record<Unit, number> = { mph: 1609.344, kmh: 1000 };

export function speedIn(unit: Unit, metersPerSecond: number): number {
  return metersPerSecond * MPS_TO[unit];
}

export function distanceIn(unit: Unit, meters: number): number {
  return meters / METERS_PER[unit];
}

export function toMetersPerSecond(unit: Unit, value: number): number {
  return value / MPS_TO[unit];
}

/** Great-circle distance between two points, in meters. */
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371008.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export type Fix = {
  latitude: number;
  longitude: number;
  /** m/s from the GPS chip, or null / negative when it has none. */
  speed: number | null;
  /** Horizontal accuracy in meters, or null when unknown. */
  accuracy: number | null;
  /** Milliseconds since epoch. */
  timestamp: number;
};

export type TripState = {
  startedAt: number;
  endedAt: number | null;
  distanceMeters: number;
  maxSpeed: number; // m/s
  movingMs: number;
  last: Fix | null;
};

export type Trip = {
  id: string;
  startedAt: number;
  endedAt: number;
  distanceMeters: number;
  maxSpeed: number;
  movingMs: number;
};

/** Fixes worse than this are ignored for distance. */
export const MAX_ACCURACY_M = 35;
/** Below this speed we treat the phone as parked, so GPS drift adds no distance. */
export const MOVING_THRESHOLD_MPS = 0.7;
/** A jump implying more than this speed is a GPS glitch (~360 mph). */
export const MAX_PLAUSIBLE_MPS = 160;

export function newTrip(now: number): TripState {
  return { startedAt: now, endedAt: null, distanceMeters: 0, maxSpeed: 0, movingMs: 0, last: null };
}

/** Best speed estimate for a fix, in m/s, using the previous fix when the chip gives none. */
export function fixSpeed(fix: Fix, prev: Fix | null): number {
  if (fix.speed != null && fix.speed >= 0) return fix.speed;
  if (!prev) return 0;
  const dt = (fix.timestamp - prev.timestamp) / 1000;
  if (dt <= 0) return 0;
  return haversine(prev.latitude, prev.longitude, fix.latitude, fix.longitude) / dt;
}

export function addFix(trip: TripState, fix: Fix): TripState {
  const usable = fix.accuracy == null || fix.accuracy <= MAX_ACCURACY_M;
  if (!usable) return trip;
  const prev = trip.last;
  const speed = fixSpeed(fix, prev);
  if (speed > MAX_PLAUSIBLE_MPS) return trip;
  let { distanceMeters, movingMs, maxSpeed } = trip;
  if (prev && fix.timestamp > prev.timestamp) {
    const dt = fix.timestamp - prev.timestamp;
    const d = haversine(prev.latitude, prev.longitude, fix.latitude, fix.longitude);
    const implied = d / (dt / 1000);
    if (speed >= MOVING_THRESHOLD_MPS && implied <= MAX_PLAUSIBLE_MPS) {
      distanceMeters += d;
      movingMs += dt;
    }
  }
  maxSpeed = Math.max(maxSpeed, speed);
  return { ...trip, distanceMeters, movingMs, maxSpeed, last: fix };
}

export function averageMovingSpeed(trip: Pick<TripState, 'distanceMeters' | 'movingMs'>): number {
  return trip.movingMs > 0 ? trip.distanceMeters / (trip.movingMs / 1000) : 0;
}

export function finishTrip(trip: TripState, now: number): Trip {
  return {
    id: `${trip.startedAt}`,
    startedAt: trip.startedAt,
    endedAt: now,
    distanceMeters: trip.distanceMeters,
    maxSpeed: trip.maxSpeed,
    movingMs: trip.movingMs,
  };
}

export function formatDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/**
 * Speed alert with hysteresis: fires once when speed rises above the limit,
 * and re-arms only after speed drops a margin below it.
 */
export function nextAlertState(
  armed: boolean,
  speedMps: number,
  limitMps: number,
  marginMps = 1.5,
): { armed: boolean; fire: boolean } {
  if (armed && speedMps > limitMps) return { armed: false, fire: true };
  if (!armed && speedMps < limitMps - marginMps) return { armed: true, fire: false };
  return { armed, fire: false };
}

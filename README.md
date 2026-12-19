# Glance Speed

A GPS speedometer with a windshield HUD mode, trip stats, and a one-time Pro unlock (no subscription, no ads, no account). Built with Expo (SDK 58) and React Native.

- `App.tsx`: tabs (Speed, Trips, Settings)
- `src/lib/trip.ts`: speed, distance and alert maths (unit-tested)
- `src/hooks/useSpeed.ts`: GPS watcher · `src/hooks/usePro.ts`: App Store purchase of `pro_unlock`
- `docs/LAUNCH.md`: step-by-step publishing · `docs/STORE_LISTING.md`: listing copy · `docs/privacy.html`: privacy policy

```bash
npm install
npm test          # trip maths
npm run typecheck
```
The app uses native modules (location, in-app purchase), so it runs in a development or TestFlight build, not Expo Go. See `docs/LAUNCH.md`.

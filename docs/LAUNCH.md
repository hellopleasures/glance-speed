# Launch checklist: Glance Speed (cheapest path, ~$99)

You don't need a Mac. Everything builds in Expo's cloud on the free plan.

## 1. Accounts (you do these yourself, ~1–2 days for Apple approval)
1. **Apple Developer Program**, $99/year: https://developer.apple.com/programs/enroll/ (enroll as an individual with your Apple ID; turn on two-factor auth first).
2. **Free Expo account:** https://expo.dev/signup
3. In App Store Connect → Business, accept the **Paid Apps agreement** and add your bank and tax details (required to sell anything).
4. Enroll in the **App Store Small Business Program** (Apple's commission drops from 30% to 15%): https://developer.apple.com/app-store/small-business-program/

## 2. Make it yours
- Change `ios.bundleIdentifier` in `app.json` if you want (it must be unique, e.g. `com.yourname.glancespeed`).
- Replace `CONTACT_EMAIL` in `docs/privacy.html` with a support email.

## 3. Free privacy policy hosting (GitHub Pages)
The privacy policy lives in the public repo `hellopleasures/glance-speed-site` at `privacy/index.html`. Turn on Pages there (Settings → Pages → Deploy from branch → `main` / root). Its URL is `https://hellopleasures.github.io/glance-speed-site/privacy/`, which `PRIVACY_URL` in `src/lib/theme.ts` already points to. Use that URL as the Privacy Policy URL in App Store Connect.

## 4. Create the app and the $4.99 unlock in App Store Connect
1. My Apps → **+** → New App → iOS, name "Glance Speed: HUD Speedometer", bundle ID from step 2.
2. Monetization → In-App Purchases → **+** → **Non-Consumable**, Product ID `pro_unlock`, price $4.99, display name "Glance Pro". Fill its review screenshot (any Settings screenshot) and description.

## 5. Build and test on your iPhone
```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production   # uses 1 of 15 free builds
npx eas-cli@latest submit --platform ios --latest               # uploads to TestFlight
```
EAS asks to sign in to Apple and creates the certificates for you. Install **TestFlight** on your iPhone, test a real drive, test HUD mode at night, and buy Pro with a sandbox account.

## 6. Submit for review
Fill in the listing from `docs/STORE_LISTING.md`, upload screenshots, attach the build and the `pro_unlock` IAP to the version, and press **Submit for Review**. Review usually takes 1–3 days.

## 7. Free marketing after launch
- The keywords in the listing do most of the work (people search "speedometer", "mph", "hud").
- Ask for a rating after the 3rd completed trip (a good v1.1 addition).
- Post in r/iosapps, r/AppHookup on launch day, and reply to "speedometer app with no subscription?" threads.

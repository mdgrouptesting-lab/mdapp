# MD Group — React Native app (Expo)

Native Android / iOS version of the MD Group web app: same screens, colours and texts.

- **Backend:** `https://mdapp.creativelink.co.in/api/*` (the website in the parent folder)
- **Firebase:** project `md-android-app-f7480` — the same accounts and data as the website

## Run on a phone

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app (Android) or the Camera app (iPhone).

To use another backend: `EXPO_PUBLIC_API_URL=https://your-site npx expo start`

## Build an APK

Needs a free account at https://expo.dev — the build runs on Expo's servers, no Android Studio required.

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview              # small APK, phones from about 2017 on
eas build --platform android --profile preview-old-phones   # small APK for old 32-bit phones
eas build --platform android --profile production           # AAB for the Play Store
```

## Good to know

- APK size: each APK holds one processor type, unused code is removed and the contents are compressed (`eas.json`, `app.json`).
  Import icons from `@/lib/icons`, never from `lucide-react-native`, or the whole icon library is packed in.
- `package.json` keeps `react-native-worklets`, `reanimated` and `gesture-handler` out of the native build: expo-router installs them, the app
  does not use them, and the installed worklets version breaks the Android build. To use one, install it with `npx expo install` and remove it from `exclude`.
- `src/lib/{availability,config,services,team,trades,types,utils,workTypes}.ts` and `src/lib/content/*` are copies of
  the website's files. If you change prices, trades or time slots there, copy the file here too.
- Services, phone number and WhatsApp are read live from `/api/content` (Admin → Website Content).
- Payments follow `paymentMode` in `src/lib/config.ts`, like the website: `"demo"` charges nothing. When the website
  switches to `"razorpay"`, change it here too and release a new version.

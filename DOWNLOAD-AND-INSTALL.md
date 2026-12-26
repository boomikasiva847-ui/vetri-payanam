# Vetri Payanam – Website install + Android APK

This project supports two distribution routes:

1. **Install from website (PWA):** build and deploy the `dist/` folder to an HTTPS website. Drivers open the website in Chrome on Android and choose **Install app** (or Chrome menu → Install app / Add to Home screen). iPhone users use Safari → Share → Add to Home Screen. PWA installation requires HTTPS in production; `localhost` is allowed for development.
2. **Android APK:** this project includes Capacitor configuration. The Android project and APK are generated with Android Studio/Android SDK. The ZIP contains the source and configuration, not a pre-signed production APK.

## Run locally

```bash
npm install
npm run dev
```

## Build the installable website (PWA)

```bash
npm install
npm run build:web
npm run preview
```

Deploy the contents of `dist/` to an HTTPS host (for example, your own domain or a static hosting provider). Do not distribute a `dist/` folder as if it were an APK.

## Generate Android project and debug APK

Requirements:
- Node.js LTS (Node 20 or later recommended for Capacitor 7)
- Android Studio with Android SDK and a compatible JDK installed
- Internet access for first-time package/Gradle downloads

From the project root:

```bash
npm install
npx cap add android
npm run android:sync
npm run android:open
```

In Android Studio:
1. Wait for Gradle sync to finish.
2. Connect an Android phone with USB debugging enabled, or start an emulator.
3. Press **Run** to install the app on the connected device.
4. To create a debug APK, use **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

The debug APK is normally written to:

`android/app/build/outputs/apk/debug/app-debug.apk`

You can also build from Windows terminal after the Android project has been created:

```bash
npm run android:debug
```

For a public release, create a signed release build in Android Studio (**Build → Generate Signed Bundle / APK**). Keep the signing keystore and passwords private and backed up. Do not share a debug APK as the final Play Store release.

## App identity

- App name: Vetri Payanam
- Android application ID: `com.vetripayanam.app`
- Web manifest: `public/manifest.json`
- Capacitor configuration: `capacitor.config.ts`

## Important notes

- A PWA is installed from a live HTTPS website; this ZIP alone cannot be installed by tapping it on a phone.
- The APK must be built with Android Studio/Android SDK. This source package does not contain an already signed APK.
- Login and registration in the current project are local-device features, not a secure cloud account system. Do not use this build to store highly sensitive information until server authentication, encryption, backups, and privacy controls are implemented.
- PWA and APK are separate installation channels. Publishing updates to the website updates the PWA; APK users need an updated APK unless an appropriate app-update delivery process is added.

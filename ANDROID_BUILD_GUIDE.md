# Study Sphere — Android APK & AAB Build Guide

**Application Name:** Study Sphere  
**Application ID:** `com.studysphere.app`  
**Version:** `1.0.0` (code `1`)  
**Min SDK:** 23 (Android 6.0+) · **Target / Compile SDK:** 35 (Android 15)

## Why APK/AAB must be built outside this web container
This browser-based build workspace has Node.js/npm/Capacitor, **not** JDK 21, Android SDK, or Gradle. No `.apk` or `.aab` binaries have been generated here. Your complete Capacitor Android project (`android/`) and GitHub Actions workflow are ready to compile real binaries.

## Option A — Build automatically on GitHub Actions (Recommended)
1. Push this repository to GitHub.
2. Open **Actions → Build Android APK & AAB → Run workflow** to immediately generate and download `app-debug.apk`.
3. For signed **Release APK** and **Google Play `.aab`**, generate your own upload keystore locally:
   ```bash
   keytool -genkeypair -v -keystore studysphere-release.jks -alias studysphere -keyalg RSA -keysize 2048 -validity 10000
   ```
4. Encode it and add these **GitHub Repository Secrets** (Settings → Secrets and variables → Actions):
   - `STUDY_SPHERE_KEYSTORE_BASE64`: base64 contents of `studysphere-release.jks`
   - `STUDY_SPHERE_KEYSTORE_PASSWORD`: your store password
   - `STUDY_SPHERE_KEY_ALIAS`: `studysphere`
   - `STUDY_SPHERE_KEY_PASSWORD`: your key password
5. Re-run **Build Android APK & AAB** and download `StudySphere-release-signed` (contains both release `.apk` and `.aab`).

## Option B — Build locally with Android Studio / CLI
1. Install **JDK 21** and **Android Studio** (with Android SDK 35).
2. Clone the repo and sync:
   ```bash
   npm install
   npm run cap:sync
   ```
3. Debug APK (testing):
   ```bash
   npm run android:apk:debug
   ```
   Output: `android/app/build/outputs/apk/debug/app-debug.apk`
4. Copy `android/key.properties.example` to `android/key.properties` (gitignored) and enter your real keystore path, alias, and passwords.
5. Signed Release APK & Play Store `.aab`:
   ```bash
   npm run android:apk:release
   npm run android:aab
   ```
   Outputs:
   - `android/app/build/outputs/apk/release/app-release.apk`
   - `android/app/build/outputs/bundle/release/app-release.aab`

## Security & Firebase Notes
- `capacitor.config.json` points over HTTPS (`cleartext: false`) to your live Study Sphere server so all `/api/*` Gemini AI routes, handwritten exam evaluation, rewards ledger, image/PDF uploads, and Firebase Auth continue working seamlessly without bundling server secrets.
- Make sure `ais-pre-nwjxjzmfxv7h6qn7vf6dnq-1017062605102.asia-southeast1.run.app` remains listed under **Firebase Console → Authentication → Settings → Authorized domains**.
- Never commit `android/key.properties` or any `.jks`/`.keystore` files (already excluded in `.gitignore`).

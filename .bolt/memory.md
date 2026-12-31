# Project memory

## Product intent & audience

- App is called "StudySphere"; user has still not described what it does or who it's for.
- Goal: package the Vite + React web app as an Android APK (testing) and AAB (Play Store distribution).
- App loads from a remote server URL (`https://study-sphere-2.ai.studio`) rather than bundled assets, so Android config manages allowed/app-loaded addresses.

## Brand personality & voice

- Nothing inferred yet.

## Visual design & UX direction

- Nothing inferred yet.

## Decisions, constraints & rationale

- Android packaging via Capacitor (`android/` folder) with build scripts and a GitHub Actions workflow ("Build Android APK & AAB") for cloud builds, since the Bolt workspace has no Java/Android toolchain. Alternative: open `android/` in Android Studio locally.
- Workflow: manual or push-triggered (paths: `android/`, `src/`, Capacitor config, package file, workflow); Node.js, Java 21, Android SDK; builds web app, syncs into Android project; produces debug APK artifact always (`StudySphere-debug-apk`), plus signed release APK + AAB (`StudySphere-release-signed`) only when the four signing secrets exist. Keystore must be stored as GitHub secrets — reference only, never store key material.
- Resolved: app/allowed server URL updated to `https://study-sphere-2.ai.studio` (replacing old `ais-pre-...run.app` address) in app config and synced into the Android project; verified in-place.
- Firebase sign-in consideration: `study-sphere-2.ai.studio` must be an authorized domain in the user's Firebase console for Google sign-in to work inside the app — user action pending.
- Earlier fixed dependency install failure (build tool/bundler version mismatch); web build now succeeds.
- Pre-existing TypeScript type warnings exist but don't block web or Android builds.
- `ANDROID_BUILD_GUIDE.md` documents the build paths.

## Open questions & assumptions

- What is the app actually meant to do?
- Has the user added `study-sphere-2.ai.studio` as an authorized domain in Firebase for Google sign-in?
- Will the user connect the project to GitHub to run the cloud build workflow?
- For the Play Store AAB: has the user created a signing key and set up the four GitHub secrets?
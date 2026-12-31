# Project memory

## Product intent & audience

- App is called "StudySphere" (per workflow artifact names); user has still not described what it does or who it's for.
- Goal: package the Vite + React web app as an Android APK (testing) and AAB (Play Store distribution).

## Brand personality & voice

- Nothing inferred yet.

## Visual design & UX direction

- Nothing inferred yet.

## Decisions, constraints & rationale

- Android packaging via Capacitor (`android/` folder) with build scripts and a GitHub Actions workflow ("Build Android APK & AAB") for cloud builds, since the Bolt workspace has no Java/Android toolchain. Alternative: open `android/` in Android Studio locally.
- Workflow verified as correct/complete: manual or push-triggered (paths: `android/`, `src/`, Capacitor config, package file, workflow); sets up Node.js, Java 21, Android SDK; builds web app and syncs into Android project; produces debug APK artifact always (`StudySphere-debug-apk`), plus signed release APK + AAB (`StudySphere-release-signed`) only when the four signing secrets exist. Keystore must be stored as GitHub secrets — reference only, never store key material.
- Earlier fixed dependency install failure (build tool/bundler version mismatch); web build now succeeds.
- Pre-existing TypeScript type warnings exist but don't block web or Android builds.
- `ANDROID_BUILD_GUIDE.md` documents the build paths.
- User references app URL `https://study-sphere-2.ai.studio`, but no live deployment is registered in the project records, and the Android/Capacitor config currently points to a different (older) server address (`ais-pre-...run.app`). Offered a one-line config update to switch to the user's URL; awaiting confirmation.

## Open questions & assumptions

- What is the app actually meant to do?
- Is `study-sphere-2.ai.studio` the correct/authoritative app URL to use in the Android config, replacing the current `ais-pre-...run.app` address?
- Will the user connect the project to GitHub to run the cloud build workflow?
- For the Play Store AAB: has the user created a signing key and set up the four GitHub secrets?
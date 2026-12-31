# Project memory

## Product intent & audience

- User wants to package the Vite + React web app as an Android APK and AAB (Play Store distribution target).
- App itself still lacks a user-provided description of what it does.

## Brand personality & voice

- Nothing inferred yet.

## Visual design & UX direction

- Nothing inferred yet.

## Decisions, constraints & rationale

- Project is set up as a Capacitor Android app (`android/` folder) with build scripts and a GitHub Actions workflow ("Build Android APK & AAB") for cloud builds.
- Fixed failing dependency install (build tool/bundler version mismatch); web build now succeeds and feeds the Android project.
- Latest web files synced into the Android project; ready to compile.
- Bolt workspace has no Java/Android toolchain, so APK/AAB compilation must happen externally via: (1) GitHub Actions cloud build (recommended; AAB signing needs a keystore stored as GitHub secrets — reference only, never store the key material), or (2) Android Studio locally opening the `android/` folder.
- Pre-existing TypeScript type warnings in app code exist but don't block the web or Android build.
- Project contains an `ANDROID_BUILD_GUIDE.md` documenting the build paths.

## Open questions & assumptions

- What is the app actually meant to do? (Still no user description.)
- Will the user connect the project to GitHub to run the cloud build workflow?
- For a Play Store AAB: has the user created a signing key, and do they understand the secrets setup?
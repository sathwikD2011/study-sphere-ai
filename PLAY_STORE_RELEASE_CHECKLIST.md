# Study Sphere — Android APK, AAB & Google Play Store Release Checklist

> **Honest Status**: Study Sphere is configured with **Capacitor 7** (`com.studysphere.app`) and GitHub Actions (`.github/workflows/android-build.yml`) to build Debug APK, Release APK, and Signed Android App Bundle (`.aab`). It has **not** yet been compiled with a private signing key in this container (no JDK 21 / Android SDK here) and has **not** been submitted to Google Play Console.

---

## 1. Store Listing Metadata

- **App Name**: `Study Sphere`
- **Package ID**: `com.studysphere.app`
- **Creator**: `D V Sathwik`
- **Category**: Education
- **Short Description (≤ 80 chars)**:
  `AI tutor, syllabus planner, exams, comics & study studios for Classes 6–12.`
- **Full Description Summary**:
  Study Sphere is a free student-first learning ecosystem uniting class-wise syllabi (AP SSC, CBSE, ICSE, State Boards), streaming AI tutoring in multiple languages, AI-powered exams & handwritten answer evaluation, 20+ learning/creative studios, teacher & parent portals, safe school communities, and offline notes.

---

## 2. Signing & Binary Build Steps (Keep Keys Private)

1. Generate an upload keystore **on your own computer** (never commit `.jks` or passwords to GitHub):
   ```bash
   keytool -genkey -v -keystore studysphere-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias studysphere
   ```
2. Copy `/android/key.properties.example` to `/android/key.properties` locally (already gitignored) **or** configure these GitHub Actions Secrets:
   - `STUDY_SPHERE_KEYSTORE_BASE64`
   - `STUDY_SPHERE_KEYSTORE_PASSWORD`
   - `STUDY_SPHERE_KEY_ALIAS`
   - `STUDY_SPHERE_KEY_PASSWORD`
3. Trigger `.github/workflows/android-build.yml` on GitHub to download:
   - **Debug APK** (`app-debug.apk`)
   - **Signed Release APK** (`app-release.apk`)
   - **Signed Play Store AAB** (`app-release.aab`)
4. **Before Play Store submission**, add `android/app/google-services.json` from Firebase Console if you want native FCM push notifications, and decide whether to keep `capacitor.config.json` `server.url` (instant live updates, requires internet on launch) or remove `server.url` (ships bundled `dist/` assets inside the APK for offline cold launch).

---

## 3. Google Play Data Safety & Privacy Checklist

- **Data Collected**: Name, email (via Google Sign-In), class/board/school/section, notes, exam attempts, chat messages/attachments, and optional camera/microphone inputs when using photo grading or voice tutor.
- **Purpose**: App functionality, personalized learning, classroom collaboration, and problem-report support.
- **Security**: Data encrypted in transit (HTTPS/TLS); Firebase Authentication & Firestore/Storage security rules restrict access to authorized owners; AI API keys stay strictly on the server.
- **Account Deletion**: Available directly inside **Settings → Delete Account** (`deleteMyAccountData`).
- **Required External Asset**: Host a public **Privacy Policy URL** describing student data safety and parental consent before submitting to Play Console.

---

## 4. Content Rating & Target Audience

- Complete the IARC questionnaire in Play Console (Educational App, user-generated classroom chat with reporting/moderation tools).
- Confirm compliance with applicable student privacy & parental consent requirements for users under 13/18.

---

## 5. Complete QA Testing Matrix (Pre-Launch)

- [ ] Google Sign-In / Sign-Out / Account Deletion
- [ ] Student, Teacher, Parent, School Admin role permissions
- [ ] Sri Gowthami Smart School Sri Ram Nagar Class 10 (`C1` / `C2` only)
- [ ] 5-Pillar tap-only navigation on Desktop, Mobile Web & Android (Home, Learn, Prepare, Studios, Community, My Progress)
- [ ] Mobile “3 lines” menu smooth scrolling across all controls & links
- [ ] Help Box & Report Mistake → Owner Inbox + email alert (`RESEND_API_KEY` configured in Secrets)
- [ ] AI Tutor, Research Studio, Career Explorer, Coding, Slides, Design, Docs, Mind Map & Universal AI Studios
- [ ] Exam generator, timed mock exams, handwritten answer evaluation, PYQs
- [ ] Community chat, reporting, leaderboard visibility, offline notes sync
- [ ] Hardware back-button handling & keyboard resize on real Android phones (small & large screens)

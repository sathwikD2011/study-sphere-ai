# Study Sphere Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: No user may create or mutate a document under `/users/{userId}`, `/publicProfiles/{userId}`, or any `/users/{userId}/*` subcollection unless `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **No Self-Assigned Privileged Roles**: On `/users/{userId}` creation, `role` may only be `'student'`, `'teacher'`, or `'parent'` — never `'school_admin'` or `'platform_admin'`. Users cannot escalate their own `role` during updates.
3. **PII Isolation**: Private user data (`/users/{userId}`, `/users/{userId}/tutorSessions/*`, `/users/{userId}/exams/*`) is never readable by classmates or the public. Public leaderboards read strictly from `/publicProfiles/{userId}`, which contains zero email, phone, or private exam data.
4. **Master Gate for School Subcollections**: All `/schools/{schoolId}/members`, `/announcements`, `/communityPosts`, and `/submissions` require the parent `/schools/{schoolId}` document to exist and enforce verified school membership (`status == 'approved'`).
5. **Anti-Duplicate XP Claims**: `/users/{userId}/achievements/{achievementId}` cannot be updated once created, preventing duplicate reward claims for the same exam or milestone.
6. **Temporal Integrity & Path Hardening**: All `createdAt` and `updatedAt` timestamps must equal `request.time`. All document IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
7. **Section Chat, Media & Avatar Safety**: `/sectionRooms/{roomId}/messages/{messageId}` requires verified parent `/sectionRooms/{roomId}`, enforces `authorId == request.auth.uid`, caps message length to 1,000 characters, validates `sessionDate`, blocks unsafe URL schemes (`javascript:`, `data:` links) in `linkPreview`, restricts `attachment.inlineDataUrl` strictly to safe base64 images/audio/PDF/text/office MIME types, and caps optional avatar thumbnails (`<= 65000` bytes).
8. **Direct 1-to-1 Chat Isolation**: `/directChats/{chatId}` and `/directChats/{chatId}/messages/{messageId}` require the signed-in user to be one of the two bounded `participantA`/`participantB` members, prohibit self-directed messages, enforce `senderId == request.auth.uid`, and validate optional media/link payloads.
9. **Saved Items, Blocked Peers & Watched History Isolation**: `/users/{userId}/savedChatItems/*`, `/users/{userId}/blockedPeers/*`, and `/users/{userId}/watchedVideos/*` are strictly private to `userId` (`isOwner(userId)`), prohibiting cross-user reads or self-blocking.
10. **Chat Safety Reports**: `/chatReports/{reportId}` allows verified signed-in users to create reports only with `reporterUid == request.auth.uid` and `status == 'open'`, readable only by the reporter or admin.
11. **One Review Per Student Per Video**: `/videoReviews/{reviewId}` enforces `reviewId == videoKey + '__' + request.auth.uid`, `rating` in `1..5`, and owner-only create/update/delete, preventing duplicate vote/review stuffing.
12. **Real-Time Notifications & Privacy Integrity**: `/users/{userId}/notifications/{notificationId}` is strictly readable and mutable (only `isRead` & `readAtMs`) by `userId`. Chat notifications require `senderUid == request.auth.uid` and `userId != request.auth.uid`, guaranteeing senders are never notified of their own chat messages. `/users/{userId}/notificationSettings/*` and `/users/{userId}/chatReadStates/*` are strictly owner-only.
13. **Teacher & Parent Progress Isolation**: `/studentProgressSummaries/{studentUid}` stores zero PII (`email`, private chats, notes). Teachers may list/read summaries ONLY when verified with a matching non-empty `schoolId` (`role in ['teacher', 'school_admin']`). Parents may read a student's summary ONLY when `parentConsent == true` AND a verified `/studentProgressSummaries/{studentUid}/parentLinks/{parentUid}` document exists created from an active `/parentLinkCodes/{code}`. `/parentLinkCodes` cannot be enumerated by strangers.
14. **Study Sphere Owner & Mistake Reports Isolation**: Only the verified owner account (`request.auth.token.email == 'paparao.dvks@gmail.com'`) or `/admins` entry passes `isAdmin()`. Non-owners may never claim `'platform_admin'` role on signup/update, write `/appMeta/ownerDirectory`, list other users' `/helpReports`, or mutate `status`/`ownerNotes`/`resolvedByUid` on `/helpReports/{reportId}`. Cross-user `'mistake_report'` notifications can only be addressed to the registered Owner UID.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Signup**: `POST /users/attacker` with `{ role: "platform_admin" }` -> **DENIED**.
2. **Ghost Field Injection**: `POST /publicProfiles/attacker` with `{ ..., isVerifiedAdmin: true }` -> **DENIED**.
3. **Cross-User PII Read**: `GET /users/victimUid` as `attackerUid` -> **DENIED**.
4. **Private Tutor Chat Snooping**: `GET /users/victimUid/tutorSessions/session1` as parent/teacher/classmate -> **DENIED**.
5. **Fake Timestamp Forgery**: `POST /users/u1/notes/n1` with `createdAt: "2020-01-01T00:00:00Z"` -> **DENIED**.
6. **ID Poisoning**: `POST /users/u1/notes/../../evil` or 500-char doc ID -> **DENIED**.
7. **Orphaned School Membership**: `POST /schools/nonexistent_school/members/u1` -> **DENIED**.
8. **Auto-Approve Bypass Without Code**: `POST /schools/s1/members/u1` with `status: "approved"` and wrong `providedCode` -> **DENIED**.
9. **Student Publishing Teacher Announcement**: `POST /schools/s1/announcements/a1` by a student -> **DENIED**.
10. **Duplicate XP Claim Mutation**: `PATCH /users/u1/achievements/exam_1` to re-trigger XP -> **DENIED**.
11. **Unverified Email Write**: `POST /users/u1/notes/n1` with `email_verified: false` -> **DENIED**.
12. **Blanket List Query Scraping**: `LIST /users` by non-admin -> **DENIED**.
13. **Section Chat Author Spoofing**: `POST /sectionRooms/sec1/messages/m1` with `authorId != request.auth.uid` -> **DENIED**.
14. **Avatar & Link Script Injection**: `PATCH /users/u1` with `avatarDataUrl: "javascript:alert(1)"` or chat message with `linkPreview.url: "javascript:alert(1)"` -> **DENIED**.
15. **Third-Party Direct Chat Eavesdropping**: `GET /directChats/u1__u2/messages/m1` as `u3` -> **DENIED**.
16. **Oversized Participants Array Injection**: `POST /directChats/u1__u2` with 3 participants -> **DENIED**.
17. **Invalid Target Percentage & Oversized Syllabus Scope Note**: `PATCH /users/u1` with `targetPercentage: 250` or 600-char `customSyllabusTopicsNote` -> **DENIED**.
18. **Duplicate / Spoofed Video Review**: `POST /videoReviews/vid_1__otherUid` as `u1` or with `rating: 99` -> **DENIED**.
19. **Cross-User Saved Items Read**: `GET /users/victimUid/savedChatItems/item1` as `attackerUid` -> **DENIED**.
20. **Self-Sent Chat Notification or Spoofed Sender**: `POST /users/u1/notifications/n1` as `u1` with `category: "direct_chat"` or as `u2` with `senderUid: "u3"` -> **DENIED**.
21. **Cross-School Teacher Student Summary Access**: `LIST /studentProgressSummaries` where `schoolId == "school_B"` as teacher of `"school_A"` -> **DENIED**.
22. **Unlinked Parent Child Progress Read**: `GET /studentProgressSummaries/studentUid` as unlinked parent or when `parentConsent == false` -> **DENIED**.
23. **Forged Parent Link Without Valid Code**: `POST /studentProgressSummaries/studentUid/parentLinks/attackerParent` with fake `linkCode` -> **DENIED**.
24. **Parent Invite Code Enumeration Scraping**: `LIST /parentLinkCodes` by non-owner -> **DENIED**.
25. **Non-Owner Help Report Triage Tampering**: `PATCH /helpReports/rep_1` as non-admin setting `{ status: "resolved", ownerNotes: "fixed" }` -> **DENIED**.
26. **Non-Owner Directory Hijack**: `PUT /appMeta/ownerDirectory` as attacker attempting to redirect mistake alerts to `attackerUid` -> **DENIED**.
27. **Help Report Cross-User Snooping**: `GET /helpReports/victimReport` as another student -> **DENIED**.



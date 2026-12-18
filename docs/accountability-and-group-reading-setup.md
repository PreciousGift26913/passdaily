# PASS Daily account and accountability foundation

PASS Daily uses **Firebase Spark** for authentication and Cloud Firestore. The current Firebase project has its Firestore database in the Toronto region (`northamerica-northeast2`). The app is connected to Firebase only after its public web configuration is added to the Vercel Preview environment.

## Firebase web configuration

In Firebase Console → Project settings → General → Your apps → PASS Daily Web, copy the Firebase web app configuration values into Vercel **Preview** environment variables for the `platform-foundation` branch:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

These are Firebase web-app configuration identifiers, not administrative credentials. Never add a Firebase Admin SDK service-account private key to browser environment variables or commit private credentials to GitHub.

## Authentication

- Email/password sign-up and sign-in use Firebase Authentication.
- New accounts receive an email verification link. Sign-in is allowed after verification.
- Reading Scripture remains available without an account. Accounts are for syncing personal progress and joining group programmes.
- The Firebase Auth authorised domains should include the PASS Daily production domain and the `platform-foundation` Vercel preview domain.
- Password reset and account deletion flows remain to be implemented before a public account launch.

## Firestore security

The current Firestore rules intentionally deny all reads and writes. Keep this protection until the collection structure and rules have been reviewed and deployed together. Do not switch to test mode or publish permissive rules.

Planned collections:
- `users/{uid}`: display name, preferences, time zone and consent settings.
- `users/{uid}/enrollments/{enrollmentId}`: personal plan, start date and progress state.
- `users/{uid}/completions/{completionId}`: completed reading days and timestamps.
- `users/{uid}/reflections/{reflectionId}`: private God-shots and reflections by default.
- `groups/{groupId}`: programme dates, facilitator and public group information.
- `groups/{groupId}/members/{uid}`: membership and participation state.
- `groups/{groupId}/checkins/{checkinId}`: group check-ins and meeting reports, without private reflection content.

The above is a proposed data model, not a deployed schema. Access rules must enforce ownership, group membership and facilitator permissions. Reflections must never be exposed to group facilitators unless a reader explicitly shares a particular reflection.

## Delivery sequence

1. Complete Firebase Authentication configuration and preview-environment setup.
2. Implement and test account creation, email verification and sign-in.
3. Design Firestore collections and security rules before enabling any user-data writes.
4. Move the Old Testament Journey from browser-only storage to account-backed enrolments and progress, while retaining local/offline reading.
5. Add personal start dates and training/preparation.
6. Add group creation, registration, fixed programme dates, meetings and check-ins.
7. Add in-platform reminders, then optional email and web push.
8. Maintain a warm, accessible visual system with the PASS Daily logo, meaningful photography and the consistent Lion mascot.

## Privacy and experience principles

- Reading remains accessible without signing in.
- Personal progress and reflections are private by default.
- Group check-ins support encouragement, not public ranking.
- Email and push reminders are opt-in.
- Avoid sending prayer requests, reflections or other sensitive personal content to analytics.
- Design the app to work gracefully if account or database services are temporarily unavailable.


## Reading hub release: activation and test checklist

The hub is implemented at /the-word#journeys with a separate account-backed reading screen and My Growth enrollment list. Existing guest reading, browser progress and private reflections remain untouched; guest history is not automatically imported into an account, to prevent mixed-user data. Cloud records store self-reported sequential completion counts, not reflection text. Reflections in the account reading screen are browser-local, scoped by user, enrollment and day. Email preferences are recorded and can be changed, but no mail is sent.

### Activate Firestore

Review the existing production rules first. If they are still deny-all and no other collection rules have been added, use the repository's `firestore.rules` in Firebase Console > Firestore Database > Rules; publish only after review and test. If other rules exist, merge the specific new matches, preserving protections. Never switch to test mode. The rules permit public reads only for published group schedule documents, and verified users to read/create/update their own enrollment records with constrained fields. No browser user can write group schedules or access someone else's enrollments. These rules are not automatically published by Vercel.

Before public launch, use the emulator / Rules Playground to test public schedule access, owner-only enrollment access, another UID denial, unverified denial, rejection of invalid count and fields, no client group writes, and registration outside the approved time window. Test actual browser sign-in, enrollment and next-day completion on two devices. The app reports an unavailable database instead of silently recording false cloud progress. Group start-date and reading-day limits are enforced by the UI, not authoritative server validation; completion is self-reported. No administrative roles are granted yet.

### Publish a real group schedule

Only the project administrator may create the first published group document using Firebase Console (server admin UI); do not place personal or leader details in this public document. Group document IDs must use letters, digits, underscores or hyphens, max 120 characters.

Collection: `groups`. Document ID: a unique edition code, e.g. `ot-first-edition` (example, not a published programme).
Fields:
- `planId`: string, `old-testament` (only fully implemented plan currently).
- `title`: string, actual programme title.
- `published`: boolean, true when ready for public viewing.
- `startDate`: string, real YYYY-MM-DD date.
- `timeZone`: string, IANA zone for the programme, e.g. America/Toronto.
- `registrationOpen`: boolean, true when registration is allowed.
- `registrationOpensAt`: timestamp, actual registration opening instant.
- `registrationClosesAt`: timestamp, actual closing instant. Set before programme completion. For no late enrollment, close before the first reading day; for late enrollment, choose an appropriate deadline during the programme.
- `orientationDate`: optional string, YYYY-MM-DD.
- `meetingNotes`: optional string, public meeting schedule summary (no private joining details).
- `description`: optional string, short overview.

Dates in this release are derived from the plan: six reading days and one catch-up day each week, beginning on the programme start date. The last day is reading day 188. Additional irregular breaks or per-day date overrides require an extension. Keep a published edition's start date/time zone stable after people enroll; the enrollment stores a snapshot of those values. No real dates have been assumed or created. New Testament, Psalms and Proverbs appear as in preparation until the actual reading schedules are implemented.

### Leadership and reporting foundation (next stage)

Enrollment path: `users/{uid}/enrollments/{id}`, where id is `individual-old-testament` or `group-{groupId}`. Each document has planId, mode, groupId, startDate, timeZone, completedDays, emailReminders, createdAt, updatedAt. Group registration is unique per reader and edition. Existing team codes remain supported conceptually; actual team placement and leadership access are not implemented yet.

Proposed private hierarchy (admin-only until scoped rules and server validation exist): 
- `programLeadership/{uid}`: director role; only appointed by trusted admin.
- `groups/{groupId}/platoons/{platoonId}`: leader UID.
- `groups/{groupId}/batches/{batchId}`: platoonId, leader UID.
- `groups/{groupId}/teams/{teamId}`: batchId, name, code, leader UID.
- `groups/{groupId}/assignments/{uid}`: teamId, batchId, platoonId, assignment state, confirmed timestamps.
- `groups/{groupId}/followups/{followupId}`: scoped reader UID, assigned leader, status, next check-in date, minimal private notes.

Hierarchy: Director > platoon leader (3–4 batches) > batch leader (3–5 teams) > team leader > members (Wisdom, Calvary, Favour, Goshen, Marvelous, etc.). Allow an initial small programme with team-only leadership; do not force intermediate levels. Use server-only authorization and minimize data shared with leaders. Reports calculate schedule due vs completed days, exclude catch-up days, and aggregate upward. Private reflections are excluded. Email opt-in is not phone consent; collect separate consent and contact details before personal calls. Automated email and escalations need a scheduler, delivery provider, deduplication, unsubscribe/preferences, and budget review.


### Confirmed first group: December 21, 2026

Create the following Firestore document as administrator; this is a deployment checklist, not an automatically created document. Collection `groups`, ID `ot-2026-12-21`.
- planId (string): old-testament
- title (string): Old Testament Chronological Group Journey
- published (boolean): true
- registrationOpen (boolean): true
- startDate (string): 2026-12-21
- orientationDate (string): 2026-12-20
- timeZone (string): America/Toronto
- registrationOpensAt (timestamp): 2026-12-18 00:00 EST = 2026-12-18T05:00:00Z
- registrationClosesAt (timestamp): 2026-12-21 00:00 EST = 2026-12-21T05:00:00Z
- description (string): Read the Old Testament chronologically, six reading days per week, with a weekly pause and catch-up day and team-based accountability.

Expected final reading day: July 27, 2027, under the current 188-day schedule with one catch-up day after every six reading days. No orientation time or private joining link is assumed. Registration closes before the first reading day.

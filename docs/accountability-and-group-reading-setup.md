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

# PASS Daily director dashboard — first release

This release is restricted to verified email accounts with a Firestore role document created by the project owner. It does not expose individual plans or private reflections. Group participants see their current team and can share their name with the leadership team and optionally share their verified email for group follow-up. No automated mail or calls are sent.

## Activation
1. Publish the complete repository `firestore.rules` in Firebase Console. Keep the existing reader rules; the new file already includes them.
2. In Firebase Authentication > Users, locate your own verified account and copy its UID. Do not share credentials or the UID in public.
3. In Firestore Data, create collection `programLeadership`, document ID equal to that UID (not the email), with one string field `role` = `director`. Roles cannot be created by browser clients. To revoke access, remove this document.
4. Visit `/admin` while signed into that account. The link also appears in My Growth.
5. The group enrollment report uses a collection-group single-field index on `enrollments.mode` (Ascending; Collection group query scope). If Firestore reports a missing index, the dashboard shows the Firebase Console creation link where available. Otherwise create a single-field exemption/index configuration in Firestore > Indexes > Single field for collection ID enrollments, field path mode, with ascending collection group indexing enabled. Wait until the index is enabled and reload.
6. Choose the published group. Add the starter teams or create your own. Assign readers only when appropriate. Names are displayed after readers save their group accountability profile. An unnamed registration still appears and can be assigned. Team leader appointments are recorded, but access is not granted yet.

## Verification
- Signed-out and ordinary verified readers cannot load director reports or write team assignments.
- The director’s member directory shows individual plan membership (plan titles only), while individual enrollment progress, personal reflections and notes remain private. Full group enrollment reports remain director-only or scoped to authorized group leaders.
- Reader can read their own assignment and update their own group profile if enrolled; cannot write team assignment, role or follow-up.
- Verify in the Firebase Rules Playground / emulator before opening to many users. Collection-group queries also require a real index and should be tested in preview.
- Reports use group plan dates and self-reported reading completions, not private content. Before the group starts, registered readers are not behind.
- CSV contains the visible filtered reader report, without contact emails. Store exports securely and share only with authorized leadership.
- No automatic reminders, phone contact, delegated leader access, batch or platoon management have been activated. These follow in later releases; do not give ordinary leaders the director role.

## Manual enrollment
- Open Registered Accounts & Enrollments, locate an existing verified member, and choose Enroll Member.
- For an individual plan, choose a start date and the member’s time zone. For a group programme, the published group’s existing schedule applies. Confirm that the member agreed to join and (for group participation) to share group reading progress with authorized leaders. Use the invitation workflow when agreement is not yet given or verification is pending.
- The director-only server endpoint creates a new enrollment and a private audit record atomically. It rejects duplicates and preserves existing progress; it does not enable optional email encouragement or send an email. It does not change Firestore rules or grant reading-progress visibility for individual plans.
- Test with a designated verified test account before using the manual workflow for a member. Confirm the enrollment appears in My Growth, duplicate enrollment is rejected, and an ordinary reader receives an access-denied response from the director endpoint.

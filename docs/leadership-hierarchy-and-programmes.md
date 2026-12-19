# PASS Daily — leadership hierarchy and programme management

This release adds director-only programme drafts, publication, registration-window enable/disable controls, and leadership oversight. Publish the repository's full `firestore.rules` in Firebase Console before testing. The existing programme and reader records remain unchanged. Do not grant a team, batch or platoon leader the director role.

## Director
- Create programme: choose an existing plan, title, start date, optional orientation, IANA time zone and registration opening/closing local time. Save a draft, review, publish and separately enable registration. The actual date window applies. Plans and start dates are immutable after saving; if correction is needed create a new draft (do not publish the erroneous one).
- Group descriptions/meeting notes are public once published. Do not include private joining information.
- Create teams directly, or create platoons/batches and link teams to batches, batches to platoons. Small groups need no intermediate levels.
- Appoint leaders from registered group participants; select Not Appointed to revoke. A leader may hold multiple positions, and the scope is their combined current responsibilities. Director alone manages the hierarchy and assignments.

## Scoped leader
- Log in to a verified account enrolled in the relevant group; open My Growth > My Leadership.
- Teams see assigned team members. Batch leaders see the teams currently linked to their batch. Platoon leaders see teams within batches linked to their platoon. No team assignment/unrelated group/individual enrollment writes or access are granted.
- Report fetches use server reads and constrained, unit-specific queries. Changes to assignments and appointments are checked by Firestore Rules on every request. Refresh the report to clear previously displayed data. Private reflections remain browser-local; only voluntarily shared contact email is shown. Follow-up status and date can be recorded for assigned group readers; no mail is sent automatically.

## Required tests before public launch
Use a verified second registered account, not a director, and test these with live reads plus Firebase Rules Playground or emulator:
1. Ordinary reader with no role cannot get other reader enrollment, profile, assignments, follow-ups; cannot list all group members or set any appointment.
2. Appoint team leader; assign at least one reader to that team and another to a different team. Verify scoped report and writing own scope follow-ups; deny other team's profile/enrollment and any role changes. Try direct Firestore reads as well as UI.
3. Appoint batch leader and link two teams; verify both, but not another batch. Appoint platoon leader, link batches, verify its descendants only.
4. Revoke appointment or move a team; refresh as former leader, verify loss of access including direct get/write.
5. Create a draft, confirm ordinary reader cannot see it; publish and check schedule/registration dates. No automatic programme is created.
6. Existing Dec 21 group enrollment, progress and director CSV remain working.

Director report still uses the earlier collection-group `enrollments.mode` ascending index. Team/batch/platoon queries use single-collection equality indexes. If a query is denied or an index is missing, do not loosen rules; report exact errors. The website build does not test Firestore rules or tenant data. Automated reminders, phone consent, and identity-provider integrations are still separate work.

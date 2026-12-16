# PASS Daily account and accountability foundation

This branch prepares PASS Daily for two connected reading experiences:

1. **Personal Journey** — a reader chooses a plan and personal start date. Their progress, reflections, time zone and reminder preferences belong to their own account.
2. **Group Journey** — a facilitator creates a fixed-date programme. Members follow the same calendar while each person's completion history remains individual.

## Database setup

The initial schema is in `supabase/migrations/202612160001_passdaily_foundation.sql`.

1. Create a Supabase project for PASS Daily.
2. Open **SQL Editor** in the Supabase dashboard.
3. Open the migration file in this repository, copy its full contents, paste into SQL Editor and run it.
4. In **Project Settings → API**, locate the Project URL and the publishable/anon client key.
5. Add these as environment variables in Vercel for the `platform-foundation` Preview environment:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
6. In Supabase **Authentication → URL Configuration**, add the PASS Daily preview URL as a Site URL for testing and add the exact callback URL `https://YOUR-PREVIEW-DOMAIN/auth/callback` to the Redirect URLs list. Add the production callback later, only when the account flow is ready for production.\n7. Do not put the service-role key in browser code or share it in chat. We do not need it for the initial client authentication.

Do not change Production environment variables or the `main` branch during this setup.

## Data and privacy principles

- Reading progress is stored per enrolment, not globally on the plan.
- Individual and group enrolments use the same reading content but separate start dates.
- Reflections are private by default. A reader must explicitly choose group visibility.
- Facilitators can review group participation and reports, not private reflections.
- Group progress is for encouragement and programme support, not public ranking.
- Reminder channels are opt-in. The initial database defaults to in-platform reminders enabled, email and push disabled.
- Time zones are stored per enrolment so reminders can follow the reader's local time.
- Sequential completion is enforced in the database as well as in the interface.

## Planned delivery sequence

1. Connect Supabase authentication and account pages.
2. Move the current Old Testament Journey from browser-only storage to account-backed enrolments and progress.
3. Add personal start dates and training/preparation.
4. Add group creation, registration, fixed programme dates, meetings and check-ins.
5. Add in-platform reminders, then opt-in email and web push.
6. Refresh the visual system across the site, with a larger consistent PASS Daily logo, warm photography and the recurring Lion mascot.

The current migration is the foundation, not a finished authentication or notification system. The application will not connect to a database until the Supabase project keys have been added to the Preview environment.

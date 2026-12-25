# PASS Daily mobile and study release

- Daily Verse uses a 31-entry curated KJV rotation keyed to the Toronto calendar date, original reflections and prayer prompts, and local image-card rendering. No reading records or private account data are placed on cards. Sharing uses the device share sheet where supported and PNG download/copy otherwise.
- The installable web app uses a manifest, two branded PNG icons and a minimal service worker. Private pages, Bible content, and API data are never cached for offline use; offline navigation shows a static fallback rather than stale member data. Installation must be tested on actual Android, iOS and desktop browsers.
- The original-language lexicon loads summaries on demand from AO Lab's STEPBible directory and fetches definitions only when requested. Source attribution and CC BY 4.0 are shown. Search covers original-language lemma and Strong's numbers; selected English topics and English definitions are included, not a complete reverse English-language concordance.
- KJV device read-aloud requests only the selected passage when opened. Explicit Play, Pause, Resume, Stop, verse and speed controls; voice quality and availability are browser/device dependent. No recorded audio files, automatic playback, or progress marking. Other copyrighted versions are not narrated by this feature.
- Levels 8–10 add 18 sessions in six modules to the existing sequential course and Doctrine Library; existing prefixes and progress are unchanged. The new levels are first editions, with further depth possible in later revisions.

## Mobile push: prepared, disabled until configured
1. Firebase Console → Project settings → Cloud Messaging → Web Push certificates → generate a key pair or use the existing pair. Copy only the public VAPID key.
2. Set `NEXT_PUBLIC_FIREBASE_VAPID_KEY` in Vercel Production. Confirm the member service account has permission to send Firebase Cloud Messaging (Firebase Cloud Messaging API Admin or equivalent narrowly scoped permission); verify Cloud Messaging API and messaging registration API are enabled. No service-account key should be pasted into chat.
3. Set `PUSH_ENABLED=true` in Production only after owner approval and controlled device testing; redeploy. Users must individually opt in on each device and grant browser permission. Turning off or signing out from My Growth removes the device registration. No email opt-in is altered.
4. The existing daily cron invokes the gated push job separately. It checks group enrollments, only 2-/7-day overdue milestones and scheduled catch-up days, with 48-hour cooldown per device, global limit 30 attempts/day, rotating 30-device scan, generic lock-screen text, and no notifications without opt-in. This early pilot cap must be revisited before larger rollout. Existing email logic is unchanged.
5. Test with an authorized account on a supported browser, including iOS installed app if supported, foreground/background notification receipt, account switching, opt-out, duplicate suppression, revoked token, and no delivery before opt-in. No real members should be messaged before owner approval.

Source docs:
https://firebase.google.com/docs/cloud-messaging/web/get-started
https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
https://bible.helloao.org/docs/reference/datasets/

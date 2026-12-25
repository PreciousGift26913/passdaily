# PASS Daily Community — staged release

**Status: disabled.** Existing WhatsApp discussions and reading plans are unchanged. No messages, membership migration, email, push notifications, or background jobs are activated. The site returns 404 for the page and API while disabled.

## Activation (only after owner approval)
Set both `COMMUNITY_ENABLED=true` (server) and `NEXT_PUBLIC_COMMUNITY_ENABLED=true` (navigation) in Vercel Production, then redeploy. The server also requires VERCEL_ENV=production. To disable, remove both and redeploy. Never expose the service account to the browser. Community reads/writes go through authenticated API routes and the nested Firestore paths are covered by the existing default-deny client rules.

## Before activating
Use specifically authorized test accounts, not current members, with a team and group assignment. Verify room access for two readers in different teams, a team leader, batch leader, platoon leader, and director. Test revoked assignment, direct requests to other rooms, leader-only announcements and meetings, report/soft removal, reply pagination, mobile layout, and unread room activity. Confirm that no private notes, God-shots, reading progress or contact information are shared unless explicitly posted, and that no email or push messages are generated. Confirm Firestore indexes, service-account access, and quotas. Start with a small opt-in pilot; keep WhatsApp as the existing primary channel until the owner approves migration.

## Initial scope
Private team discussion, prayer requests, deliberately shared God-shots, leader announcements and meeting posts, replies, reports and removal, and a room-level unread indicator. Explicit refresh; no background polling. No direct messages, attachments, live chat, group-wide broadcast, notification inbox or push alerts yet. Directory capped at 120 rooms; posts/replies paginate in 30-item batches. Assess capacity and pagination before large-scale rollout.

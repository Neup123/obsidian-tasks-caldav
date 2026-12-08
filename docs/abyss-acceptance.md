# Abyss Tasks acceptance (upstream #176)

Contract: https://github.com/flowing-abyss/obsidian-abyss-tasks/blob/2.4.0/API.md and api.d.ts. This uses the documented getApi(1) client, not the pre-2.4 internal queries API. All handles are ephemeral; status mutations resolve the authored ID or source location again, use the revision and deadline, and do not replay uncertain mutations. Reads subscribe during pagination and fail rather than treating an incomplete scan as deletion. Ordinary Tasks remains preferred in auto mode. The shared Markdown vault writer remains responsible for task content and IDs.

## Acceptance

- Back up synthetic vault/calendar. Install Abyss 2.4.0 and enable the fork. Select Abyss explicitly, then repeat with Tasks disabled and Auto.
- Read title, dates, priority, tags, recurrence, dependencies and stable authored IDs across pages. Change a task during pagination; no partial sync may proceed.
- Complete a recurring task; confirm next authored ID and no double completion. Test custom done, cancelled and reopened symbols, ambiguous IDs and provider failure. Validate create/update in real Obsidian with both plugins installed separately.
- Verify time/duration round trips, including scheduled date plus duration and due date plus duration (RFC 5545 disallows DUE with DURATION). The latter uses an extension property. No date means time cannot be represented as a native DATE-TIME.
- Run build, lint, Jest unit/full coverage, Radicale/Vikunja/Nextcloud/Baikal and WDIO. No live Abyss plugin or remote test server is currently available. Do not merge before these checks.

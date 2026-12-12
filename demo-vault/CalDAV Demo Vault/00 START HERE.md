# CalDAV demo vault — start here

This disposable vault bundles the verified fork candidate (c64b182, production code 4a32e7b) and genuine Abyss Tasks 2.4.0. Use Obsidian 1.11.5 or newer. No credentials, previous sync state, or existing calendar are included.

1. Extract the ZIP and open **CalDAV Demo Vault** as a separate vault. Allow the two bundled community plugins. Use Source mode to inspect the actual task syntax.
2. Open Abyss Tasks from its command palette or ribbon. Inspect the notes and two native project notes. The tasks are real Markdown, not mockups.
3. In Tasks CalDAV Sync settings the source is Abyss, Markdown cleaning and links are enabled, completed tasks are included, delete behavior is Ask, and project metadata is enabled for this synthetic vault. Add a **new empty VTODO test calendar** and map the Obsidian tag `demo` to the server category `demo`. Enter your own test-calendar credentials in the UI. Never connect to a production calendar.
4. On mobile enable Sync from this device, with only one writer. Use Preview sync (dry run) before Sync with CalDAV now. Connect Tasks.org or another CalDAV client to the same test calendar. Repeat sync and check for duplicates.
5. Follow [[10 Acceptance checklist]]. Use a fresh extracted vault and separate empty calendar for destructive cases, direction changes, and comparison with ordinary Tasks. Record PASS / FAIL / NOT TESTED separately.

## Test pages
- [[01 Text and notes]] — formatting and notes.
- [[02 Status priority and tags]] — priorities, statuses, filters.
- [[03 Dates time and duration]] — independent dates, planning time and estimate.
- [[04 Recurrence]] — recurring and completion-relative tasks.
- [[05 Hierarchy]] / [[06 Cross-note relationships]] — indentation and ID-based links.
- [[07 Roundtrip and conflicts]] / [[08 Edge cases]] — inbound and outbound operations.
- [[11 Link syntax matrix]] — 24 raw Markdown/link variations.
- [[12 ID-only parent]] / [[13 ID-only children]] — cross-file relationships and multiple prerequisites.
- [[14 Abyss completion policies]] — keep/delete, cancellation and recurrence.
- [[15 Native rich metadata]] — comments, timestamps, tracked sessions, LINK and ATTACH.
- [[16 Project tests]] — native projects and schema fields.
- [[Inbox]] — server-created tasks.
- [[Reference Note]] — local link target.

Client display of extension fields is not guaranteed; raw VTODO data is the reference. Native dependency blocking is enforced. Remote running timers, local/binary attachment transfers, unknown project creation and ambiguous data are not applied. Project fields are shared only by explicit opt-in.

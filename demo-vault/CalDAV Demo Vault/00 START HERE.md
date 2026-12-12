# CalDAV demo vault — start here

This is a disposable synthetic vault. Both Tasks CalDAV Sync (fork candidate 69aaadc) and Abyss Tasks 2.4.0 are bundled in the final ZIP. Use Obsidian 1.11.5 or later. No credentials, real tasks, calendar mappings or previous sync state are included.

1. Extract the ZIP, open **CalDAV Demo Vault** as a separate vault, allow community plugins, and enable Abyss Tasks and Tasks CalDAV Sync if necessary.
2. Open **Abyss Tasks: Open view**. Confirm the sample tasks appear; the notes below are ordinary Markdown, not mockups.
3. In Tasks CalDAV Sync settings the initial source is Abyss, notes format is Markdown, links are enabled in Markdown format, completed tasks are included, and delete policy is Ask. Add a **new empty test calendar** supporting VTODO. Set Obsidian tag and server category to `#demo` and `demo` respectively (use the exact tag convention shown by the settings). Never use a production calendar. Enter credentials in the UI.
4. On mobile enable **Sync from this device**; only one device may sync this vault/calendar. Run **Preview sync (dry run)** and review its changes, then **Sync with CalDAV now**. Connect Tasks.org to the same test calendar. Note the task counts; repeat sync and verify there are no duplicates.
5. Follow [[10 Acceptance checklist]]. Use a new empty calendar and a fresh extracted vault for each destructive or source-switching pass. Save screenshots/results separately. Do not report a test as passed without observing it.

## Test pages
- [[01 Text and notes]] — Markdown, wikilinks, Unicode, code, links and comments.
- [[02 Status priority and tags]] — all six priority levels, completion and cancellation, filters.
- [[03 Dates time and duration]] — dates, time-only, estimates, RFC 5545 combinations.
- [[04 Recurrence]] — recurring task completion and distinct IDs.
- [[05 Hierarchy]] and [[06 Cross-note relationships]] — indentation, explicit parent, cross-file reparenting.
- [[07 Roundtrip and conflicts]] — inbound edits, creation, deletion, conflicts, identity.
- [[08 Edge cases]] — long titles, duplicate summaries, encoded links, missing IDs.
- [[Inbox]] — incoming server-created tasks.
- [[10 Acceptance checklist]] — expected results and manual exercises.
- [[Reference Note]] — target of internal links.

Do not expect every Abyss UI feature (e.g. time tracking, project-specific fields or arbitrary custom statuses) to map to CalDAV. See the checklist for known protocol limitations.

## Extended coverage
- [[11 Link syntax matrix]] — 24 explicit title/link variants; use Source mode to see the raw syntax.
- [[12 ID-only parent]] and [[13 ID-only children]] — parent/child in separate notes linked only by the authored task IDs.
- [[14 Abyss limits and extra cases]] — known mapping gaps, including creation/start/cancellation dates and delete-on-completion. Do not expect unsupported fields to sync.

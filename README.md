# Test candidate — Tasks CalDAV Sync

Source: `69aaadc69802e11a9654bd6435287bedf6817432` (draft PR #9).

Built on 2026-12-12 using Node 22, npm ci, production build, lint and offline unit tests. Coolify deployment `km1qt2b7fdc3kwqq1h3ruaif` finished successfully. Archive bytes were verified by matching the Git blob hash generated in the build container. This is a manual test artifact, not a stable release or an upstream update. This artifact-only branch must not be merged.

Download the archive, extract it and verify its contents against the included SHA256SUMS. Disable the existing plugin, back up the vault and plugin data, then copy main.js, manifest.json and styles.css into the existing `.obsidian/plugins/` directory for the Tasks CalDAV Sync plugin (manifest ID `tasks-caldav-sync`). Use a separate test vault and calendar first. Do not overwrite data.json. Enable the plugin and select the task source and notes/link options. Check Markdown rendering and Obsidian deep-link handling in Tasks.org, including a repeat sync. Only one device should write to CalDAV at a time. Restore the backed-up plugin files if needed. Actual Android app interoperability remains unverified; desktop and backend test results are recorded in PR #9.

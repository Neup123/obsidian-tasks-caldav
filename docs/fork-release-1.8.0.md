# Fork release 1.8.0

Independent fork release based on verified candidate `80b12bf1d518386ed4ae8a28a6f0d55317281128`, merged with identical tree at `97b2422f3299ab7b5cdf674c7fb831f8883336d0`. The fork release does not incorporate the 14 commits by which upstream master had advanced at comparison time.

Features: native Tasks and Abyss provider selection; subtask/dependency relations; clean title and note projections, optional links and referenced context; standard reminders, progress and effort estimates; native recurrence and completion policies; marker-free comment placement and merge-first conflict handling; opt-in known-project routing and writable fields; expanded diagnostics and rate-limit handling.

Verification: [CI 49251897877](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49251897877) (831 core tests, server matrix, build/lint); [WebdriverIO 49251897919](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49251897919) (11 spec files); [native acceptance](https://github.com/Neup123/obsidian-tasks-caldav/pull/23#issuecomment-7693796411) (both real Obsidian providers against isolated Radicale, successful mandatory Docker build steps). No live user data used.

Upgrade: preserve data.json, vault-root .caldav-sync directory, task IDs and existing calendar mapping. Replace only the three release assets. Back up and preview sync. Old experimental scalar X-properties are retired; local-only fields remain local. See [live demo notes](live-demo-followup.md) for limitations, especially ambiguous comment edits, native completion dates, timer history, planning fields, third-party client UI/notifications and project identity/schema restrictions. Multi-parent/multi-homing is deferred to #22.

The original MIT license and attribution are retained. The stable fork release branch is integration; master is kept as the existing upstream baseline. No upstream repository changes are made by this release.

# Release cleanup and upstream proposal

Release 1.8.0 is stable and has all three CI-built installation assets. The release tag points to `a9b85ed53488ce4ae39fa300935ba761f6b488b5`. [Release workflow](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49260993779), [CI](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49260993727) and [WebdriverIO](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49260993670) succeeded. The cumulative implementation was merged in PR #23; the separate drafts were superseded, and all issues except deferred multi-homing #22 were closed with disposition notes. Timer-history synchronization (#16) was closed as not planned, not as implemented.

[Branch cleanup workflow](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49261798902) succeeded: 61 obsolete branches removed, 55 distinct branch-tip archive references under `archive/2026-12-14/` preserve history not reachable from the release. The other six tips are ancestors of the release. The permanent branches `master` (original baseline/default) and `integration` (fork release branch) are retained. The `upstream/proposal` branch points to the exact previously tested implementation `80b12bf1d518386ed4ae8a28a6f0d55317281128`, without fork-only release or cleanup changes. The two disposable Coolify test applications were deleted; unrelated applications and networks were not modified.

## Upstream

[Compare the proposed implementation](https://github.com/josecoelho/obsidian-tasks-caldav/compare/master...Neup123:upstream/proposal?expand=1).

Attempts to create a draft PR and to comment on upstream #176 both returned HTTP 403 (resource not accessible by integration). No submission was created. Upstream is 14 commits ahead of the common baseline; the proposal is an RFC, not a merge-ready port.

### Draft PR title

Proposal: Abyss Tasks support and richer interoperable CalDAV synchronization

### Draft PR body

Thanks for maintaining Tasks CalDAV Sync. I have developed and tested a cumulative fork for my own use, and would like to offer the implementation for consideration rather than assume that all of it belongs upstream.

Refs #176, #61, #111; the subtask work builds on the approach in #100.

The proposal includes:
- Both original Tasks and Abyss Tasks (documented public API v1), with explicit/automatic source selection.
- Parent and dependency relations, standard VTODO status/progress, estimates, alarms, recurrence and native completion handling.
- Markdown title/description projection, configurable native/HTTPS links and opt-in embedded context.
- Native comments with optional DESCRIPTION copies for limited clients, no generated comment labels, three-way merge and explicit conflict choices.
- Opt-in known-project membership and schema-approved metadata, full-field diagnostics, redacted reports and rate-limit handling.

The fork is independently released as [1.8.0](https://github.com/Neup123/obsidian-tasks-caldav/releases/tag/1.8.0). The proposed source branch is the exact tested implementation, without fork-specific release packaging or cleanup changes. [CI](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49251897877) passed 831 core tests and the Radicale/Nextcloud/Vikunja/Baikal matrix; [native acceptance](https://github.com/Neup123/obsidian-tasks-caldav/pull/23#issuecomment-7693796411) passed both providers in isolated Obsidian/Radicale. [WebdriverIO smoke](https://github.com/Neup123/obsidian-tasks-caldav/actions/runs/49251897919) passed all 11 spec files.

This is a draft/RFC, not a merge-ready request. Upstream master has advanced by 14 commits since the fork point, including overlapping status, priority, tag and completion changes; compatibility with that newer baseline is not yet verified. I would be happy to discuss which parts are useful and split or adapt them for review if you are interested. Multi-parent/multi-homing is excluded; unsupported client UI, private local-only planning/time fields and ambiguous edits have documented limitations. No dependency on Abyss is required for existing Tasks users.

The original MIT license and attribution are retained. Thanks for considering it.

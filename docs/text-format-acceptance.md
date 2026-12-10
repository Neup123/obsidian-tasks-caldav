# Text projection acceptance (fork #1)

Outbound normalization uses a pure projection so sync comparisons and VTODO writes use the same text. Original vault title/body are captured per scan, never persisted as additional metadata, and reused for unchanged inbound text or ID writeback. Actual inbound title/body edits replace the corresponding vault field. Existing inbound parsing is unchanged; on a subsequent outbound sync Markdown in a server-originated task may be normalized. Changing the notes option affects the next sync comparison and can trigger an update or a normal conflict with concurrent server edits.

Modes: markdown (default) removes wiki syntax, highlights, comments and block IDs while preserving standard Markdown; plain removes common links, emphasis, code delimiters and list/heading markers; none leaves notes unchanged. Titles always use plain projection. Literal code stays literal. The lightweight parser handles common inline forms, not arbitrary CommonMark nesting, HTML or reference-definition resolution.

Acceptance: install in a synthetic vault, create a task with links/emphasis and notes, check SUMMARY and DESCRIPTION for all modes, verify ID stamping and a date-only server edit preserve local markup, verify a server title edit still pulls, then run a second sync with no changes. Execute npm run build, npm run lint, npm test and WDIO. Local pure-function evidence is recorded separately; real server and Obsidian runtime checks are required.

## Link fragments and tag boundaries

The shared inline-tag scanner requires a whitespace or start-of-text boundary. A URL fragment, a wikilink heading fragment, or a local heading reference must not become a CATEGORIES entry or be deleted from authored text before title projection. This deliberately does not recognize punctuation-prefixed hashtags as standalone tags. The two mappers use the same scanner. This is not a full Markdown-aware tag parser; whitespace-prefixed hashtags inside arbitrary Markdown constructs remain outside this check.

Local verification on the source of commit 2267c45: original inlineTags.ts blob 6d430d2ce3953554d10d74009961b5cda047266c reproduced fragment loss. With the new inlineTags.ts blob 6b5c5b7d0384b1755938f60c0bf5d23e6657f839 and test blob 50cb502463009335f07ba04f9461cdf5abb98914, the two regression cases passed under Node 22.16.0's test runner with a minimal Jest assertion shim and TypeScript 5.8.3 transpileModule. The eight description-link helper cases also passed (exact blobs 27407ad34d571f88532d69804d26e261a6f3cb93 and 1387e7b6f00ea90028ea5e7cbcc4c3742bc33771). Strict standalone tsc for both helpers exited zero. No full Jest, project build, lint, server or vault acceptance is implied.

## Identity-only writeback

New local IDs are inserted atomically using the Obsidian Vault.process API (available since 1.1.0; this plugin requires 1.8.7). The task line's existing text, priority, custom status, non-synced fields, indentation, block IDs and whitespace are not reconstructed. Notes and nested tasks are untouched. A source change or conflicting ID aborts before the CalDAV push, rather than producing a new server record whose local ID was never written. This is separate from the normal content-edit path.

Local verification 2026-12-10: original taskIdGenerator.ts Git blob ff2ce9727c47d046024400bf3d7f596c18f2f106; new blob 11d29a184d60c570bcf2f201b1db709d4f209c21. Strict standalone TypeScript 5.8.3 compile exit 0; Node 22.16.0 native test runner 7 passed, 0 failed on that helper (equivalent assertions to the added Jest cases). Actual Vault.process and SyncEngine integration tests were added, not run. No full-project build or Jest result claimed.

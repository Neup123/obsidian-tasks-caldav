# Subtask acceptance

Base: fork master at 990308fb. Adapted from upstream PR #100 (8fecc989) rather
than replacing the current ical.js mapper or the stable local/server identity
model. Work remains in the fork and draft PR #2 targets integration.

## Upgrade

Back up a synthetic test vault and calendar first. Build with npm ci and npm run
build, then install the resulting plugin files in the test vault. An existing
indented checkbox previously included as a parent note is now a distinct task
and gains its own sync ID; review a dry run before syncing a real calendar.

## Acceptance

- Sync a parent with an indented child and a plain bullet note; confirm distinct
  VTODOs and the child's RELATED-TO, without the child in DESCRIPTION.
- Move the child to a different parent, then outdent; verify the parent relation
  changes and is removed. Repeat using a cross-note Tasks dependency.
- Create a hierarchy server-side; check the child is nested or linked in the vault,
  change its parent server-side, and verify a second sync is stable.
- Check notes, sibling tasks, local dependencies and non-parent RELATED-TO survive.
- Run npm run test:unit, npm test, npm run build, npm run lint, and npm run test:wdio.
  The Jest end-to-end suite includes Radicale, Vikunja, Nextcloud and Baikal.

## Evidence

Tests have been authored; results are pending. No real vault, Tasks.org client or
production calendar is certified. Upstream #99 vault-side deletion remains
out of scope. Multiple explicit parents are represented by the first eligible
dependency; the others remain in the vault.

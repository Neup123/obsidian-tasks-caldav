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

## Acceptance execution record (2026-12-08)

- At c7ddf630: build exit 0; unit exit 0 (23 suites, 560 tests passed).
  Unit command disables enforced coverage thresholds; measured lines/branches:
  sync 96.71/87.08, tasks 90.93/83.15, CalDAV 85.76/78.53.
  Lint exit 1 (3 test-code errors). Radicale core: 23 suites passed, 3
  failed; 560 tests passed, 34 failed at MKCALENDAR HTTP 401 setup.
- 7195f815 corrected lint and adjusted synthetic Radicale rights; Coolify
  deployment mltmfzshkbhcyd2k8glnfxpc failed at npm ci, before tests.
- d322a1c47e9c683160ae5dac6e992d4967d21c8a restored .npmrc to the Docker
  image before npm ci and made server readiness failures count against
  acceptance. Coolify deployment dnu3jelwyvcqwxbitev8d0oa reached terminal
  status failed at 2026-12-08T22:01:25Z: "Deployment failed: Server is not
  functional." No build or test results were produced for this revision.
  Sole Coolify server reports is_reachable=false and is_usable=false;
  non-installing validation was requested. No GitHub push or pull_request
  workflow runs were returned for d322a1c. Local git clone fails DNS and
  the execution environment has no Docker or cached npm dependencies.
- All previous test applications were read back as exited:unhealthy.

**Acceptance remains blocked**, not passed. The previous measured coverage
is not enforced coverage for the corrected revision. Resume by rerunning
all four backend suites, full Jest coverage, build and lint, and WDIO if
available, against the corrected revision in an isolated environment.
Draft PR #2 stays open against integration; do not merge on this evidence.

## Parent change planning — 2026-12-10

The single inbound parent-change planner (src/sync/parentPlan.ts) selects indentation within a note or an explicit dependency if crossing notes or if another eligible dependency could override the new hierarchy. Independent dependencies are kept. Detach with another eligible dependency is ambiguous under the first-eligible-parent convention: reject and let the operator remove or change that dependency rather than silently deleting it. Unresolved incoming reparent targets also fail. The adapter propagates failed hierarchy changes rather than recording a successful baseline. No new persisted state.

Local evidence: strict standalone TypeScript 5.8.3 compile (exit 0) and Node 22.16.0 test runner (8 passed, 0 failed) exercised the exact helper source blob c385af78a5aa21548e90924190e4f06e36a5e7ba with eight equivalent native assertions. Jest integration regression added but not executed. This does not cover the vault writer, CalDAV, live client, full Jest or project build. Fresh local git ls-remote and npm registry calls failed DNS on 2026-12-10.

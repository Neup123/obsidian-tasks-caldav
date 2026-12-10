# Pre-live acceptance gate

Scope: fork issues #1, #4, #5 and #6; cumulative draft PR #9 targeting integration. Do not merge to master. The owner requested completing all non-live checks before testing in a real vault/calendar.

## Required gate

Run from the exact candidate checkout, using the checked-in lockfile:

```sh
npm ci
npm run build
npm run lint
npm run test:unit -- --runInBand
```

All commands must exit zero for the same commit. The repository's unit script disables coverage thresholds; this is unit verification, not the full E2E coverage gate. Run the synthetic CalDAV backend suites where available; defer real vault/provider acceptance and Tasks.org client rendering to the live phase. GitHub CI's lint-and-typecheck job now also builds, runs the server-free unit suite and uploads the candidate plugin files only when all checks pass.

## Current evidence (2026-12-10)

- At commit 3409a041: fresh local git ls-remote failed DNS for github.com, npm view jest failed EAI_AGAIN for registry.npmjs.org. No Jest, ESLint, esbuild, ical.js or rrule installed locally. Local Node 22.16.0, npm 10.9.2, global TypeScript 5.8.3; project lock requires TypeScript 6.0.2.
- Coolify development app deployment alxlidqk3tmholwthegbh0of ended failed, terminal log: Server is not functional. Alternate private workspace scheduled task execution knnr8blyjqfalvwwbu8iqlva ended failed: SSH command failed with exit code: 255. Temporary task deleted and absence read back. No live system modified.
- Repository Actions runs total_count=0; available connector does not expose enabling or dispatching a workflow. No CI terminal results.
- Source-only regression checks in this turn: taskIdGenerator identity stamping 7/7; priority and status planners 16/16; Abyss source 12/12. Verified local source hashes and repository readbacks are recorded in the corresponding acceptance docs. These 35 tests are not the complete Jest suite or a plugin build.

**Gate remains blocked.** Restore a working development runner (Coolify SSH or enabled GitHub Actions) and run the four commands. Do not confuse the isolated fixture results with full acceptance. No issue closure or integration merge until the gate and the later live test pass.

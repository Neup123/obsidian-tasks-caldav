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

## Historical evidence (2026-12-10)

- At commit 3409a041: fresh local git ls-remote failed DNS for github.com, npm view jest failed EAI_AGAIN for registry.npmjs.org. No Jest, ESLint, esbuild, ical.js or rrule installed locally. Local Node 22.16.0, npm 10.9.2, global TypeScript 5.8.3; project lock requires TypeScript 6.0.2.
- Coolify development app deployment alxlidqk3tmholwthegbh0of ended failed, terminal log: Server is not functional. Alternate private workspace scheduled task execution knnr8blyjqfalvwwbu8iqlva ended failed: SSH command failed with exit code: 255. Temporary task deleted and absence read back. No live system modified.
- Repository Actions runs total_count=0; available connector does not expose enabling or dispatching a workflow. No CI terminal results.
- Source-only regression checks in this turn: taskIdGenerator identity stamping 7/7; priority and status planners 16/16; Abyss source 12/12. Verified local source hashes and repository readbacks are recorded in the corresponding acceptance docs. These 35 tests are not the complete Jest suite or a plugin build.

The gate was blocked at this point; superseded by the verified run below.

## Verified acceptance — 2026-12-11

Coolify is reachable and usable. Production commit `f7e84b90baa43ddf1edba1c0d5cabad12ce24389`, deployment `igsx1yibe4a04hvnvpyuzcwg`: npm ci in the image build, build, lint, 642/642 unit tests and 46/46 backend tests (Radicale 34, Vikunja 6, Nextcloud 3, Baikal 3); full suite 688/688 in 38 suites, coverage thresholds unchanged, `ACCEPTANCE_FINISHED_STATUS=0`. Tasks branch coverage 85.48% (minimum 80%). Earlier failures were corrected, including lint, historical settings fixture expectations, Baikal image seed files, and missing provider-path coverage.

Actual Obsidian Desktop 1.15.1 on Linux with isolated Radicale: original WDIO 11 spec files / 12 cases passed (`en2bfhgwfpdoloakxodpui24`). Focused fork acceptance (test-only commit `91311c878ce1dbcd615b99958a3241c13bd373a7`, no production changes): Tasks 3/3 (`0brqwzhz6betjdj2u6acb6ei`), Abyss Tasks 2.4.0 3/3 (`fuetktsxdiwuv2xioafrss9v`). Both tested projection, parent/link handling, remote child creation, cross-note dependency and reparenting, native completion and recurring occurrence identity/idempotency; Abyss additionally verified time/duration. 706 cases total across the full Jest/backend run and final live runs, excluding repeated runs. No production data was used. Actual Tasks.org mobile rendering and device-specific behavior remain unverified; provider race/failure paths are unit-tested rather than deliberately fault-injected in real Obsidian.

Reproduce focused acceptance after building the fixture runner: `xvfb-run -a npx --no-install wdio run wdio.fork-acceptance.conf.mts` and `FORK_TEST_SOURCE=abyss xvfb-run -a npx --no-install wdio run wdio.fork-acceptance.conf.mts`. Original smoke: `xvfb-run -a npm run test:wdio:ci`.

PR #9 remains draft, targeting integration. [Full gate record](https://github.com/Neup123/obsidian-tasks-caldav/pull/9#issuecomment-7615828565).

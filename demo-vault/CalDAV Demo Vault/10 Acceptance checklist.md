# Manual acceptance checklist

Record PASS / FAIL / NOT TESTED for each numbered case in a separate note or report. The sample Markdown tasks are in the linked pages; this checklist deliberately uses ordinary numbered text so it cannot become synced tasks.

| Case | Action | Expected |
| --- | --- | --- |
| A01 | Open Abyss and run preview, then sync to a new test calendar | Sample #demo tasks appear; untagged/different controls excluded; incoming folder configured. |
| A02 | Repeat sync twice, count items and inspect IDs | No duplicate VTODOs, no repeated links, distinct IDs for E01 duplicate summaries, ID added only where needed. |
| A03 | Inspect T01–T07 in Tasks.org | Plain readable titles, no raw markup; notes keep standard Markdown but remove Obsidian-only markup in Markdown mode. |
| A04 | Tap Markdown Open in Obsidian link from Tasks.org | Opens correct vault/file/task context; link is at end after blank line; record actual device/app version. |
| A05 | Change notes format to Plain text, then Unchanged; edit T07 each time to trigger write | Plain strips common Markdown, Unchanged retains authored notes; title always plain. Switch link format Raw then Markdown and edit again. |
| A06 | Disable link and edit a task; re-enable, edit again | No generated description link when disabled; only one after enable. Existing unchanged items may need a write. |
| A07 | Change only due date remotely on X02 | Original Markdown title and note remain intact, generated link not imported as note. |
| A08 | Edit title and notes remotely on X01/X03 | Remote text arrives; no stale duplicate. |
| A09 | Inspect S01–S06; change priority remotely and in Abyss | Priority order preserved, normal has no marker. |
| A10 | Complete X04, reopen X05/X06, cancel X07; repeat sync | Native status changes propagate; reopening clears stale completion; default custom symbol from provider used where supported. |
| A11 | Toggle completed-task setting, then use fresh test calendar | Observe completed filtering; do not assume deletion is required. |
| A12 | Inspect D01–D12; edit time and duration in server/client where supported | Scheduled/due date-time or X-OBSIDIAN-TIME, ESTIMATED-DURATION independently of deadline DURATION; separate start/scheduled fields. Some clients hide extension properties. |
| A13 | Complete R01 remotely and R02 locally | Completed occurrence plus one next active occurrence with different ID; subsequent sync creates no extra occurrences. Repeat with other recurrence samples; record unsupported RRULE variants separately. |
| A14 | Inspect H01–H09 | Nested child/grandchild parent mapping, inherited eligibility; explicit eligible dependency overrides indentation; note bullet not a task. |
| A15 | Inspect H10–H14 | Cross-note relation works; first eligible dependency is PARENT plus separate eligible DEPENDS-ON relations; unresolved/ineligible dependency does not export invalid parent. |
| A16 | Reparent H10 remotely to H05; then reindent H04 locally | Correct parent on other side; cross-note child stays in its file. Remove parent and sync: detaches. |
| A17 | Create a top-level task and a child remotely | Top-level task in Inbox/Incoming; child nested under known parent. Complete child: no cascading parent completion. |
| A18 | Delete X09 remotely and X10 locally | Ask before destructive propagation; test each delete policy only on separate disposable calendars. |
| A19 | Edit X11 differently on both sides before sync | Conflict surfaces; manual choice works. Test Obsidian-wins separately. |
| A20 | Move X12 to another note and change X13 tag | Stable identity; filtering/routing follows settings, no unintended duplicates or destructive surprises. |
| A21 | Test push-only and pull-only using separate fresh calendars | Only allowed direction mutates target; no opposite-direction writes. |
| A22 | Add second empty calendar with distinct tag/category and one sample task | Independent routing; no unrelated cross-calendar writes. |
| A23 | Disable Abyss temporarily, check sync status, re-enable | Missing provider fails safely; no mass deletion; sync recovers when ready. |
| A24 | Select Auto with only Abyss active | Abyss detected; optionally install ordinary Tasks, test explicit Tasks and Auto priority using fresh vault/calendar. |
| A25 | Disconnect test network mid-sync, restore and retry | Clear failure, no duplicates or silent data loss. Do not deliberately corrupt production. |
| A26 | Test mobile vs desktop sync switch, preview and status command | Exactly one active sync writer; repeat with mobile only. |
| A27 | Create custom status in Abyss, map to done/cancelled/open and use one test task | Native catalog mapping; unsupported/ambiguous statuses should not silently become a different terminal state. |
| A28 | Try a cycle or duplicate authored ID on a separate throwaway copy | No invalid exported cycles or identity corruption; stop and report errors rather than reuse that calendar. |

## Important limits
Client display of extension properties is not guaranteed. Use raw VTODO to verify protocol coverage. The isolated build passed 781 tests; actual mobile UI and your own calendar remain manual checks. Remote running timers, binary/local attachments, unknown project creation and forced native dependency overrides are deliberately not applied.

## Extended coverage

| Case | Action | Expected |
| --- | --- | --- |
| A29 | Inspect [[11 Link syntax matrix]] in Source mode, then sync | Compare all 24 cases with the expected SUMMARY table; fragments must not become tags. |
| A30 | Change a server due date for a link-heavy title | Exact local syntax remains after ID assignment and inbound metadata edit. |
| A31 | Sync [[12 ID-only parent]] and [[13 ID-only children]] | Independent notes with ID-only links map to RELATED-TO, then reparent and detach without moving the child note. |
| A32 | Test [[14 Abyss completion policies]] on a separate disposable copy | Verify native keep/delete, recurrence identity and blocked cancellation; no recreated original. |

| A33 | Inspect M01–M06 in [[15 Native rich metadata]] | Native comments, timestamps, sessions, LINK and ATTACH appear on wire; child and authored content survive parent edits. |
| A34 | Edit, add and remove comments and closed sessions remotely | Exact native readback, totals recalculate, no duplication or fake running session. |
| A35 | Import URI LINK/ATTACH, then remove generated lines | Clickable references; no embedded resource; authored links remain. |
| A36 | Follow [[16 Project tests]] steps 1–2 | Native project identity, status and writable fields project onto VTODO. |
| A37 | Move P01 to B remotely and create a new task there | Correct known project note, one stable task each, repeat sync idempotent. |
| A38 | Try unknown/conflicting project metadata, then opt out on fresh calendar | No arbitrary project creation or forced write; private fields not exported when disabled. |
| A39 | Update G11 while dependency open, then complete G10 | Native dependency denial before prerequisite completion; success after it. |
| A40 | Change G09 due date by one recurrence interval without completion | One open task; no false completion or next occurrence. |

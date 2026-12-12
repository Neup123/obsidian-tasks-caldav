# Native completion, status and date policies

Use a fresh vault/calendar for destructive cases.

- [ ] G01 Created date #demo ➕ 2026-12-12
- [ ] G02 Start date distinct from scheduled date #demo 🛫 2026-12-18 ⏳ 2026-12-19 📅 2026-12-20
- [-] G03 Cancellation date #demo ❌ 2026-12-11
- [/] G04 In progress #demo
- [ ] G05 Keep on completion #demo 🏁 keep
- [ ] G06 Delete on completion #demo #destructive 🏁 delete
- [ ] G07 Recurring delete on completion #demo #destructive 🔁 every day 📅 2026-12-20 🏁 delete
- [ ] G08 Recurring keep on completion #demo 🔁 every day 📅 2026-12-20 🏁 keep
- [ ] G09 Completion-relative keep #demo 🔁 every day when done 📅 2026-12-20 🏁 keep
- [ ] G10 Blocking prerequisite #demo 🆔 gblock
- [ ] G11 Blocked cancellation/completion #demo ⛔ gblock

Check CREATED, DTSTART, X-OBSIDIAN-SCHEDULED-DATE, X-OBSIDIAN-CANCELLED-DATE and STATUS. Complete G05/G06 locally and remotely in separate passes. Observe that a deleted original is not recreated. Complete recurring tasks and verify distinct next-occurrence identity; changing a completion-relative due date alone must not complete it. Attempt to cancel G11 remotely while G10 is open: native denial should surface without a forced status write. Complete G10 and retry. Configure custom status symbols in Abyss; verify category and symbol in wire data.

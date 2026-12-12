# Abyss fields not fully mapped

These fixtures explicitly test known gaps; they are NOT promised to round trip. Use a disposable calendar and copy of the vault for completion-delete cases.

- [ ] G01 Created date #demo ➕ 2026-12-12
- [ ] G02 Start date distinct from scheduled date #demo 🛫 2026-12-18 ⏳ 2026-12-19 📅 2026-12-20
- [-] G03 Cancellation date #demo ❌ 2026-12-11
- [/] G04 In progress if this symbol is configured #demo
- [ ] G05 Keep on completion #demo 🏁 keep
- [ ] G06 Delete on completion (destructive test only) #demo #destructive 🏁 delete
- [ ] G07 Recurring delete on completion (destructive test only) #demo #destructive 🔁 every day 📅 2026-12-20 🏁 delete

Current fork: created/start/cancelled dates do not map to remote fields; in-progress is normalized to TODO; custom symbols are local; on-completion policy is not transported and deletion receipts require dedicated acceptance. Test G06/G07 only after taking a fresh copy; complete locally and remotely in separate runs. Watch for incorrect recreation, missing next occurrence, wrong identity, or misleading success. Also create a project in Abyss and record a timed session through its native UI. Project fields and actual tracked time have no current CalDAV mapping. These tests are discovery of limits, not successful acceptance of those unsupported features.

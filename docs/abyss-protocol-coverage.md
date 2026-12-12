# Abyss protocol coverage

Refs #10–#17. Standard iCalendar properties first, documented extensions for semantic gaps, retain ordinary Tasks compatibility. Scope excludes UI/analytics and demo vault. Source API: Abyss 2.4.0 API v1. RFC 5545, RFC 9253, RFC 10051.

## Estimated duration (#11)
RFC 10051 §10.1 ESTIMATED-DURATION is the effort estimate, independent of DTSTART/DUE/DURATION. New or updated Abyss records write the canonical duration string using the existing ical.js mapper. Older X-OBSIDIAN-DURATION and DURATION remain readable before management. Once written, X-OBSIDIAN-ESTIMATE-MANAGED prevents a cleared estimate from being reimported from a deadline DURATION. Existing valid DURATION is preserved when there is a DTSTART and no DUE; old DURATION can be ambiguous, so it is not silently discarded. No bulk rewrite of untouched records; they upgrade on next write. Ordinary Tasks leaves estimates unmanaged. Test coverage: wire, precedence, legacy read, clearing and ordinary Tasks pass-through; real server/provider acceptance pending.

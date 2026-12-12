# Native rich metadata

Actual native Markdown entries; use Abyss's task detail UI to inspect them.

- [ ] M01 Timestamped comments #demo
    - 2026-12-12: First comment
    - 2026-12-12T09:15:00Z: Second comment with **formatting**, שלום and Ελληνικά
- [ ] M02 Closed tracked sessions #demo ⏱️ 2h
    - 2026-12-12T09:00:00Z → 2026-12-12T09:30:00Z morning
    - 2026-12-12T10:00:00Z → 2026-12-12T11:00:00Z second session
- [ ] M03 Native description and external references #demo
    - > A native description with [web reference](https://example.com/doc) and [mail](mailto:demo@example.com).
    - > ![Remote image reference](https://example.com/image.png)
- [ ] M04 Safe imported reference examples #demo
    - > [CalDAV reference](<https://example.com/a(b)>)
    - > [CalDAV attachment](<https://example.com/report.pdf>)
- [ ] M05 Rich parent #demo 🆔 richparent
    - > Description of parent.
    - 2026-12-12: Parent comment
    - 2026-12-12T12:00:00Z → 2026-12-12T12:20:00Z parent session
    - [ ] M06 Nested child (must survive parent metadata editing) #demo
        - > Child description
- [ ] M07 Add a running timer using Abyss UI #demo
- [ ] M08 Local references stay local #demo
    - > [[Reference Note|Internal link]] and [relative Markdown](Reference%20Note.md).

Expect two COMMENT properties for M01, two X-OBSIDIAN-TIME-ENTRY records and X-OBSIDIAN-TRACKED-MS=5400000 for M02, independent ESTIMATED-DURATION=PT2H, LINK and URI ATTACH for safe external references. Edit/remove/add comments and closed sessions in both directions with a VTODO editor; verify native readback and no duplication. Generated attachment links never embed remote content on inbound. Test start/stop on M07 in Abyss; server data must not start a remote running timer.

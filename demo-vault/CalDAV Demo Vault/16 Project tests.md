# Native project tests

The bundled native projects are created through Abyss's API, not hand-invented frontmatter. Open them from Abyss's Projects view. Project metadata opt-in is enabled in this demo only.

1. Check project A and B appear and contain their sample tasks. Sync and inspect REFID and X-OBSIDIAN-PROJECT. Tasks within one project share the same reference.
2. Change project status and writable fields in Abyss; sync and compare server metadata. Configure other supported custom types (text, number, checkbox, list, tags, date, datetime) in the native schema and test a value and clear.
3. Copy B's REFID and project payload onto server item P01; pull. P01 must move to existing B without a duplicate.
4. Modify a writable field in X-OBSIDIAN-PROJECT consistently for all tasks in that project, then pull; check native field readback. Create a remote VTODO with the same known project reference; it must land in the project note, not Inbox.
5. Try an unknown REFID on a fresh copy: reject rather than create an arbitrary project. Conflicting metadata for one project must not write an inconsistent set.
6. Turn off Include project details and use a fresh calendar: basic membership/name only; metadata import disabled. Derived fields are read-only. Rename changes the path-derived REFID.

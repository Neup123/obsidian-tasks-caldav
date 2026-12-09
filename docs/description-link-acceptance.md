# Description links — fork #6

Both raw and Markdown generated links are appended after two newlines when notes exist. Raw remains the default; Markdown is opt-in. With empty notes the link is the whole DESCRIPTION. The independent VTODO URL is unchanged. Existing tasks migrate on their next outbound write, not through a bulk rewrite. Inbound parsing removes the generated boundary link and one separator, including legacy prepended URLs, without removing authored trailing or leading blank lines. An exact standalone generated-link-shaped line at a boundary remains indistinguishable from an authored line; interior links are preserved.

Run the helper and VTODO mapper tests, build, lint, all CalDAV tests and a real Tasks.org/Obsidian round trip. The helper is the sole formatter and stripper; no new state machine. Tests cover format changes, old prefix, empty notes, whitespace and duplicate prevention, not actual client link rendering. Real runtime acceptance remains required.

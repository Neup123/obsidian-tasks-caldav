# Link syntax matrix

Open this note in Source mode to see the actual Markdown; Reading view hides link syntax. Each line is a separate task, not a note example. The expected SUMMARY excludes #demo and other metadata. All cases retain the exact authored title after first ID stamping and a date-only remote edit; if a projection loses content or a field, report it.

- [ ] L01 [[Reference Note|Readable alias]] #demo
- [ ] L02 [[Reference Note]] #demo
- [ ] L03 [[Reference Note#Section|Heading alias]] #demo
- [ ] L04 [[Reference Note#Section]] #demo
- [ ] L05 [[Reference Note#^refblock|Block alias]] #demo
- [ ] L06 [[Reference Note#^refblock]] #demo
- [ ] L07 [External label](https://example.com/a?x=1#fragment) #demo
- [ ] L08 [Internal Markdown link](Reference%20Note.md#Section) #demo
- [ ] L09 <https://example.com/a#fragment> #demo
- [ ] L10 https://example.com/a#fragment #demo
- [ ] L11 ![[Reference Note#Section]] #demo
- [ ] L12 ![Image alt](https://example.com/image.png) #demo
- [ ] L13 [Reference-style label][ref] #demo
- [ ] L14 **Bold** *italic* ~~strike~~ ==highlight== #demo
- [ ] L15 **[[Reference Note|Alias in bold]]** and [Web](https://example.com) #demo
- [ ] L16 `[[literal|not a link]]` and `**literal**` #demo
- [ ] L17 Escaped \*literal\* and \[brackets\] #demo
- [ ] L18 [[#Local heading|Local alias]] #demo
- [ ] L19 [[Reference Note|שלום בעברית]] [Ελληνικά](https://example.com) #demo
- [ ] L20 [[Reference Note|Alias]] [Label with (parentheses)](https://example.com/a(b)) #demo
- [ ] L21 [Nested **bold** label](https://example.com) #demo
- [ ] L22 Before %%hidden comment%% after #demo
- [ ] L23 Title with authored block ID #demo ^linktask
- [ ] L24 Markdown and wiki link combined in notes #demo
    - [[Reference Note#Section|Read section]], [External label](https://example.com/a#fragment), **bold**, ==highlight==.
    - ![[Reference Note#Section]] and ![Image alt](https://example.com/image.png).
    - `[[literal|alias]]`, %%hidden comment%% and a bare URL https://example.com/#fragment.

[ref]: https://example.com/reference

## Local heading

Link test target.

## Expected outcomes

| ID | Expected SUMMARY (without the L-number prefix) |
| --- | --- |
| L01 | Readable alias |
| L02 | Reference Note |
| L03 | Heading alias |
| L04 | Reference Note#Section |
| L05 | Block alias |
| L06 | Reference Note#^refblock |
| L07 | External label |
| L08 | Internal Markdown link |
| L09/L10 | https://example.com/a#fragment |
| L11 | Reference Note#Section |
| L12 | Image alt |
| L13 | Reference-style label |
| L14 | Bold italic strike highlight |
| L15 | Alias in bold and Web |
| L16 | Literal code contents, not interpreted as links |
| L17 | Escaped characters rendered as literal text |
| L18 | Local alias |
| L19 | שלום בעברית Ελληνικά |
| L20 | Alias Label with (parentheses) |
| L21 | Nested bold label |
| L22 | Before after |
| L23 | Title with authored block ID (no block identifier in SUMMARY) |
| L24 | Markdown and wiki link combined in notes |

These are expected projection results, not claimed observations. Some compound forms, reference definitions and arbitrary nested Markdown have known parser limitations. URL fragments must never become tags. For L24 compare Markdown, Plain text and Unchanged modes separately, then repeat sync. Do not fetch the example image; it is only a syntax fixture.

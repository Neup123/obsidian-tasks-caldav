# Children linked exclusively by ID

- [ ] ID03 Child in a separate file #demo ⛔ ptest1
- [ ] ID04 Second child of same parent #demo ⛔ ptest1
- [ ] ID05 Child of different parent #demo ⛔ ptest2
- [ ] ID06 Multiple dependencies #demo ⛔ ptest1,ptest2

Expected: ID03 and ID04 export as separate VTODOs with RELATED-TO;RELTYPE=PARENT pointing to ID01's CalDAV UID, not to the literal local ID. ID05 points to ID02. ID06 exports the first eligible parent as PARENT and both eligible prerequisites as separate DEPENDS-ON relations, using server UIDs. The source retains both authored IDs. Move ID03 remotely under ID02 and sync: it should stay in this file and change its dependency to ptest2. Remove the parent and sync: the relationship should detach. Repeat sync: no duplicate tasks. Do not use a Markdown link as a substitute for the dependency token.

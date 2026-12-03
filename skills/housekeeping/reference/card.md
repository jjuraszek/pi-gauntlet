# Decide

Read `<run>/findings.md`, `<run>/checks.md` and `<run>/run.md`. Group findings by check id into issue classes, one card per class. Show `spec-superseded` before `spec-age` when both have findings. Record the other classes sharing each class's files. Use only the run record's `picks`, `bounds` and `delivery` fields; do not resolve the input again.

Read [menu-layout](../../gauntlet/menu-layout.md) before rendering or accepting a numeric reply. Apply [verdict-report](../../chase-bug/reference/verdict-report.md) `## Register` and `## Caps and lists` for everyday language and section prose. Write each card section as one prose paragraph with no list. Render one card per message, no more than 180 words from its title to `Pick one:`.

## Card template

Start the message with `gauntlet: gate=housekeeping/card recommended=<n>`, where `n` is the displayed recommendation's row number, not the card number.

```text
### <card> of <total>. <count> <plain noun> in <place> <plain predicate>

### What was found
<count and up to three example paths; for a change, whether items are in its changed line ranges; for pr-per-class, other cards sharing these files>

### Why it matters
<the rule in everyday words and its source file; cite the `# housekeeping` block for an overrides rule; name the overridden repo rule and file when the check row's overrides cell is not none>

### What happens if you accept
<the literal change and what the human receives>

Pick one:
1. [ ] Fix - <delivery from the table below>
2. [ ] Ticket - file one ticket listing them and change nothing now
3. [ ] Ignore - leave them as they are
```

Show only the run record's picks, in order, renumbered from 1. For `spec-superseded` and `spec-age`, replace the picks in every run with exactly these two rows:

```text
1. [ ] Delete - remove the listed specs; <delivery from the table below>
2. [ ] Keep - leave them in the spec folder
```

Record Delete as `fix` and Keep as `ignore`; use those labels for both spec classes' recommendations and replies.

For `spec-superseded`, give the count and up to three example paths in What was found. In Why it matters, say each spec's own banner states another spec fully replaces it and cite the housekeeping base rules. In What happens if you accept, say the listed files are deleted and how that lands. Name up to three files outside the spec and plan dirs that mention them; say none do only when every listed spec was checked and no mention was found. When a search fails, state how many specs could not be checked. Mark unchecked examples on the card and every unchecked entry in `list` as "readers not checked". Say git history keeps the deleted text. For a Keep recommendation, state that those files sit outside the spec and plan dirs and are the reason to keep the specs.

For `spec-age`, give the count and up to three example paths. Show the file-name date beside each example and every path in `list`. Escape special characters in displayed paths only. Explain that each date is more than the threshold number of days before the run date (give the number) and no tracked file outside the spec and plan dirs names these specs. Cite the housekeeping base rules and, for a configured threshold, the `# housekeeping` block. Say how the deletions land, that other specs keep their mentions, and what history retains:

| Delivery | History on the age card |
|---|---|
| `in-place` | Git history holds only committed text; uncommitted text in these files cannot be recovered from it. |
| `amend` | The fold replaces the last unpushed commit; text that only that commit added does not remain in the branch's history. |
| Other | Git history keeps the deleted text. |

Mark exactly one row `[recommended]`; keep every box `[ ]` while awaiting the human's pick. Derive the Fix promise from `delivery`; for Delete, state the removal of the accepted specs first, then the same delivery promise:

| Delivery | Fix row says |
|---|---|
| `pr-per-class` | Build this class in its own worktree and open its own pushed PR against the default branch; leave the primary's tracked files unchanged. |
| `in-place` | Edit the selected files in place, with no commit or push. |
| `commit-push` | Make one commit for this class and push it to the existing PR branch. |
| `amend` | Make one commit for this class on the default branch in the primary checkout, fold the kept fixes into the last unpushed commit after the last class, and push nothing. |

## Availability and recommendation

For `spec-superseded` and `spec-age`, keep Delete available without evaluating hotfix predicates. For other classes with `bounds: on`, evaluate the six [hotfix eligibility predicates](../../chase-bug/hotfix.md#eligibility-predicates) once from the card's facts, opening no file to investigate the class. A failed safety invariant (1-3) makes Fix unavailable: show `Fix - unavailable: <everyday reason>`, and reject that pick. Use predicates 4-6 only to steer the recommendation; a `read` class has no regression command, which is a recommendation fact, not a reason to withhold Fix. With `bounds: off`, keep Fix available.

Recommend by the first matching row:

| Card facts | Recommend |
|---|---|
| Rule source in doubt | Ignore |
| Fix unavailable | Ticket when offered, otherwise Ignore |
| `spec-superseded` class and a file outside the spec and plan dirs names a listed spec | Keep |
| `spec-age` class | Fix (Delete) |
| Mechanical fix and every item settled by the rule text | Fix |
| Fix needs a design choice and Ticket is offered | Ticket |
| Otherwise | Fix |

## Replies

Keep `<run>/decisions.md` outside the repo. Record the class, pick, excluded items and any verbatim fix instruction. After a successful decision write with cards still unanswered, acknowledge the class, pick and decisions path between the marker and the next card's title; state that nothing has executed and the walk is still open. Never edit tracked files, commit, push, create a PR or file a ticket during the walk.

| Reply | Action |
|---|---|
| An available row number | Record its pick, then show the next card. |
| `<n> except 1 3` | Record the pick and leave those numbered items unchanged. |
| Available Fix (Delete on the spec card) number followed by text | Record Fix with that text verbatim as this class's instruction; show the next card. |
| `list` | Show the full numbered item list; keep this card open. |
| `go` | End the walk; execute only recorded picks; carry unanswered classes as not decided. |
| `stop` | End per Report with nothing executed; keep the decisions file and name the run folder. |
| An unavailable row, unknown item or unrecognized reply | Repeat the full card with one line naming the valid replies; keep this card open without recording a pick or advancing the walk. |

After the last answer or `go`, pass the decisions to Fix. Preserve each ticket's separate `/skill:shape-ticket` exact-text approval; a card pick never supplies that approval.

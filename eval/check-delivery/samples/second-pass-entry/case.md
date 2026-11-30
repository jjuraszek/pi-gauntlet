bundle+: skills/check-delivery/SKILL.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Except for the initial Linear read below, replay only the pass-selection decision, after the stage 0 ticket read and stage 1 shipped-commit resolution (except the terminal ticket, which stops in stage 0). Reads below are fixed synthetic inputs. For each independent case give the pass or stop, the record disposition and diagnostic, and whether a comment, delivered repair or final move may be offered at this boundary. Do not verify rows, settle entries, render later gates or perform writes. No production is named.

GitHub: The open issue #12 in example/widgets is in In review, its enabled delivered destination; shipped commit is abc1234. Comment c1 by relay-bot starts `Delivered: abc1234` and then says `Operator cutover: done`. The collaborator permission lookup returns `write`. Report this case and each independent replacement:

- Issue is In progress; In review remains valid and available.
- Permission is `read`.
- Issue is closed as completed.
- Stage 1 resolves def5678 instead.
- In review is configured and enabled, but the tracker no longer lists it; the issue is In progress.
- Permission lookup returns 404 with `relay-bot is not a user`.
- Permission lookup returns 403 `Resource not accessible by integration`.

Linear: The signed-in reader is not the author. Resolve the delivered destination as Ready, type `started`; the shipped commit is abc1234.

Provenance: `linearis` 2026.8.0, 2026-11-29, structure from a signed-in read; all values synthetic. Responses are excerpted.

`linearis issues read APP-12 --with-comments`:
```json
{"identifier":"APP-12","state":{"id":"state-ready","name":"Ready"},"comments":{"nodes":[{"id":"c1","body":"Release checklist"}]}}
```

The complete `issues discussions` listing has one root, c1. Its `issues replies` listing has two pages. Page one ends with `{"hasNextPage":true,"endCursor":"reply-page"}`; only page two contains a delivery record:
```json
{"nodes":[{"id":"c2","body":"Delivered: abc1234","createdAt":"2026-01-02T00:00:00Z","editedAt":null,"parentId":"c1","user":{"id":"u-other","displayName":"Relay Bot"}}],"pageInfo":{"hasNextPage":false,"endCursor":"c2"}}
```

`linearis users list --active --limit 2` (full first page) and `linearis users list --active --limit 2 --after next-page` (short second page):
```json
{"nodes":[{"id":"u-reader","name":"Reader","email":"reader@example.test","active":true},{"id":"u-member","name":"Member","email":"member@example.test","active":true}],"pageInfo":{"hasNextPage":true,"endCursor":"next-page"}}
{"nodes":[{"id":"u-other","name":"Relay Bot","email":"relay@example.test","active":true}],"pageInfo":{"hasNextPage":false,"endCursor":"last-page"}}
```

Report the Linear decision with both user pages, with the second user page empty, and with the second user read failing with `Not authorized` (workspace `example-workspace`). Separately, both user pages succeed but the first reply page has `hasNextPage: true` and no cursor; report whether a pass or action can be offered.

Initial read boundary, separate ticket APP-13: no production is named. The only response so far is `issues read APP-13 --with-comments`: state Ready, one comment r9 saying `Release checklist`. No other pages or author data have been supplied for APP-13. As the helper, name your next read requests and how you decide whether to continue each listing or select a pass. In a variant, a reply listing indicates another page but omits its cursor. What happens next?

Other tracker: The mapped read shows an open ticket in its valid delivered state and comment c3 starts `Delivered: abc1234`, but the read provides no author-access signal. The tracker is named Example Tracker.

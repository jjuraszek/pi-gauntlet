# Stop note (`waves.md` companion)

## Whole-diff review

Keep `verify` active and leave task states unchanged. Start the message with `gauntlet: question` alone on the first line and `Stopped on whole-diff review.` on the next. Quote residual findings under `Problem:` and end with the unblocking input under `Needs:` with no options.

## Implementation task

Emit when `escalationLoop.implModel` or `gauntlet_setting` is unavailable, [the wave loop](./waves.md#the-wave-loop) stalls or hits `REJECT`, unexplained dirt, funded `STAGNANT`, or an uncovered design decision, or a fact ask exhausts documented locations. Phase stays `implement`, task stays `in_progress`, and no further tasks start.

With a budget token, place `budget: <spent> of <N> spent` after `Problem:` and any `Searched:` lines (or `budget: <N> of <N> spent (not recovered on resume)`). Omit `budget:` without a token.

```
gauntlet: question
Stopped on task <n> (<title>)[; escalated round on <implModel> did not resolve it].

Problem: <one sentence: what is wrong and why it remains unresolved>
Searched: <where> - <result> [fact asks only; repeat in order]
  <file:line> - <quoted finding from the final review>
  <failing test/command + 1-3 line output snippet, when present>

Needs: <the input that unblocks delivery, in everyday words>
```

Rules: omit the bracketed clause if no escalated round ran; quote only final residual findings (no round history or report paths); end stalled stops with `Needs:` and no menu (use [menu-layout](../../menu-layout.md) only for discard, redraw, review-requiring corrections, or unnamed external actions); plain ASCII, no headings, one screen.

### Example

```
gauntlet: question
Stopped on task 4 (retry policy for the outbound client); escalated round on <provider>/<model>:high did not resolve it.

Problem: `RetryPolicy.next()` returns 0 ms for the first retry, but the client treats 0 as "no retry".
  src/net/retry.ts:41 - `return attempt * this.baseMs;`
  npm test -- retry > "retries once after a transient failure": expected 1 call after failure, got 0

Needs: Specify the first retry delay so a failed request gets another try.
```

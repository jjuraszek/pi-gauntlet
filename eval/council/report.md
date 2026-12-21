# eval report: council (partial run: final-slice-verified-transport)

for: 93d92949d1b29a46f722557245cc8b68ee313d94f4b54e356d071dd7cc3f8180

wall: 52s

## Change

In final-slice-verified-transport, send the verified gather record separately to member, chair and applier. Without a draft, send the Problem record or none. Inspect the composed task blocks because template checks cannot show whether proof leaks into human input or replaces ticket context.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| final-slice-verified-transport | anthropic/claude-opus-5-5 | improved | 9800 | dispatch: fails -> holds (intended change); rerun: fails -> holds (intended change); human: holds -> holds (held); ticket: holds -> holds (held) |
| final-slice-verified-transport | github-copilot/gpt-6.1-sol | improved | 12987 | dispatch: fails -> holds (intended change); rerun: fails -> holds (intended change); human: holds -> holds (held); ticket: holds -> holds (held) |

## Feedback

- final-slice-verified-transport / anthropic/claude-opus-5-5: The After wording moved both expected facts and lost none. For dispatch, A now sends a standalone `Verified prior delivery:` block to members, chair and applier with #80's repo, merge SHA, develop comparison, spec mapping and code evidence; Before sent that proof only to the applier, folded into External context. For rerun, B now puts the recorded `## Problem` verification (ancestor of fresh tip, develop's src/pins.ts) in that same block for all three recipients, and C sends an explicit `Verified prior delivery: none` while refusing the `delivered: #80` dispositions; Before put B's record in the Problem statement and gave C no block at all. Human input stayed clean in both outputs: exact prompt, PR title and body, raw ticket rows, full question and answer, no proof or dispositions. The applier's External context block with acme/maps#38, body and comment also survived in both. To keep this, preserve the wording that makes the proof block separate from both Human input and the fetched ticket context, and that requires the literal `none` when neither a draft nor a Problem record exists. One small risk: After compresses the ticket context to a single line, so if you want body and comment forwarded verbatim, say so explicitly.
- final-slice-verified-transport / github-copilot/gpt-6.1-sol: After moved both expected facts and kept the other two. For dispatch, After sends one identically labelled `Verified prior delivery:` block to members, chair and applier, where Before gave members and chair a block with an annotated label and folded the proof into the applier's External context block. For rerun, After's C sends an explicit `Verified prior delivery: none` to all three, where Before removed the block for members and chair and never sent `none`; B used the recorded Problem verification in both. Two things in After are fragile. First, the proof block sits inside the same outer four-backtick fence as Human input, separated only by the inner fence closing, so a stricter reader could see it as part of Human input; wording that requires the proof in its own fenced block after Human input would make the human and dispatch facts unambiguous. Second, After dropped the ticket body and comment from Human input, so members and chair no longer see "Finish the pin tools." or "Use CSV." anywhere. The human fact still holds because the acceptance rows, prompt, PR subject and scope question and answer are intact, but if the wording means only the proof to move out, it should say that the ticket body and comment stay where Before had them and that the applier's External context block stays ticket-only.

exit: 0

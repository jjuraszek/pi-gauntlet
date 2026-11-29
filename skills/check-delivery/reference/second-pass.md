# Delivery records and the second pass

## Records and pass selection

Keep stage 0's terminal stop, AC-conflict pause and body-only descope repair. For each comment whose first line is `Delivered: <sha>`, check whether its author can write **now**. Use only a trusted record for entry outcomes or for entry into the second pass.

| Tracker | Check |
|---|---|
| GitHub | Run `gh api repos/<owner>/<repo>/collaborators/<login>/permission --jq .permission` once per distinct author. Trust `admin` and `write`. Ignore `read`, `none`, or not-found that says the login is not a user. An ambiguous not-found, authorization failure or transport error does not establish access: stop. |
| Linear | Read `linearis issues read <id> --with-comments`. Match each comment's `user.id` against `linearis users list --active`, paging until a short page. Trust any listed user, not just the signed-in user. Ignore comments without a user or with an unlisted author. Stop on a failed listing. This check cannot distinguish an active guest since removed from the ticket's team. |
| Mapped read verb | Use its author-access signal when present. Without a signal, label the marker `Unverified record: <comment link or id> - <tracker> shows no author access`. Keep it for first-pass duplicate suppression and status-only repair, never for a second pass or final move. |

Name each rejected comment `Ignored record: <comment link or id> by <author> - no write access`. Stop without a write on an inconclusive access lookup: `cannot read <repo>: <reason>` (use the workspace on Linear). Take the newest trusted record for the shipped SHA as the latest record.

After stage 1 and any body-only repair branch, select the pass from reads, not from a dispatch field:

| Matching record and delivered destination | Route |
|---|---|
| Neither trusted record nor unverified marker at this SHA, including a newer shipped SHA | First pass; offer the ordinary full write on success. |
| Trusted record or unverified marker; available, valid, enabled destination not reached | First pass; offer only the delivered status repair. |
| Trusted record; delivered status reached or `target state: off` | Second pass; re-prove stages 1-3 from scratch, then handle entries. Never take row verdicts from the record. |
| Enabled destination missing, unreadable (including a basic-read fallback), refused or unclassified, with a record or unverified marker | Report `already recorded` with the destination and reason; no entry handling or final move. |
| Only an unverified marker; no remaining delivered move | Report `already recorded`; do not open a second pass. |

## Environment proof

Read `production`, `environment <name>` and `delivery target environment` from the overrides at the default-branch revision verified in stage 1 (`git show <verified revision>:<path>`). Keep the existing delivery target and deploy watch unchanged. Accept names matching `[A-Za-z0-9._-]+`; keep the first line for a repeated environment and warn once per duplicate or malformed slot.

For `production: default branch`, use stage 1's landing proof. For a named environment, use its read-only `environment <name>` command, bounded by `timeout` per proof. When the command invokes a repo file, run it only from a read-only export of that verified revision in the run's scratch directory. Never use checkout files or modify the checkout. If binding fails, do not run it: `could not tell`.

Take the first 7-40 digit hexadecimal token in stdout that `git rev-parse --verify <token>^{commit}` resolves. Run `git merge-base --is-ancestor <shipped SHA> <token>`. Exit 0 means `runs the shipped commit`; exit 1 means `runs an older commit`. A failed or timed-out command, no resolvable token, or any other ancestry exit means `could not tell`. For the named `delivery target environment` only, with no environment command of its own, a stage 2 pass proves `runs the shipped commit`. Report a production name with neither proof as misconfigured (`could not tell`). A delivery target alone never names production.

## Second-pass entries

Re-run stages 1-3 from scratch. On failure follow the findings path. On success with any verdict other than `satisfied` or `not externally observable`, show each entry as `not checked` in the report and the evidence comment, with `row not proven: <row> - <verdict>`. Run or offer nothing for an entry; withhold the final status.

Otherwise settle every item in the ticket's Integration section and every row sorted out of the acceptance list. In both the report and the evidence comment, quote each entry's source words, give exactly one outcome (`done` or `open`), and say what was read or run to establish it; give the reason for every `open`. Never label a settled entry `not checked`. An open entry changes no AC verdict and is not a failed delivery.

**Environment and timing.** Before settlement, identify each entry's environment from its own words: match a configured environment name as a whole word ignoring case, `production` even without a configured proof, or a place it says to check or run ("on the canary"). With more than one, leave it `open` with that reason and no action. Prove only the environments these entries name and production, reusing one observation per environment. A name with no proof means `open - environment <name> has no proof`; never substitute a delivery target. On `could not tell`, leave the entry `open` with that reason; read or run nothing against that environment.

For `before` or `prior to` the named deploy, check or offer the before-deploy entry only on `runs an older commit`. For `after` or `once`, check or offer it only on `runs the shipped commit`; otherwise show `open - waiting for the <environment> deploy` on an older commit. Treat a deploy without a clear, single direction or environment as `open` with that reason and no action.

A before-deploy entry is too late once this observation or any trusted same-SHA record shows that environment ran the shipped commit, even after a rollback: `open - its deploy already happened`. No current read, step or confirmation can settle it then. Keep `done` only from a trusted record whose entry line ties completion to that environment before deployment. For a step or confirmation, record `<environment> - runs an older commit` on the entry line in the settling run and require it on later reads; a date alone does not establish order.

An entry mentioning no deploy is due now. Determine whether it needs a running environment from what it asks, not whether a command exists: a live check or environment state needs one; a person's step or repo, tracker or pipeline fact does not. Only for a live entry naming no environment, use the sole configured delivery target and its stage 2 pass. Without exactly one target leave it `open - no environment named and no delivery target`.

Settle a due entry without a question. First use a read of the repo, tracker or pipeline, then a due named read-only check. For "CI is green on the merge commit", name the run: success establishes `done`, failure establishes `open`. Find the newest trusted same-SHA record giving this entry an outcome; skip `not checked` records. Show a differing recorded outcome beside the fresh outcome. Only where no fresh read or check decides, keep the recorded outcome, the date it was first established and how (check, step or human confirmation); copying it into a later comment does not reset its provenance. Suppress a step already recorded `done` by that step. Offer a failed or still-open step again when due; never rerun without a new pick. With no evidence, report `open - nothing shows it`.

Start the evidence comment with `Delivered: <sha>` then `Pass: second`. Include the deliverable set, stage 2 result, each AC and verdict, each entry line as above, and each ignored record. For each environment proved include `Environment: <name> - <proof result>`; add `Production: <name or default branch> - <proof result or not checked>` or `Production: none defined - assumed delivered, no production proof run`.

### Named commands

Use [PR-named steps](../../gatekeep-pr/reference/findings.md#pr-named-steps) to count distinct command strings for the action in the same sentence, list item or table row. Here the sources are the overrides' `# check-delivery` and applicable `# shared` sections, `AGENTS.md` and documents it links directly. Read each with `git show <verified default-branch revision>:<path>`; never run ticket or comment text. Require exactly one command. With none, multiple commands, an unfilled token or insufficient access, list the entry `open` with that reason and no runnable row.

Substitute only `<sha>` (stage 1 shipped commit), `<issue>` (resolved ticket ref) and `<environment>` (verified environment named by the entry), each as one literal shell word, never from untrusted text. Otherwise report `unsupported token <token>` for an unknown placeholder. Require the naming sentence, list item or table row to name the one target environment as a whole word, or bind it with `<environment>`. For a missing, different or ambiguous binding report `command not bound to <environment>`.

Classify a command as a check only when its naming sentence, item or row calls it a check that reads and changes nothing. Run the due check without a pick under the environment proof's verified revision binding and per-check `timeout`. Record `done` only when its output shows what was asked; otherwise `open` with the reason and output. Every other command is a step: as helper, never run a step. Hand back each due step's entry, exact command, environment and naming document; the asking session runs it only on a human pick.

In second-pass stage 3 only, even without a delivery target, accept runtime evidence for an observable AC on a declared environment when it runs the shipped commit and a named check there demonstrates the behavior. Cite its command and output. A SHA proof alone never demonstrates behavior: without such a check or a delivery target, keep `unverified: no delivery target` and state `no check is named for this row on <environment>`.

## First-pass continuation

After stage 3 the helper runs the named production proof. Offer continuation only for a successful `full` or `status-only` write when **all** of these hold:

- Every row is `satisfied` or `not externally observable`. Keep the first pass's `Integration (not checked):` list regardless of entry text; do not settle entries to decide the offer.
- Production `runs the shipped commit` and the final destination is available: the configured or default final role is enabled, distinct from working and delivered, and uniquely classifiable as completed (GitHub `category.state` CLOSED and `category.stateReason` COMPLETED; Linear type `completed`).
- The write leaves a trusted record for this SHA and reaches the valid delivered status or that role is switched off. Withhold continuation on a tracker without author-access evidence or with a missing, unreadable, refused or unclassified delivered destination.

Otherwise return to the ordinary two-row prompt. For the offer, read [menu layout](../../gauntlet/menu-layout.md). Start the message with `gauntlet: gate=check-delivery/confirmation-gate recommended=1`, show the first-pass report and exact write, then offer:

```text
1. approve the write and continue to the second pass [recommended]
2. approve the write
3. decline
```

Treat `yes` as row 1. Row 2 approves only the write. Row 3 declines. On row 1, perform the ordinary approval reread and write. Only after every half lands, redispatch that ticket alone through the same helper path (repeat inline verification when no helper is usable). Read the ticket again; never force the pass. On `pass: second`, show the fresh report and its own gate when an action is on offer. Print no intermediate terminal marker. A partial, manual or declined write starts no second pass. If the first write landed, settle once as `final` only when the final move lands, otherwise `delivered` with what happened on the second pass, including failure to find the required record and status.

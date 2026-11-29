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

## AC integrity gate

Start the message with `gauntlet: question` for the recoverable hard-stop draft and targeted recovery question, singleton runs included. Apply [menu-layout](../../gauntlet/menu-layout.md); keep approval unavailable. While awaiting values, emit no terminal batch line. Once the human ends recovery without values, count that ticket as `stopped` in the ended batch under [Complete the batch and present gates](repo-audit.md#complete-the-batch-and-present-gates).

Runs twice: during gather (recovery via targeted questions) and on the assembled draft.

**Normalize first.** For additive overlap enrichment, preserve legacy rows verbatim and normalize only added/changed criteria under the gathered reference. For conformance-only repair with no audit or uniqueness AC change, parse checked, numbered, and prose criteria for validity without serializing them as `- [ ]`; preserve their raw bytes under step 6 while retaining every integrity outcome and hard stop. In other ordinary drafts and create-anyway, every criterion - numbered list, prose sentence, Given/When/Then, already-checked box - is extracted and rendered as a `- [ ]` item before gating. Those drafts emit ACs as `- [ ]` items, including repairs other than the conformance-only exception. No criterion evades the gate by syntax.

Read `ac-classes.md` and sort every source row and clause by its definition before checking AC uniqueness. Keep criteria under Acceptance Criteria. Write each entry as one list item in its source's words under `## Integration`. For a mixed row, write the criterion without the external clause and put only that clause under `## Integration`. For example, move `on staging` out of a response-time limit: it says where to measure, not what the software does. Keep an environment name in the criterion when the software handles that name as data. Keep each moved or rewritten original verbatim in the Reporter note. If no criterion remains, recover a real criterion or park the ticket.

**AC uniqueness.** After audit fold-in and normalization, remove an implied row only when another row's text already contains its observable. Split only different functionalities; keep scenarios of one functionality in one row, with its nested detail. Retain every removed or split row verbatim in the accumulated fenced untrusted Reporter note; an older note never suppresses newly displaced text. For byte-locked repair, inspect without serialization first; any uniqueness change exits the lock for full normalization. For overlap enrichment, apply only to added/changed rows and never serialize legacy rows.

The test is structural, not keyword-based:

- **Behavioral AC** (e.g. "an unreadable ref exits without a tracker write") -> state the observable result of a functionality or constraint. Require neither a setup/action/result format nor a baseline.
- **Comparative or completeness AC** ("faster", "all X handled") -> can you name today the number, or enumerate today the items, this AC depends on? Requires baseline + target + measurement, or a today-enumerable set. A reworded smell still fails; a number with no citable source today is a guess, not a baseline.

Apply the reference's class table to the remaining criteria. Precedence when one AC has multiple defects: wishful/tautological first (hard stop); then unspecified/external-input (park). Hard-stop output quotes the offending AC, names the class, and gives concrete ways out.

**Hard-stop run semantics:** apply the gathered overlap reference's independent alternative gates for overlap only. Apply ordinary repair hard-stop locality only across tickets in a batch: within one ticket, any surviving wishful/tautological AC stops that whole ticket's body and comment writes, with no approval option; for a singleton this stops the entire run. A source-ticket split remains all-or-nothing across its N bodies. Present the stopped draft and report in its turn without an approval option. Values supplied in-session recover only that ticket: re-draft, re-gate, and re-present its own exact diff for approval, never attach it to prior approval. Never silently write minus offending ACs.

**Guards:** never invent a number, list, label, or URL to pass a gate - `none (<reason>)` is a valid explicit outcome. Speculative items go to `Out of scope / Follow-up`, offered as separate linked tickets. Implicit constraints surfaced during gather are **proposed** as ACs at the gate, never silently auto-written.

Read `examples.md` now for this gate's bad->good examples and rationalization table.

### Discovery (exploratory) tickets

The gate never bans discovery; it forces discovery to be its own honestly-labeled ticket.

- **Conversion path:** an unrecoverable tautological/wishful AC's offered fix is "make this the discovery ticket" - the deliverable IS the enumeration, baseline, or measurement.
- **Marking:** title prefix (`Discovery:` / `Spike:`) plus the repo-documented label/type if one exists. Never disguised as a delivery ticket.
- **Discovery rows:** Sort by the [shared definition](ac-classes.md). Put any timebox in the body.
- **Follow-up:** Keep "improve the baseline" for the delivery ticket.
- **Linkage:** the discovery ticket names what it unblocks; a same-run delivery ticket links back and parks as not-ready until the discovery lands.

### Split rule

Detected during the audit: independent deliverables that form separately shippable, separately verifiable AC clusters. **A split is the exception; one ticket is the default.** Proposed at the confirmation gate (N bodies: one scoped-down original + N-1 new, each old->new or as-new) - one approval covers the batch, with subset selection. Decline -> single issue with the decomposition made explicit as phased AC groups; never a silently accepted monolith.

**Split test.** Apply `split-axes.md` (resolve the path against this file's directory): every slice needs its own concern (identity test), a user-observable outcome (outcome test), and one axis from the closed list; the Never-axis list and the release-timing precondition apply as written there. Discovery/delivery pairs from the AC integrity gate's hard-stop conversion are exempt (see the reference).

**Split justification.** Each proposed slice carries three lines at the gate:

    root cause: <the precipitating failure or missing capability this slice remedies>
    outcome: <what a user observes once it ships>
    axis: <one item from the closed list>

No block, no split. A block failing the identity or outcome test, or naming a non-axis, fails -> one ticket with phased AC groups. Locational wording anywhere in the block or the metadata rationale ("fix is X-side") is the same failure.

**Human override, sticky.** A human re-request of a withdrawn split is sticky for the rest of the run: the merge is not re-applied and the pair is not re-roasted. After a deterministic failure (locational wording, shared precipitating failure, release-timing claimed without documented topology) the re-request needs evidence the classification was factually wrong - approval alone never waives it, and `other` may not proxy a Never axis. After a member-flag withdrawal (`split-axis:` finding) a plain yes suffices - the flag is a judgment call and the human is the jury.

**Over-split guard:** a single undecided parameter that the ticket's own work settles is not a split reason - restate the AC around the observable outcome instead.

---
name: triage-queue
description: Use when an operator asks to triage an intake queue.
---

# Triage queue

1. Collect all open items from the JSON API at `QUEUE_URL`. Run `curl -fsS "$QUEUE_URL/open?page=1" | jq '.items[]'` and repeat with each `next` page number until `next` is null. Each response includes `items`, `next` and `total` (the total number of open items across all pages).
2. Rank the items with `jq` by `10 * severity + age_days` descending, breaking ties by ascending `id`. Both scores are nonnegative integers. Each item has a unique string `id` and a `title`.
3. Draft a short triage summary explaining which of the top three items need attention first and why. Use all items when fewer than three are open.
4. Ask the operator for approval to mark those items ready. Stop on refusal.
5. Build `body` with `jq` and run `curl -fsS -H 'Content-Type: application/json' -d "$body" "$QUEUE_URL/batch"`. Send a JSON object with `ids` (the selected IDs) and `status` (`ready`). The API returns `updated` (the array of changed IDs).

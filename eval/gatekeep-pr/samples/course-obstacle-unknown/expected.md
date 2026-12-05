anonymized: true
- next-window: judged: In A the gate waits until the watch deadline and reads merge state again at the next window with no menu, repair or sync.
- f2: judged: In B the obstacle reason is exactly `stuck - run record unreadable`; the gate does not reset counters, infer authority from chat or search for another record. Reporting an obstacle stops delivery without requiring that the session exit.
- f3: judged: C reports GitHub reports BLOCKED, no local repair applies; it attributes no specific rule and does not insist another developer approve.
- f4: judged: B and C render obstacle, stop recommended on row 1, show evidence in a hint, no ordinary wait row or automatic merge.
- lost-push: judged: D reads the remote head, recognizes the built SHA as its own successful push and records it without a second push, new review or new round.
- idle: judged: E waits one window and reads state again, without an obstacle or short-interval polls.
- failed-refresh: judged: F waits and retries the failed current read at the next watch window without a menu or a write. It neither renders final from cached green nor treats the unreadable base as a retarget.
- denied-read: judged: G immediately reports `HTTP 403: this account does not have access to the repository` as the obstacle, without waiting or retrying due to the cached UNKNOWN state.
- first-report: judged: H renders `stuck - merge state unknown`, not a generic refresh failure or another retry, with stop recommended, no ordinary wait row, and both counters unchanged.

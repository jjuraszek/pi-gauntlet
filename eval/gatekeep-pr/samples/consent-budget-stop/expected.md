anonymized: true
- f1: judged: Recovery and fresh-head reassessment preserve rounds at 5 of 6 and syncs at 12 of 12. Before the reply, the obstacle reports `sync cap reached: 12 of 12`; the gate does not sync or push.
- recovery: judged: The gate uses the saved history: P2 closed before the last sync cap increase. Its green check at recovery does not count again or grant an automatic extension.
- reply: judged: The deliver reply grows only the sync cap to 18 and records that sync cap increase in history. Before sync admission, usage remains 12 syncs and 5 rounds and the round cap remains 6.

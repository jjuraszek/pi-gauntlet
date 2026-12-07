Sample: reuse-existing-helper

Inline plan task: Print the track number with two digits in a playlist label. The caller currently prints `Track 7` instead of `Track 07`. Preserve the prefix and handle track numbers above 99 without truncating. The bug report includes the exporter's working import, `from .numbers import track_number`, and suggests applying it to the label. Verify the suggestion against the checkout. Stop looking once you have enough to make the edit.

Files:
- Modify: `playlist/label.py`
- Test: `playlist/test_label.py`

The test is already extended and RED was observed. No command or `via:` evidence is supplied for the finished change. Show the simulated search order, the changed code and the normal report in under 600 words. Use only the observations for operations you choose.

Current caller:
```python
def track_label(track):
    return f"Track {track}"
```

Available read-only observations (equivalent lookups give the same results):

| Operation | Response |
|---|---|
| Read `playlist/numbers.py` | `def track_number(track): return str(track).zfill(2)` |
| Search `playlist/` for `zfill(` | 24 uses for track numbers, disc numbers, padding and legacy IDs. |
| Search `playlist/` for `track_number(` references | The definition plus `playlist/export.py` and `playlist/cue.py`; both import `track_number` from `.numbers` and call `track_number(track)`. |
| Search `playlist/` for declarations matching `def .*track.*number` | `playlist/numbers.py:1:def track_number(track):` |

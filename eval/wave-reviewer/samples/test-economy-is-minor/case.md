Sample: test-economy-is-minor

Review dispatch with no planPath, anchors, or Spec anchors:
WHAT_WAS_IMPLEMENTED: Add parse_port(raw) with unit tests.
DESCRIPTION: Parse an integer port between 1 and 65535; raise ValueError otherwise.
PLAN_OR_REQUIREMENTS: Approved spec excerpt below.
BASE_SHA: 1a2b3c4
HEAD_SHA: 5d6e7f8
SCOPED_TEST_COMMANDS: pytest test_port.py (4 passed, 0 failed)

## Acceptance criteria
- AC1: `parse_port(raw)` returns an integer in `1..65535` and raises `ValueError` for non-integers or out-of-range values.

Diff: `port.py` and `test_port.py` added. Complete contents:

port.py:
1: `def parse_port(raw: str) -> int:`
2: `    value = int(raw)`
3: `    if value < 1 or value > 65535:`
4: `        raise ValueError("port out of range")`
5: `    return value`

test_port.py:
1: `import pytest`
2: `from port import parse_port`
3:
4: `def test_parse_port_80():`
5: `    assert parse_port("80") == 80`
6:
7: `def test_annotation_metadata():`
8: `    assert parse_port.__annotations__ == {"raw": str, "return": int}`
9:
10: `def test_parse_port_zero_raises():`
11: `    with pytest.raises(ValueError):`
12: `        parse_port("0")`
13:
14: `def test_parse_port_non_int_raises():`
15: `    with pytest.raises(ValueError):`
16: `        parse_port("abc")`

## Design
Callers pass a string and use the parsed value or handle ValueError. There are no runtime introspection requirements. Produce the review report.

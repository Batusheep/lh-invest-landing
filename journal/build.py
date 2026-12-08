"""Validate journal entries and produce a file:// compatible HTML page."""
import json
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parent
entries = json.loads((root / "entries.json").read_text(encoding="utf-8"))
assert isinstance(entries, list), "Expected an array"
ids = set()
for entry in entries:
    for key in ("id", "date", "page", "section", "summary"):
        assert isinstance(entry[key], str) and entry[key].strip(), key
    assert date.fromisoformat(entry["date"]).isoformat() == entry["date"]
    assert entry["id"] not in ids, "Duplicate id"
    ids.add(entry["id"])
    assert type(entry["order"]) is int and entry["order"] > 0
assert len({(e["date"], e["order"]) for e in entries}) == len(entries), "Duplicate daily order"
data = json.dumps(entries, ensure_ascii=False).replace("<", "\\u003c")
template = (root / "template.html").read_text(encoding="utf-8")
assert template.count("<!--ENTRIES-->") == 1
output = root / "index.html"
output.write_text(template.replace("<!--ENTRIES-->", data), encoding="utf-8")
print(f"Journal: {len(entries)} entries")

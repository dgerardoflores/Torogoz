#!/usr/bin/env python3
"""Generate compact runtime data from the auditable territorial source files."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "src/assets/json"


def generate():
    current = json.loads((ROOT / "territory.json").read_text(encoding="utf-8"))
    legacy = json.loads((ROOT / "elsalvador.json").read_text(encoding="utf-8"))
    old = {d["id"]: d for d in legacy}
    departments, territory = [], []
    for d in current:
        previous = old[d["id"]]
        meta = {key: d[key] for key in ("id", "name", "departmentalCapital", "ISO", "expansion")}
        assert all(previous[key] == value for key, value in meta.items())
        departments.append(meta)
        cities = {c["id"]: c for c in previous["cities"]}
        assert list(cities) == sorted(cities)
        seen = set()
        municipalities = []
        for m in d["municipalities"]:
            assert m["id"] == d["id"] + "-" + m["code"] and m["departmentId"] == d["id"]
            districts = []
            for x in m["districts"]:
                assert x["id"] == m["id"] + "-" + x["code"]
                assert x["municipalityId"] == m["id"] and x["departmentId"] == d["id"]
                assert x["legacyId"] == d["id"] + x["code"]
                city = cities[x["legacyId"]]
                assert city["name"] == x["name"]
                seen.add(x["legacyId"])
                districts.append([x["code"], x["name"], city["cantons"], city["postalCode"]])
            municipalities.append([m["code"], m["name"], districts])
        assert seen == set(cities)
        territory.append([d["id"], municipalities])
    return {"departments-packed.json": departments, "territory-packed.json": territory}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for name, value in generate().items():
        text = json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n"
        path = ROOT / name
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != text:
                raise SystemExit("Out of date: " + str(path))
        else:
            path.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()

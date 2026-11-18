"""Phase 1: pull the rows we need out of the two Global Energy Monitor files.

Inputs (downloaded by hand from globalenergymonitor.org, free):
  sources/gem/Global-Coal-Plant-Tracker-July-2026.xlsx            (in git)
  sources/gem/Global-Energy-Ownership-Tracker-November-2026-V1.xlsx (64 MB, not in git)
Outputs in data/reference/gem/:
  ownership_coal_units_two_companies.csv  every coal unit linked to either company, with the ownership path
  owner_entities.json                     Chinese names of the companies that own those units
The ownership file is only needed to re-create these two outputs.
"""
import csv, json, os, re
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "sources", "gem", "Global-Energy-Ownership-Tracker-November-2026-V1.xlsx")
OUT = os.path.join(ROOT, "data", "reference", "gem")
PARENTS = r"Huaneng Power International|China Resources Power Holdings"


def main():
    os.makedirs(OUT, exist_ok=True)
    wb = openpyxl.load_workbook(SRC, read_only=True)
    it = wb["Coal Plant Ownership"].iter_rows(values_only=True)
    hdr = [str(h) for h in next(it)]
    keep = [r for r in it if re.search(PARENTS, str(r[1] or ""))]
    with open(os.path.join(OUT, "ownership_coal_units_two_companies.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(hdr); w.writerows(keep)
    k = hdr.index([h for h in hdr if h.startswith("Immediate Project Owner GEM")][0])
    ids = {r[k] for r in keep}
    it = wb["All Entities"].iter_rows(values_only=True); next(it)
    ent = {r[0]: {"name": r[2], "full": r[1], "local": r[3]} for r in it if r[0] in ids}
    json.dump({"ent": ent, "uid2eid": {r[hdr.index("GEM unit ID")]: r[k] for r in keep}},
              open(os.path.join(OUT, "owner_entities.json"), "w"), ensure_ascii=False)
    print("ownership rows", len(keep), "| owner companies", len(ent))


if __name__ == "__main__":
    main()

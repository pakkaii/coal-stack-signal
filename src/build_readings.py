#!/usr/bin/env python
"""Phase 3: turn the saved Gansu month-pages into readings.csv, one row per stack and hour.

The platform publishes one row per monitoring point, hour and pollutant (SO2, NOx, particulate); each of those
rows repeats the flue-gas state for the hour (flow, oxygen, temperature, moisture). This script joins the three
pollutant rows of a stack-hour into one line. Nothing is filled in, corrected or dropped: a value the platform
left empty stays empty, and stack-hours whose three rows disagree on flow or oxygen are counted and reported.

  python src/build_readings.py
"""
import collections
import csv
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import readings_file  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
from collect_gansu import MANIFEST, PLANTS, BASE  # noqa: E402

POLLUTANT = {"二氧化硫": "so2", "氮氧化物": "nox", "烟尘": "pm", "颗粒物": "pm"}
HEADER = ["company", "plant", "plant_cn", "stack_id", "stack_name_cn", "stack_name_en", "timestamp_china",
          "so2_raw_mg_m3", "so2_corrected_mg_m3", "so2_limit_mg_m3",
          "nox_raw_mg_m3", "nox_corrected_mg_m3", "nox_limit_mg_m3",
          "pm_raw_mg_m3", "pm_corrected_mg_m3", "pm_limit_mg_m3",
          "flue_gas_flow", "oxygen_pct", "temperature_c", "moisture_pct",
          "exceeded", "remark", "published_at", "source", "raw_files"]


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    pages = [json.loads(l) for l in open(MANIFEST, encoding="utf-8") if l.strip()]
    seen_ids = set()
    hours = collections.OrderedDict()   # (plant, point, ts) -> dict
    dup = unknown = disagree = 0
    for pg in sorted(pages, key=lambda p: (p["plant"], p["year"], p["month"], p["page"])):
        plant = PLANTS[pg["plant"]]
        rows = json.load(open(os.path.join(ROOT, pg["saved_as"]), encoding="utf-8")).get("rows") or []
        for r in rows:
            if r["ID"] in seen_ids:
                dup += 1
                continue
            seen_ids.add(r["ID"])
            pol = POLLUTANT.get((r.get("ZBMC") or "").strip())
            if not pol:
                unknown += 1
                continue
            point = (r.get("JCDMC") or "").strip()
            n = re.search(r"(\d+)\s*$", point)
            key = (pg["plant"], point, r["JCRQ"])
            h = hours.get(key)
            if h is None:
                h = hours[key] = {
                    "company": plant["company"], "plant": plant["plant_en"], "plant_cn": plant["plant_cn"],
                    "stack_id": f"{pg['plant']}:{n.group(1) if n else point}",
                    "stack_name_cn": point,
                    "stack_name_en": f"waste gas monitoring point {n.group(1)}" if n else point,
                    "timestamp_china": r["JCRQ"][:16],
                    "flue_gas_flow": r.get("LIULIANG") or "", "oxygen_pct": r.get("HANYANGLIANG") or "",
                    "temperature_c": r.get("WENDU") or "", "moisture_pct": r.get("SHIDU") or "",
                    "exceeded": [], "remark": [], "published_at": r.get("SJFBRQ") or "",
                    "source": BASE + f"publishEnterpriseInfo.action?back=list&ID={pg['enterprise_id']}&type=30",
                    "raw_files": set(), "_bad": False,
                }
            else:
                same = all((r.get(src) or "") == h[dst] for src, dst in
                           (("LIULIANG", "flue_gas_flow"), ("HANYANGLIANG", "oxygen_pct")))
                if not same and not h["_bad"]:
                    h["_bad"] = True
                    disagree += 1
            h[f"{pol}_raw_mg_m3"] = r.get("SCND") or ""
            h[f"{pol}_corrected_mg_m3"] = r.get("ZSND") or ""
            h[f"{pol}_limit_mg_m3"] = r.get("XZXZ") or ""
            if (r.get("SFCB") or "") == "是":
                h["exceeded"].append(pol)
            if r.get("WJCYY"):
                h["remark"].append(r["WJCYY"].strip())
            h["raw_files"].add(pg["saved_as"])
    out = os.path.join(ROOT, "readings.csv")
    with open(out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=HEADER, extrasaction="ignore")
        w.writeheader()
        for key in sorted(hours, key=lambda k: (k[0], k[2], k[1])):
            h = hours[key]
            h["exceeded"] = " ".join(sorted(set(h["exceeded"])))
            h["remark"] = " | ".join(sorted(set(h["remark"])))
            h["raw_files"] = " ".join(sorted(h["raw_files"]))
            w.writerow(h)
    ts = sorted(k[2] for k in hours)
    readings_file.write_gz(out)                    # the copy kept in git (readings.csv itself is over GitHub's limit)
    print(f"wrote readings.csv and readings.csv.gz: {len(hours)} stack-hours from {len(seen_ids)} platform rows in {len(pages)} saved pages")
    print(f"  period {ts[0]} .. {ts[-1]}; duplicate rows skipped {dup}; unrecognised pollutant rows {unknown}; "
          f"stack-hours whose rows disagree on flow or oxygen {disagree}")


if __name__ == "__main__":
    main()

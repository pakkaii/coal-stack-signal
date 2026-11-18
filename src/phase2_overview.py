#!/usr/bin/env python
"""Print a compact overview of the Phase 2 platform records saved under data/raw/platforms/<tag>/phase2/.

Uses final_record.json if present, else the checked record (verify_record.json), else the first record.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, "data", "raw", "platforms")


def load(tag):
    d = os.path.join(BASE, tag, "phase2")
    for name, key in (("final_record.json", None), ("verify_record.json", "corrected"), ("find_record.json", None)):
        p = os.path.join(d, name)
        if os.path.exists(p):
            rec = json.load(open(p, encoding="utf-8"))
            extra = rec if key else {}
            return (rec[key] if key else rec), name, extra
    return None, None, {}


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    full = "--full" in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    for tag in sorted(os.listdir(BASE)):
        if only and tag not in only:
            continue
        rec, name, extra = load(tag)
        if not rec or "platforms" not in rec:
            print(f"=== {tag}: no province record ({name})")
            continue
        print(f"=== {tag} [{name}]: usable={rec.get('usable_for_collection')} "
              f"followup={extra.get('worth_followup')} breaches={len(extra.get('rule_breaches', []))}")
        for p in rec["platforms"]:
            print(f"   [{p['kind'][:10]:10}] {p['url'][:62]:62} loads={p['loads']:10} barrier={p['access_barrier']:18} "
                  f"flow={p['flue_gas_flow']:7} o2={p['oxygen']:7} hist={p['history_earliest_confirmed'][:28]}")
            if full:
                for k in ("name_cn", "name_en", "load_detail", "barrier_detail", "fields_detail", "time_resolution",
                          "history_detail", "request_recipe", "requests_per_plant_month"):
                    if p.get(k):
                        print(f"        {k}: {p[k]}")
        if extra.get("rule_breaches"):
            print("   BREACHES:", extra["rule_breaches"])
        if full:
            print("   SUMMARY:", rec.get("summary_plain_english"))
            for pl in rec.get("plants_checked", []):
                print(f"   plant: {pl['company'][:22]} | {pl['plant_en'][:40]} | found={pl['found']} | "
                      f"{pl.get('platform_enterprise_name', '')} | stacks={pl.get('stacks_listed', '')[:60]} | hourly={pl.get('hourly_data_seen')}")
            if extra.get("followup_tasks"):
                print("   FOLLOWUP:", extra["followup_tasks"])
            print("   OPEN:", rec.get("open_questions"))


if __name__ == "__main__":
    main()

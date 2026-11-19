#!/usr/bin/env python
"""Turn the saved Hunan, Hubei and Shanghai responses into tables. Offline: sends nothing.

  data/readings/readings_hunan.csv         one row per boiler and hour
  data/readings/readings_hubei_daily.csv   one row per stack and day (the site gives daily means only)
  data/readings/readings_shanghai.csv      one row per plant, outlet, hour and item (the site gives a few items per hour)

Hunan: each saved response is decoded with the key that the site's own public script carries
(data/raw/platforms/hunan/phase2/hunan_decode.py and the saved copy of that script). The site publishes no
flow or oxygen figure for power plants, so two columns are WORKED OUT, not published:
  flow_derived_m3h   = mass emitted in the hour (kg) x 1,000,000 / measured concentration (mg/m3); the median of
                       the values from SO2, NOx and dust, with the spread between them kept beside it
  oxygen_derived_pct = 21 - 15 x measured / oxygen-corrected concentration (6% reference oxygen), median likewise

  python src/build_readings_others.py
"""
import csv
import importlib.util
import json
import os
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAT = os.path.join(ROOT, "data", "raw", "platforms")
OUT = os.path.join(ROOT, "data", "readings")
POLL = {"001": "pm", "002": "so2", "003": "nox"}
HUBEI_PARAMS = {"a00000": "flow_m3s", "a19001": "oxygen_pct", "a01012": "temperature_c", "a01014": "moisture_pct",
                "a01011": "velocity_ms", "a01013": "pressure_kpa", "a21026": "so2", "a21002": "nox", "a34013": "pm"}


def manifest(path):
    if not os.path.exists(path):
        return []
    return [json.loads(l) for l in open(path, encoding="utf-8") if l.strip()]


def num(x):
    try:
        v = float(x)
        return v if v == v else None
    except (TypeError, ValueError):
        return None


def write(name, header, rows):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, name)
    with open(p, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(f"wrote {os.path.relpath(p, ROOT)}: {len(rows)} rows")


def hunan():
    man = manifest(os.path.join(PLAT, "hunan", "hourly", "manifest.jsonl"))
    if not man:
        return
    spec = importlib.util.spec_from_file_location("hunan_decode", os.path.join(PLAT, "hunan", "phase2", "hunan_decode.py"))
    hd = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(hd)
    n, d = hd.load_key(os.path.join(PLAT, "hunan", "phase2", "004_55fb82ba.js"))
    rows, seen = [], set()
    for m in man:
        dec = hd.decode(os.path.join(ROOT, m["file"]), n, d)
        data = dec.get("data") or {}
        recs = data.get("records") or data.get("list") or data.get("rows") or (data if isinstance(data, list) else [])
        for r in recs:
            ts = str(r.get("dataTime", ""))
            key = (m["mp_id"], ts)
            if key in seen or not ts:
                continue
            seen.add(key)
            flows, o2s, vals = [], [], []
            for code, name in POLL.items():
                raw, zs, kg = num(r.get(f"avg_value_{code}")), num(r.get(f"avg_zs_{code}")), num(r.get(f"cou_value_{code}"))
                vals += [r.get(f"avg_value_{code}", ""), r.get(f"avg_zs_{code}", ""), r.get(f"cou_value_{code}", ""),
                         r.get(f"outlet_standard_{code}", "")]
                if raw and kg is not None and raw > 0 and kg > 0:
                    flows.append(kg * 1e6 / raw)
                if raw and zs and raw > 0 and zs > 0:
                    o2s.append(21 - 15 * raw / zs)
            flow = statistics.median(flows) if flows else None
            spread = (max(flows) / min(flows) - 1) * 100 if len(flows) >= 2 and min(flows) > 0 else None
            flags = "; ".join(sorted({str(r.get(k)) for k in r if k.startswith(("zd_flag_", "rg_flag_")) and r.get(k)}))
            work = "; ".join(str(r.get(k)) for k in ("zd_workcordSc", "rg_workcordSc", "workcordNh") if r.get(k))
            rows.append([m["company"], m["plant_en"], m["enterprise_cn"], f"{m['plant']}:{m['boiler']}", f"{m['boiler']}号炉",
                         f"boiler {m['boiler']}", (ts + ":00") if len(ts) == 13 else ts] + vals
                        + ["" if flow is None else f"{flow:.0f}", len(flows), "" if spread is None else f"{spread:.1f}",
                           "" if not o2s else f"{statistics.median(o2s):.2f}", flags, work, m["fetched"], m["file"]])
    rows.sort(key=lambda r: (r[3], r[6]))
    hdr = ["company", "plant", "enterprise_cn", "stack_id", "stack_name_cn", "stack_name_en", "timestamp_china"]
    for name in POLL.values():
        hdr += [f"{name}_raw_mg_m3", f"{name}_corrected_mg_m3", f"{name}_emitted_kg", f"{name}_limit_mg_m3"]
    hdr += ["flow_derived_m3h", "flow_derived_from_n_pollutants", "flow_derived_spread_pct", "oxygen_derived_pct",
            "equipment_flags", "operating_flags", "fetched_at", "raw_file"]
    write("readings_hunan.csv", hdr, rows)


def hubei():
    rows, seen = [], set()
    for m in manifest(os.path.join(PLAT, "hubei", "daily", "manifest.jsonl")):
        j = json.load(open(os.path.join(ROOT, m["file"]), encoding="utf-8"))
        d = j.get("data") or {}
        if not isinstance(d, dict) or not d.get("list"):
            continue
        key = (m["station_id"], d.get("dataTime"))
        if key in seen:
            continue
        seen.add(key)
        v = {}
        for x in d["list"]:
            name = HUBEI_PARAMS.get(x.get("paramCode"))
            if not name:
                continue
            if name in ("so2", "nox", "pm"):
                v[name + "_raw_mg_m3"], v[name + "_corrected_mg_m3"] = x.get("dataAvgValue", ""), x.get("dataZsavgValue", "")
            else:
                v[name] = x.get("dataAvgValue", "")
            if name == "flow_m3s":
                v["flow_day_total_m3"] = x.get("dataCouValue", "")
        cols = ["flow_m3s", "flow_day_total_m3", "oxygen_pct", "temperature_c", "moisture_pct", "velocity_ms", "pressure_kpa",
                "so2_raw_mg_m3", "so2_corrected_mg_m3", "nox_raw_mg_m3", "nox_corrected_mg_m3", "pm_raw_mg_m3", "pm_corrected_mg_m3"]
        rows.append([m["company"], m["plant_en"], m["enterprise_cn"], f"{m['plant']}:{m['station_id']}", m["point_cn"],
                     m.get("online_flag", ""), d.get("dataTime")] + [v.get(c, "") for c in cols] + [m["fetched"], m["file"]])
    rows.sort(key=lambda r: (r[3], r[6]))
    write("readings_hubei_daily.csv",
          ["company", "plant", "enterprise_cn", "stack_id", "stack_name_cn", "platform_online_flag", "date_china", "flow_m3s",
           "flow_day_total_m3", "oxygen_pct", "temperature_c", "moisture_pct", "velocity_ms", "pressure_kpa", "so2_raw_mg_m3",
           "so2_corrected_mg_m3", "nox_raw_mg_m3", "nox_corrected_mg_m3", "pm_raw_mg_m3", "pm_corrected_mg_m3", "fetched_at",
           "raw_file"], rows)


def shanghai():
    import datetime
    rows, seen = [], set()
    for m in manifest(os.path.join(PLAT, "shanghai", "hourly", "manifest.jsonl")):
        j = json.load(open(os.path.join(ROOT, m["file"]), encoding="utf-8"))
        for r in j.get("rows") or []:
            ts = r.get("TSTAMP")
            if isinstance(ts, (int, float)):
                ts = (datetime.datetime(1970, 1, 1) + datetime.timedelta(milliseconds=ts, hours=8)).strftime("%Y-%m-%d %H:%M")
            key = (m["pscode"], r.get("OUTPUTNAME"), ts, r.get("FACTORNAME"), r.get("VALUETYPE"))
            if key in seen:
                continue
            seen.add(key)
            rows.append([m["company"], m["plant_en"], m["enterprise_cn"], m["plant"], r.get("OUTPUTNAME", ""), ts,
                         r.get("FACTORNAME", ""), r.get("POLLUTANTCODE", ""), r.get("VALUETYPE", ""), r.get("POLLUTANTVALUE", ""),
                         r.get("UNIT", ""), r.get("UNIT_COU", ""), r.get("FLAG", ""), r.get("BZ", ""), m["fetched"], m["file"]])
    rows.sort(key=lambda r: (r[3], r[4], r[5], r[6]))
    write("readings_shanghai.csv",
          ["company", "plant", "enterprise_cn", "plant_id", "outlet_name_cn", "timestamp_china", "item_cn", "item_code",
           "value_type", "value", "unit", "unit_total", "flag_cn", "remark_cn", "fetched_at", "raw_file"], rows)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    hunan()
    hubei()
    shanghai()

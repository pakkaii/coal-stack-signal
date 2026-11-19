#!/usr/bin/env python
"""Phase 6: open the hold-out and run the test exactly as rules.md fixes it. RUN ONLY AFTER rules.md IS COMMITTED.

Hold-out quarters: 2026 Q2 and 2026 Q3, Huaneng's coal-fired electricity sold in Gansu (100 million kWh).
Nothing here is fitted or tuned: the coefficients, the stack sets and the missing-day treatment are the ones
frozen in rules.md, and the script stops if it cannot reproduce the frozen estimates from the stack readings.

Steps
  1. Read the two hold-out releases (first half 2026; first three quarters 2026). The first is downloaded
     once from hkexnews.hk if it is not on disk (one request, 2 to 5 second pause).
  2. Rebuild the index with the Phase 4 code and check the frozen estimates.
  3. Estimates "as of the day before the release": only rows the platform had published by then.
  4. Two simple forecasts, errors, days from period end to release, lead of the index over the release.
  5. Revenue: estimated volume x the tariff in the previous release, against published volume x the tariff
     in the quarter's own release; the error is split into a volume part and a price part.

  python src/run_holdout_test.py     # writes data/company/holdout/huaneng_gansu_coal_holdout.csv,
                                     #        data/index/phase6_holdout_test.csv, phase6_revenue.csv
"""
import csv
import datetime
import os
import random
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import build_plant_index as bp          # noqa: E402
import build_rule as br                 # noqa: E402
from build_company_figures import gansu_rows, UA   # noqa: E402

HOLD_DIR = os.path.join(ROOT, "sources", "company_filings", "holdout")
COEF = {"all_six_stacks": 0.4095, "stacks_1_2_5": 0.4366}        # rules.md, not refitted
FROZEN = {"2026 Q2": {"all_six_stacks": 16.95, "stacks_1_2_5": 16.30},
          "2026 Q3": {"all_six_stacks": 26.16, "stacks_1_2_5": 30.53}}
FROZEN_ALT = {"2026 Q3": {"block_last_7_days": 25.66, "block_straight_line": 25.04}}
MIN_COUNTED_DAYS = 78
RELEASES = {
    "2026 Q2": {"file": "2026071501139.pdf", "published": "2026-07-15 19:33", "period_end": "2026-06-30",
                "tariff_covers": "first half of 2026",
                "url": "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0715/2026071501139.pdf"},
    "2026 Q3": {"file": "902_2026Q3_electricity_sold_UNREAD.pdf", "published": "2026-10-14 18:07",
                "period_end": "2026-09-30", "tariff_covers": "first three quarters of 2026",
                "url": "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/1014/2026101400795.pdf"},
}
PRIOR = {"2026 Q1": {"sold": 29.69, "tariff": 460.73, "tariff_period": "first quarter of 2026"}}   # training release
LAST_YEAR = {"2026 Q2": 17.46, "2026 Q3": 20.77, "2025 Q1": 28.05}


def committed():
    """rules.md must be committed and unchanged before any hold-out figure is read."""
    dirty = subprocess.run(["git", "status", "--porcelain", "rules.md"], cwd=ROOT, capture_output=True, text=True).stdout
    log = subprocess.run(["git", "log", "--oneline", "-1", "--", "rules.md"], cwd=ROOT, capture_output=True, text=True).stdout
    if dirty.strip() or not log.strip():
        raise SystemExit("rules.md is not committed (or has uncommitted changes); stop")
    return log.strip()


def read_release(q):
    import logging
    import pdfplumber
    logging.disable(logging.CRITICAL)
    r = RELEASES[q]
    pdf = os.path.join(HOLD_DIR, r["file"])
    if not os.path.exists(pdf) or os.path.getsize(pdf) < 1000:
        subprocess.run(["curl", "-sS", "--max-time", "90", "-A", UA, r["url"], "-o", pdf], check=True)
        time.sleep(random.uniform(2, 5))
        print("downloaded", r["file"])
    total, coal, l1, l2 = gansu_rows(pdf)
    with pdfplumber.open(pdf) as doc:
        text = " ".join((p.extract_text() or "") for p in doc.pages[:2])
    text = re.sub(r"\s+", " ", text)
    m = re.search(r"[^.]*average settlement tariff[^.]*?RMB\s*([\d.]+) per MWh", text)
    vols = [float(x) for x in re.findall(r"([\d.]+) billion kWh", text)[:2]]      # company total: quarter, year to date
    print(q, "| Gansu line:", l1, "| coal line:", l2)
    print(q, "| tariff sentence:", m.group(0).strip() if m else "NOT FOUND", "| company totals, billion kWh:", vols)
    if len(coal) != 4 or not m or len(vols) != 2:
        raise SystemExit("unexpected layout in " + r["file"])
    return {"sold": coal[0], "yoy": coal[1], "ytd": coal[2], "ytd_yoy": coal[3], "tariff": float(m.group(1)),
            "tariff_period": r["tariff_covers"], "co_quarter": vols[0], "co_ytd": vols[1]}


def build_index(cutoff=None):
    """{(set, quarter): (counted days, days, index-days, daily dict)}; rows published after `cutoff` (a date) are dropped."""
    by, _ = bp.load()
    if cutoff is not None:
        for s in by:
            by[s] = {t: r for t, r in by[s].items() if r["published_at"][:10] <= cutoff.isoformat()}
    hours = [bp.WINDOW_START + i * bp.H for i in range(int((bp.WINDOW_END - bp.WINDOW_START) / bp.H) + 1)]
    cells = bp.classify(by, hours)
    bp.classify_runs(cells, hours, bp.stack_scales(cells))
    out = {}
    for name, stacks in br.SETS.items():
        sub = {s: c for s, c in cells.items() if s.split(":")[1] in stacks}
        _, idx = bp.to_index(bp.daily_volumes(sub, hours, "outage_zero"))
        daily = {d: x[2] for d, x in idx.items()}
        for q in RELEASES:
            dq = {d: v for d, v in daily.items() if br.qname(d) == q}
            vals = [v for v in dq.values() if v is not None]
            n = br.quarter_days(q)
            out[(name, q)] = (len(vals), n, (sum(vals) / len(vals) * n) if vals else None, dq)
    return out, by


def last_upload(by, q):
    """Latest platform upload time among the quarter's rows, and the last hour they cover."""
    pub, hour = None, None
    for s in by:
        for t, r in by[s].items():
            if br.qname(t.date()) == q and r["published_at"]:
                p = datetime.datetime.strptime(r["published_at"][:19], "%Y-%m-%d %H:%M:%S")
                pub = p if pub is None or p > pub else pub
                hour = t if hour is None or t > hour else hour
    return pub, hour


def pct(est, actual):
    return 100 * (est / actual - 1)


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print("rules.md last commit:", committed())
    full, by_all = build_index()
    for q in RELEASES:                                   # the frozen numbers must come out of the readings unchanged
        for name in COEF:
            est = COEF[name] * full[(name, q)][2]
            if abs(est - FROZEN[q][name]) > 0.006:
                raise SystemExit(f"cannot reproduce the frozen estimate for {q} {name}: {est:.3f} vs {FROZEN[q][name]}")
    print("frozen estimates reproduced from the stack readings\n")

    # ---- only now is the hold-out opened
    pub = {q: read_release(q) for q in RELEASES}
    q1 = PRIOR["2026 Q1"]
    chk = pub["2026 Q2"]["ytd"] - q1["sold"] - pub["2026 Q2"]["sold"], \
        pub["2026 Q3"]["ytd"] - pub["2026 Q2"]["ytd"] - pub["2026 Q3"]["sold"]
    print(f"\nyear-to-date checks (should be about 0): H1 - Q1 - Q2 = {chk[0]:+.2f}; 9M - H1 - Q3 = {chk[1]:+.2f}")
    os.makedirs(os.path.join(ROOT, "data", "company", "holdout"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "company", "holdout", "huaneng_gansu_coal_holdout.csv"), "w",
              encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["company", "province", "measure", "quarter", "electricity_sold_100m_kwh", "yoy_change_pct",
                    "year_to_date_100m_kwh", "company_wide_tariff_rmb_per_mwh", "tariff_covers", "published_hkt", "source_url"])
        for q, p in pub.items():
            w.writerow(["Huaneng Power International 华能国际", "Gansu 甘肃", "coal-fired electricity sold", q, p["sold"],
                        p["yoy"], p["ytd"], p["tariff"], p["tariff_period"], RELEASES[q]["published"], RELEASES[q]["url"]])

    rows, rev = [], []
    prev_sold, prev_ly = q1["sold"], LAST_YEAR["2025 Q1"]
    prev_tariff = q1
    for q, p in pub.items():
        actual = p["sold"]
        rel = datetime.datetime.strptime(RELEASES[q]["published"], "%Y-%m-%d %H:%M")
        end = datetime.date.fromisoformat(RELEASES[q]["period_end"])
        cutoff = rel.date() - datetime.timedelta(days=1)
        asof, by_cut = build_index(cutoff)
        up, hour = last_upload(by_cut, q)
        counted, n, act, _ = full[("all_six_stacks", q)]
        base1 = LAST_YEAR[q]
        base2 = LAST_YEAR[q] * prev_sold / prev_ly
        est = FROZEN[q]["all_six_stacks"]
        e = {"index_rule": est, "same_quarter_last_year": base1, "last_year_x_last_quarter_growth": base2}
        beats = abs(pct(est, actual)) < min(abs(pct(base1, actual)), abs(pct(base2, actual)))
        print(f"\n== {q}: published {actual} (year on year {p['yoy']}%), released {RELEASES[q]['published']}, "
              f"{(rel.date() - end).days} days after the period end")
        for k, v in e.items():
            print(f"   {k:34s} {v:6.2f}   error {pct(v, actual):+6.1f}%")
            rows.append([q, k, "", counted if k == "index_rule" else "", f"{v:.2f}", actual, f"{pct(v, actual):.1f}",
                         (rel.date() - end).days, "", ""])
        print(f"   index beats both simple forecasts: {'YES' if beats else 'NO'}")
        chk3 = FROZEN[q]["stacks_1_2_5"]
        print(f"   three-stack check                  {chk3:6.2f}   error {pct(chk3, actual):+6.1f}%   "
              f"(gap to main {100 * abs(chk3 / est - 1):.0f}%)")
        rows.append([q, "three_stack_check", "", full[("stacks_1_2_5", q)][0], f"{chk3:.2f}", actual, f"{pct(chk3, actual):.1f}",
                     (rel.date() - end).days, "", ""])
        for k, v in FROZEN_ALT.get(q, {}).items():
            print(f"   impaired-quarter alternative {k:22s} {v:6.2f}   error {pct(v, actual):+6.1f}%")
            rows.append([q, k, "", "", f"{v:.2f}", actual, f"{pct(v, actual):.1f}", (rel.date() - end).days, "", ""])
        for name in COEF:
            c, _, a, _ = asof[(name, q)]
            if c < MIN_COUNTED_DAYS:
                print(f"   as of {cutoff} ({name}): {c} counted days, below {MIN_COUNTED_DAYS}: not estimable")
                rows.append([q, f"as_of_day_before_release:{name}", cutoff, c, "not estimable", actual, "", (rel.date() - end).days, "", ""])
                continue
            v = COEF[name] * a
            # A lead exists only if the WHOLE quarter was on the platform by the cutoff (the definition used in training).
            complete = hour is not None and hour >= datetime.datetime.combine(end, datetime.time(23))
            lead = (rel - up).total_seconds() / 86400
            note = "" if complete else (f"quarter never complete on the platform: rows stop at {hour}; "
                                        f"no lead in the training sense (last upload was {lead:.1f} days before the release)")
            print(f"   as of {cutoff} ({name}): {c} counted days, estimate {v:.2f}, error {pct(v, actual):+.1f}%; "
                  f"last upload {up} covering up to {hour}; " + (f"lead over the release {lead:.1f} days" if complete else note))
            rows.append([q, f"as_of_day_before_release:{name}", cutoff, c, f"{v:.2f}", actual, f"{pct(v, actual):.1f}",
                         (rel.date() - end).days, up, f"{lead:.1f}" if complete else "", hour, note])
        gap = 100 * abs(chk3 / est - 1)
        flags = [f"beats both simple forecasts: {'YES' if beats else 'NO'}"]
        if q in FROZEN_ALT:
            flags.append("impaired quarter (block of more than 4 missing days)")
        if gap > 10:
            flags.append(f"three-stack check differs by {gap:.0f}% (above 10%)")
        for r in rows:
            if r[0] == q and r[1] == "index_rule":
                r += ["", "; ".join(flags)]
        # The release prints a year-to-date tariff. The quarter's own tariff is worked back from it:
        # (year-to-date tariff x year-to-date volume - previous year-to-date tariff x previous volume) / quarter volume.
        prev_ytd_vol = p["co_ytd"] - p["co_quarter"]
        q_tariff = (p["tariff"] * p["co_ytd"] - prev_tariff["tariff"] * prev_ytd_vol) / p["co_quarter"]
        est_rev = est * prev_tariff["tariff"] * 0.1
        for label, t in (("tariff printed in the quarter's own release (" + p["tariff_period"] + ")", p["tariff"]),
                         ("quarter-only tariff worked back from the year-to-date figures", q_tariff)):
            act_rev = actual * t * 0.1
            vol_part, price_part = pct(est, actual), pct(prev_tariff["tariff"], t)
            print(f"   revenue: estimate {est:.2f} x {prev_tariff['tariff']} ({prev_tariff['tariff_period']}) = RMB {est_rev:,.0f} million; "
                  f"reference {actual} x {t:.2f} = RMB {act_rev:,.0f} million [{label}]; "
                  f"error {pct(est_rev, act_rev):+.1f}% = volume {vol_part:+.1f}% and price {price_part:+.1f}%")
            rev.append([q, f"{est:.2f}", prev_tariff["tariff"], prev_tariff["tariff_period"], f"{est_rev:.0f}", actual, f"{t:.2f}",
                        label, f"{act_rev:.0f}", f"{pct(est_rev, act_rev):.1f}", f"{vol_part:.1f}", f"{price_part:.1f}"])
        prev_sold, prev_ly, prev_tariff = actual, LAST_YEAR[q], p

    bp.OUT = os.path.join(ROOT, "data", "index")
    print("\nwrote", bp.write("phase6_holdout_test.csv",
                              ["quarter", "method", "rows_published_by", "counted_days", "estimate_100m_kwh", "published_100m_kwh",
                               "error_pct", "days_period_end_to_release", "last_platform_upload", "lead_days_over_release",
                               "rows_cover_up_to", "note"], [r + [""] * (12 - len(r)) for r in rows]))
    print("wrote", bp.write("phase6_revenue.csv",
                            ["quarter", "estimated_volume_100m_kwh", "tariff_used_rmb_per_mwh", "tariff_used_covers",
                             "estimated_revenue_rmb_million", "published_volume_100m_kwh", "reference_tariff_rmb_per_mwh",
                             "reference_tariff_is", "reference_revenue_rmb_million", "revenue_error_pct", "volume_error_pct",
                             "price_error_pct"], rev))


if __name__ == "__main__":
    main()

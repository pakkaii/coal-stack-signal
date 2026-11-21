#!/usr/bin/env python
"""Backward test of the second rule (rules2_backtest.md), part 1 of 2: everything that comes from the stack readings.

Run and commit this BEFORE any release in sources/company_filings/huaneng_backtest_unread/ is opened.
It reads no company figure. For each quarter 2019 Q1 to 2023 Q4 it fixes:

  - the headline estimate and the trailing-90 side check, exactly as
    `python src/rule2_estimate.py 2026-10-31 2019-01-01` prints them (checked against
    data/index/rules2_backtest_estimates.txt);
  - the quarter's status: "not estimable" (fewer than 78 counted days), "impaired" (a block of more than
    4 missing days in a row) or "clean";
  - for impaired quarters, the two alternatives of rules2.md point 3 (block filled with the mean of the last
    7 counted days before it; block filled by a straight line from that mean to the mean of the first 7
    counted days after it);
  - the estimate from the rows the platform had published by the day before the company's release
    (rules2.md point 6), using each row's published_at time, and whether the whole quarter was there by then.

Release dates come from the file names and the Hong Kong exchange title list, not from the releases.

  python src/backtest_freeze.py     # writes data/index/rules2_backtest_frozen.csv
"""
import csv
import datetime
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import build_plant_index as bp   # noqa: E402
import build_rule as br          # noqa: E402
import rule2_estimate as r2      # noqa: E402

START = datetime.date(2019, 1, 1)
END = datetime.date(2026, 10, 31)                 # the window rules2_backtest.md fixes for the headline
QUARTERS = [f"{y} Q{k}" for y in range(2019, 2024) for k in range(1, 5)]
MAX_GAP = 4                                       # more than 4 missing days in a row: impaired
OUT = os.path.join(ROOT, "data", "index", "rules2_backtest_frozen.csv")

# The release that reports each quarter, and when it was published (Hong Kong time). From the file names and
# sources/company_filings/huaneng_backtest_unread/index.json (titles and times only); 2023 Q4 from
# data/company/huaneng_gansu_coal_quarterly.csv (published_hkt column).
RELEASES = {
    "2019 Q1": ("ltn20190416779.pdf", "2019-04-16"), "2019 Q2": ("ltn20190716365.pdf", "2019-07-16"),
    "2019 Q3": ("2019101600348.pdf", "2019-10-16"), "2019 Q4": ("2020011500820.pdf", "2020-01-15"),
    "2020 Q1": ("2020041501231.pdf", "2020-04-15"), "2020 Q2": ("2020071401242.pdf", "2020-07-14"),
    "2020 Q3": ("2020101900962.pdf", "2020-10-19"), "2020 Q4": ("2021011501191.pdf", "2021-01-15"),
    "2021 Q1": ("2021041501238.pdf", "2021-04-15"), "2021 Q2": ("2021071201044.pdf", "2021-07-12"),
    "2021 Q3": ("2021101800813.pdf", "2021-10-18"), "2021 Q4": ("2022011400879.pdf", "2022-01-14"),
    "2022 Q1": ("2022041401615.pdf", "2022-04-14"), "2022 Q2": ("2022071501440.pdf", "2022-07-15"),
    "2022 Q3": ("2022101700855.pdf", "2022-10-17"), "2022 Q4": ("2023011600837.pdf", "2023-01-16"),
    "2023 Q1": ("2023041401142.pdf", "2023-04-14"), "2023 Q2": ("2023071401080.pdf", "2023-07-14"),
    "2023 Q3": ("2023101600851.pdf", "2023-10-16"), "2023 Q4": ("January 2024 release, read in Phase 5 (A97)", "2024-01-15"),
}


def q_bounds(q):
    y, k = int(q[:4]), int(q[-1])
    first = datetime.date(y, 3 * k - 2, 1)
    last = datetime.date(y + (k == 4), (3 * k) % 12 + 1, 1) - datetime.timedelta(days=1)
    return first, last


def days_of(q):
    first, last = q_bounds(q)
    return [first + datetime.timedelta(days=i) for i in range((last - first).days + 1)]


def runs_missing(q, counted):
    """Blocks of consecutive missing days in the quarter: [(first day, last day), ...]."""
    out, cur = [], None
    for d in days_of(q):
        if d not in counted:
            cur = [d, d] if cur is None else [cur[0], d]
        elif cur:
            out.append(tuple(cur))
            cur = None
    if cur:
        out.append(tuple(cur))
    return out


def alternatives(q, daily_all, blocks):
    """rules2.md point 3, applied to daily load-GWh; other missing days take the mean of the counted days."""
    qd = {d: v for d, v in daily_all.items() if br.qname(d) == q}
    before_days = sorted(d for d in daily_all)
    res = {}
    for name in ("last7", "line"):
        filled = dict(qd)
        uses_later = False
        for b0, b1 in blocks:
            if (b1 - b0).days + 1 <= MAX_GAP:
                continue
            prev = [daily_all[d] for d in before_days if d < b0][-7:]
            nxt_days = [d for d in before_days if d > b1][:7]
            nxt = [daily_all[d] for d in nxt_days]
            m0 = sum(prev) / len(prev) if prev else (sum(nxt) / len(nxt))
            m1 = sum(nxt) / len(nxt) if nxt else m0
            if name == "line" and any(d > q_bounds(q)[1] for d in nxt_days):
                uses_later = True
            n = (b1 - b0).days + 1
            for i in range(n):
                d = b0 + datetime.timedelta(days=i)
                filled[d] = m0 if name == "last7" else m0 + (m1 - m0) * (i + 1) / (n + 1)
        mean = sum(qd.values()) / len(qd)          # other missing days: the mean of the counted days (point 3)
        total = sum(filled.get(d, mean) for d in days_of(q))
        res[name] = (r2.COEF * total, uses_later and name == "line")
    return res


def as_of(q, cutoff):
    """Estimate from the rows published by `cutoff` (a date), window ending on the quarter's last day."""
    real_load = bp.load

    def load_cut():
        by, meta = real_load()
        for s in by:
            by[s] = {t: r for t, r in by[s].items() if r["published_at"] and r["published_at"][:10] <= cutoff.isoformat()}
        return by, meta

    bp.load = load_cut
    try:
        f, _ = r2.features(q_bounds(q)[1], START)
        by, _ = load_cut()
    finally:
        bp.load = real_load
    full_by, _ = real_load()
    in_q = lambda b: sum(1 for s in b for t in b[s] if br.qname(t.date()) == q)
    last_hour = max((t for s in by for t in by[s] if br.qname(t.date()) == q), default=None)
    # complete only if every stack-row of the quarter that exists today had been published by the cutoff
    complete = in_q(by) == in_q(full_by) > 0
    return f.get(q), last_hour, complete, in_q(by), in_q(full_by)


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    full, _ = r2.features(END, START)
    daily_all = {}
    for q, d in full.items():
        daily_all.update(d.get("load_gwh_daily", {}))

    rows = []
    for q in QUARTERS:
        d = full.get(q, {"days": br.quarter_days(q), "counted": 0})
        counted = set(d.get("load_gwh_daily", {}))
        blocks = runs_missing(q, counted)
        longest = max(((b1 - b0).days + 1 for b0, b1 in blocks), default=0)
        if d["counted"] < r2.MIN_COUNTED_DAYS:
            status = "not estimable"
        elif longest > MAX_GAP:
            status = "impaired"
        else:
            status = "clean"
        est = r2.COEF * d["load_gwh"] if d.get("load_gwh") and status != "not estimable" else None
        trl = r2.COEF * d["load_gwh_trailing"] if d.get("load_gwh_trailing") and status != "not estimable" else None
        alt = alternatives(q, daily_all, blocks) if status == "impaired" else {}
        file, rel = RELEASES[q]
        cutoff = datetime.date.fromisoformat(rel) - datetime.timedelta(days=1)
        a, last_hour, complete, rows_cut, rows_all = as_of(q, cutoff)
        a_ok = a is not None and a.get("counted", 0) >= r2.MIN_COUNTED_DAYS
        a_blocks = runs_missing(q, set(a.get("load_gwh_daily", {})) if a else set())
        a_longest = max(((b1 - b0).days + 1 for b0, b1 in a_blocks), default=0)
        a_status = "not estimable" if not a_ok else ("impaired" if a_longest > MAX_GAP else "clean")
        rows.append({
            "quarter": q, "days": d["days"], "counted_days": d["counted"], "longest_missing_block_days": longest,
            "missing_blocks_over_4": "; ".join(f"{b0}..{b1}" for b0, b1 in blocks if (b1 - b0).days + 1 > MAX_GAP),
            "status": status,
            "load_gwh": f"{d['load_gwh']:.1f}" if d.get("load_gwh") else "",
            "estimate": f"{est:.2f}" if est else "",
            "trailing90_estimate": f"{trl:.2f}" if trl else "",
            "trailing90_gap_pct": f"{100 * (trl / est - 1):+.1f}" if est and trl else "",
            "impaired_alt_last7": f"{alt['last7'][0]:.2f}" if alt else "",
            "impaired_alt_line": f"{alt['line'][0]:.2f}" if alt else "",
            "impaired_alt_line_uses_later_readings": ("yes" if alt["line"][1] else "no") if alt else "",
            "release_file": file, "release_date": rel, "as_of_cutoff": cutoff.isoformat(),
            "as_of_counted_days": a.get("counted", 0) if a else 0,
            "as_of_longest_missing_block_days": a_longest, "as_of_status": a_status,
            "as_of_stack_rows_published": f"{rows_cut} of {rows_all}",
            "as_of_estimate": f"{r2.COEF * a['load_gwh']:.2f}" if a_ok else "not estimable",
            "as_of_trailing90": f"{r2.COEF * a['load_gwh_trailing']:.2f}" if a_ok else "",
            "as_of_last_hour_on_platform": last_hour.strftime("%Y-%m-%d %H:%M") if last_hour else "",
            "as_of_quarter_complete": "yes" if complete else "no",
        })
        r = rows[-1]
        print(f"{q}  {status:13s} counted {r['counted_days']:>2}/{r['days']}  longest gap {longest:>2}  "
              f"estimate {r['estimate']:>6}  trailing {r['trailing90_estimate']:>6}  "
              f"as of {cutoff}: {r['as_of_estimate']:>13} {a_status:13s} ({r['as_of_counted_days']} days, "
              f"rows {rows_cut}/{rows_all}, complete {r['as_of_quarter_complete']})"
              + (f"  alts {r['impaired_alt_last7']} / {r['impaired_alt_line']}" if alt else ""))

    # the headline must match the committed estimates file exactly
    saved = {}
    for line in open(os.path.join(ROOT, "data", "index", "rules2_backtest_estimates.txt"), encoding="utf-8-sig"):
        p = line.split()
        if len(p) >= 8 and p[1].startswith("Q") and p[6] != "not":
            saved[f"{p[0]} {p[1]}"] = (p[6], p[7])
    for r in rows:
        if r["estimate"] and saved.get(r["quarter"]) != (r["estimate"], r["trailing90_estimate"]):
            raise SystemExit(f"{r['quarter']}: {r['estimate']}/{r['trailing90_estimate']} differs from the estimates file {saved.get(r['quarter'])}")
    print("headline and side check match data/index/rules2_backtest_estimates.txt for every estimable quarter")

    with open(OUT, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    print("wrote", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()

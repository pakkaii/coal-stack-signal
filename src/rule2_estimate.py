#!/usr/bin/env python
"""The second rule (rules2.md), frozen on 19 November 2026 for quarters from 2026 Q4 onward.

    estimate (100 million kWh) = 0.008398 x load-GWh

load-GWh for a quarter: for every hour and stack, flow at 6% oxygen (Phase 4 cleaning, shut-down hours = 0)
divided by that stack's full-load level, capped at 1.05, times the unit's MW; summed over the six stacks for
hours when all six are usable; day = mean of those hours x 24 (20 hours needed); quarter = mean of counted
days x days in the quarter. A stack's full-load level is the 98th percentile of its running hours in the same
calendar quarter (running = above 20% of the stack's fixed training scale; 200 running hours needed, otherwise
the previous quarter's level). Side check: the same with a level from the trailing 90 days.

Everything below is fixed. Nothing is fitted when this runs.

  python src/rule2_estimate.py                 # all quarters in the collected window
  python src/rule2_estimate.py 2026-12-31      # extend the window to this date once new months are collected
  python src/rule2_estimate.py 2026-10-31 2019-01-01   # also start the window earlier (backward test)
"""
import collections
import datetime
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import build_plant_index as bp   # noqa: E402
import build_rule as br          # noqa: E402

COEF = 0.008398               # sold / load-GWh over the nine training quarters 2024 Q1 to 2026 Q1; not refitted
PERCENTILE = 98
RUNNING_ABOVE = 0.20
LOAD_CAP = 1.05
MIN_HOURS_FOR_LEVEL = 200
TRAILING_DAYS = 90
MIN_COUNTED_DAYS = 78
# each stack's 98th percentile of valid hourly flow at 6% oxygen, 1 Nov 2023 to 31 Mar 2026 (bp.stack_scales); fixed
TRAINING_SCALE = {"1": 1376317.377, "2": 1360250.083, "3": 1409806.590, "4": 1404015.849, "5": 2183749.174, "6": 2728775.761}


def features(window_end=None, window_start=None):
    """{quarter: {"days", "counted", "load_gwh", "load_gwh_trailing"}}"""
    if window_end:
        bp.WINDOW_END = datetime.datetime.combine(window_end, datetime.time(23))
    if window_start:                                   # for the backward test on 2019 to 2023 (rules2_backtest.md)
        bp.WINDOW_START = datetime.datetime.combine(window_start, datetime.time(0))
    by, _ = bp.load()
    hours = [bp.WINDOW_START + i * bp.H for i in range(int((bp.WINDOW_END - bp.WINDOW_START) / bp.H) + 1)]
    cells = bp.classify(by, hours)
    scales = bp.stack_scales(cells)
    for s in scales:                                   # the frozen scales, if filled in, replace the recomputed ones
        if TRAINING_SCALE[s.split(":")[1]]:
            scales[s] = TRAINING_SCALE[s.split(":")[1]]
    bp.classify_runs(cells, hours, scales)
    stacks = sorted(cells)
    mw = {s: bp.STACK_UNIT_MW[s.split(":")[1]] for s in stacks}
    base = {s: {t: bp.contrib(cells[s][t], "outage_zero") for t in hours} for s in stacks}
    usable = {t: all(base[s][t] is not None for s in stacks) for t in hours}

    level_q, level_t = {}, {}
    for s in stacks:
        run = [(t, base[s][t]) for t in hours if base[s][t] is not None and base[s][t] > RUNNING_ABOVE * scales[s]]
        per_q = collections.defaultdict(list)
        for t, v in run:
            per_q[br.qname(t.date())].append(v)
        last = scales[s]
        for q in sorted({br.qname(t.date()) for t in hours}):
            if len(per_q[q]) >= MIN_HOURS_FOR_LEVEL:
                last = bp.percentile(per_q[q], PERCENTILE)
            level_q[(s, q)] = last
        # trailing level: running hours in the 90 days up to and including each day (no later readings)
        per_d = collections.defaultdict(list)
        for t, v in run:
            per_d[t.date()].append(v)
        d, last = bp.WINDOW_START.date(), scales[s]
        while d <= bp.WINDOW_END.date():
            vals = [v for k in range(TRAILING_DAYS) for v in per_d.get(d - datetime.timedelta(days=k), ())]
            if len(vals) >= MIN_HOURS_FOR_LEVEL:
                last = bp.percentile(vals, PERCENTILE)
            level_t[(s, d)] = last
            d += datetime.timedelta(days=1)

    out = {}
    for key, lev in (("load_gwh", lambda s, t: level_q[(s, br.qname(t.date()))]), ("load_gwh_trailing", lambda s, t: level_t[(s, t.date())])):
        day = collections.defaultdict(list)
        for t in hours:
            if usable[t]:
                day[t.date()].append(sum(mw[s] * min(base[s][t] / lev(s, t), LOAD_CAP) for s in stacks) / 1000.0)
        acc = collections.defaultdict(list)
        daily = collections.defaultdict(dict)              # counted days only; for the impaired-quarter checks
        for d, v in day.items():
            if len(v) >= bp.MIN_VALID_HOURS:
                acc[br.qname(d)].append(sum(v) / len(v) * 24)
                daily[br.qname(d)][d] = sum(v) / len(v) * 24
        for q, v in acc.items():
            o = out.setdefault(q, {"days": br.quarter_days(q)})
            o[key + "_daily"] = daily[q]
            o["counted"] = len(v)
            o[key] = sum(v) / len(v) * br.quarter_days(q)
    return out, {s.split(":")[1]: scales[s] for s in stacks}


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    end = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else None
    start = datetime.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else None
    f, scales = features(end, start)
    print("training scales:", {k: round(v, 1) for k, v in scales.items()})
    print(f"{'quarter':8s} {'counted':>9s} {'load-GWh':>9s} {'estimate':>9s} {'trailing-90 check':>18s}")
    for q in sorted(f):
        d = f[q]
        ok = d["counted"] >= MIN_COUNTED_DAYS
        print(f"{q:8s} {d['counted']:>3d} of {d['days']:<3d} {d['load_gwh']:9.1f} "
              + (f"{COEF * d['load_gwh']:9.2f} {COEF * d['load_gwh_trailing']:18.2f}" if ok else "   not estimable (fewer than 78 counted days)"))


if __name__ == "__main__":
    main()

#!/usr/bin/env python
"""EXPLORATORY, after the hold-out was opened (Phase 6). Not a test: 2026 Q2 and Q3 have been seen.

Tries a short, fixed list of other ways to turn the same stack readings into an estimate of Huaneng's
coal-fired electricity sold in Gansu, to see which of the suspected causes of the Phase 6 misses matter.
Every variant is fitted on the nine training quarters only (2024 Q1 to 2026 Q1) and its back-test error is
leave-one-out, exactly as in Phase 5. The hold-out error is shown beside it, with the coefficient(s) from
the nine training quarters. The frozen rule in rules.md is not changed.

Variants (the suspected cause each one addresses):
  frozen_rule            sold = a x index-days                                   (the rule in rules.md)
  two_unit_sizes         sold = a x index-days of 330 MW stacks + b x index-days of 600 MW stacks   (unit mix)
  load_per_stack         each stack's flow divided by its own full-load level in that quarter (98th percentile),
                         times the unit's MW; sold = a x GWh at full-load level                  (meter level changes)
  running_hours          MW of each stack x hours it was running, flow size ignored; sold = a x GWh at full-load level
                         (meter level changes, the blunt version)
  heating_split          one coefficient for Q1 and Q4 (heat supplied), another for Q2 and Q3   (heat supply)
  dry_standard_basis     flow also corrected for temperature and moisture         (measurement basis)
  rolling_coefficient    a = sold / index-days over the previous four quarters    (slow drift of the ratio)
  last_year_x_index      sold a year earlier x index-days / index-days a year earlier   (drift, season)
Simple forecasts with no stack data: same_last_year, growth_carried.

A plant-hour counts only when all six stacks are usable and a day needs 20 such hours, as in Phase 4, so
every variant uses the same days (the dry basis also needs temperature and moisture: 2 fewer days in 2024 Q2). Missing days take the mean of the quarter's counted days, as in rules.md.

  python src/explore_variants.py     # writes data/index/exploratory_variants.csv and exploratory_features.csv
"""
import collections
import csv
import datetime
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import build_plant_index as bp   # noqa: E402
import build_rule as br          # noqa: E402

HOLDOUT = ("2026 Q2", "2026 Q3")
SMALL, LARGE = ("1", "2", "3", "4"), ("5", "6")
RUNNING_ABOVE = 0.20          # a stack is "running" when its flow is above this share of its full-load level
LOAD_CAP = 1.05               # a stack's load is capped a little above its full-load level
MIN_HOURS_FOR_LEVEL = 200     # running hours needed in a quarter to set that quarter's full-load level


def sold_figures():
    out = {}
    for f in (("data", "company", "huaneng_gansu_coal_quarterly.csv"), ("data", "company", "holdout", "huaneng_gansu_coal_holdout.csv")):
        for r in csv.DictReader(open(os.path.join(ROOT, *f), encoding="utf-8-sig")):
            out[r["quarter"]] = float(r["electricity_sold_100m_kwh"])
    return out


def quarter_feature(hourly, hours):
    """hourly: {t: value or None}. Day = mean of valid hours x 24 if 20 or more; quarter = mean of counted days x days."""
    day = collections.defaultdict(list)
    for t in hours:
        if hourly[t] is not None:
            day[t.date()].append(hourly[t])
    acc = collections.defaultdict(list)
    for d, v in day.items():
        if len(v) >= bp.MIN_VALID_HOURS:
            acc[br.qname(d)].append(sum(v) / len(v) * 24)
    return {q: (len(v), sum(v) / len(v) * br.quarter_days(q)) for q, v in acc.items()}


def ratio_fit(xs, ys):
    return sum(ys) / sum(xs)


def two_fit(x1, x2, ys):
    """Least squares for y = a x1 + b x2 with no constant."""
    s11, s22, s12 = sum(a * a for a in x1), sum(b * b for b in x2), sum(a * b for a, b in zip(x1, x2))
    t1, t2 = sum(a * y for a, y in zip(x1, ys)), sum(b * y for b, y in zip(x2, ys))
    det = s11 * s22 - s12 * s12
    return (t1 * s22 - t2 * s12) / det, (t2 * s11 - t1 * s12) / det


def prev_year(q):
    return br.prev_year(q)


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sold = sold_figures()
    by, _ = bp.load()
    hours = [bp.WINDOW_START + i * bp.H for i in range(int((bp.WINDOW_END - bp.WINDOW_START) / bp.H) + 1)]
    cells = bp.classify(by, hours)
    scales = bp.stack_scales(cells)
    bp.classify_runs(cells, hours, scales)
    stacks = sorted(cells)
    no = {s: s.split(":")[1] for s in stacks}
    base = {s: {t: bp.contrib(cells[s][t], "outage_zero") for t in hours} for s in stacks}
    usable = {t: all(base[s][t] is not None for s in stacks) for t in hours}      # the same plant-hours for every variant
    plant_scale = bp.to_index(bp.daily_volumes(cells, hours, "outage_zero"))[0]      # daily volume at index 1

    # each stack's full-load level per quarter: 98th percentile of its running hours in that quarter
    level = {}
    for s in stacks:
        per_q = collections.defaultdict(list)
        for t in hours:
            v = base[s][t]
            if v is not None and v > RUNNING_ABOVE * scales[s]:
                per_q[br.qname(t.date())].append(v)
        last = scales[s]
        for q in sorted({br.qname(t.date()) for t in hours}):
            if len(per_q[q]) >= MIN_HOURS_FOR_LEVEL:
                last = bp.percentile(per_q[q], 98)
            level[(s, q)] = last                       # too few running hours: carry the previous quarter's level

    def plant(fn, which=None):
        out = {}
        for t in hours:
            out[t] = sum(fn(s, t) for s in stacks if which is None or no[s] in which) if usable[t] else None
        return out

    mw = {s: bp.STACK_UNIT_MW[no[s]] for s in stacks}
    flow = lambda s, t: base[s][t] / plant_scale
    load = lambda s, t: mw[s] * min(base[s][t] / level[(s, br.qname(t.date()))], LOAD_CAP) / 1000.0
    running = lambda s, t: mw[s] * (1.0 if base[s][t] > RUNNING_ABOVE * scales[s] else 0.0) / 1000.0

    def dry(s, t):
        v = bp.contrib(cells[s][t], "outage_zero", "standard_dry")
        return None if v is None else v / plant_scale
    dry_hourly = {}
    for t in hours:
        vals = [dry(s, t) for s in stacks]
        dry_hourly[t] = sum(vals) if all(v is not None for v in vals) else None

    F = {"index_days": quarter_feature(plant(flow), hours),
         "small": quarter_feature(plant(flow, SMALL), hours), "large": quarter_feature(plant(flow, LARGE), hours),
         "load": quarter_feature(plant(load), hours), "running": quarter_feature(plant(running), hours),
         "dry": quarter_feature(dry_hourly, hours)}
    train = [q for q in sorted(sold) if q not in HOLDOUT and q in F["index_days"] and F["index_days"][q][0] >= 78
             and F["index_days"][q][1] and q >= "2024 Q1"]
    allq = train + list(HOLDOUT)
    X = {k: {q: v[q][1] for q in allq if q in v} for k, v in F.items()}
    print("training quarters:", train)
    print("counted days:", {q: F["index_days"][q][0] for q in allq}, "| dry basis:", {q: F["dry"].get(q, (0,))[0] for q in allq})

    est = collections.OrderedDict()      # variant -> {quarter: estimate}; training quarters leave-one-out
    coefs = {}

    def one(name, key):
        est[name] = {}
        for q in allq:
            fit = [p for p in train if p != q]
            est[name][q] = ratio_fit([X[key][p] for p in fit], [sold[p] for p in fit]) * X[key][q]
        coefs[name] = f"a = {ratio_fit([X[key][p] for p in train], [sold[p] for p in train]):.4f}"

    one("frozen_rule", "index_days")
    est["two_unit_sizes"] = {}
    for q in allq:
        fit = [p for p in train if p != q]
        a, b = two_fit([X["small"][p] for p in fit], [X["large"][p] for p in fit], [sold[p] for p in fit])
        est["two_unit_sizes"][q] = a * X["small"][q] + b * X["large"][q]
    a, b = two_fit([X["small"][p] for p in train], [X["large"][p] for p in train], [sold[p] for p in train])
    coefs["two_unit_sizes"] = f"330 MW stacks a = {a:.4f}; 600 MW stacks b = {b:.4f}"
    one("load_per_stack", "load")
    one("running_hours", "running")
    est["heating_split"] = {}
    heat = lambda q: q[-1] in "14"
    for q in allq:
        fit = [p for p in train if p != q and heat(p) == heat(q)]
        est["heating_split"][q] = ratio_fit([X["index_days"][p] for p in fit], [sold[p] for p in fit]) * X["index_days"][q]
    coefs["heating_split"] = "; ".join(
        f"{lab} a = {ratio_fit([X['index_days'][p] for p in train if heat(p) == h], [sold[p] for p in train if heat(p) == h]):.4f}"
        for lab, h in (("Q1 and Q4", True), ("Q2 and Q3", False)))
    one("dry_standard_basis", "dry")
    est["rolling_coefficient"], est["last_year_x_index"], est["same_last_year"], est["growth_carried"] = {}, {}, {}, {}
    for q in allq:
        prev4, p = [], q
        for _ in range(4):
            p = br.prev_quarter(p)
            prev4.append(p)
        if all(p in X["index_days"] and p in sold for p in prev4):
            est["rolling_coefficient"][q] = ratio_fit([X["index_days"][p] for p in prev4], [sold[p] for p in prev4]) * X["index_days"][q]
        py = prev_year(q)
        if py in X["index_days"]:
            est["last_year_x_index"][q] = sold[py] * X["index_days"][q] / X["index_days"][py]
        if py in sold:
            est["same_last_year"][q] = sold[py]
            pq = br.prev_quarter(q)
            if prev_year(pq) in sold:
                est["growth_carried"][q] = sold[py] * sold[pq] / sold[prev_year(pq)]
    for k in ("rolling_coefficient", "last_year_x_index", "same_last_year", "growth_carried"):
        coefs[k] = "no fitted coefficient"

    last5 = train[-5:]
    rows = []
    print(f"\n{'variant':22s} {'back-test (n)':>12s} {'worst':>6s} {'last 5q':>8s} {'2026 Q2':>8s} {'2026 Q3':>8s} {'hold-out mean':>13s}   coefficients")
    for name, e in est.items():
        err = {q: 100 * (e[q] / sold[q] - 1) for q in e}
        tq = [q for q in train if q in err]
        mae = sum(abs(err[q]) for q in tq) / len(tq)
        m5 = sum(abs(err[q]) for q in last5 if q in err) / len([q for q in last5 if q in err])
        hm = sum(abs(err[q]) for q in HOLDOUT) / 2
        print(f"{name:22s} {mae:9.1f}% ({len(tq)}) {max(abs(err[q]) for q in tq):5.1f}% {m5:7.1f}% {err['2026 Q2']:+7.1f}% {err['2026 Q3']:+7.1f}% {hm:12.1f}%   {coefs[name]}")
        rows.append([name, len(tq), f"{mae:.1f}", f"{max(abs(err[q]) for q in tq):.1f}", f"{m5:.1f}",
                     f"{e['2026 Q2']:.2f}", f"{err['2026 Q2']:.1f}", f"{e['2026 Q3']:.2f}", f"{err['2026 Q3']:.1f}", f"{hm:.1f}", coefs[name],
                     " ".join(f"{q}:{err[q]:+.1f}" for q in tq)])
    bp.OUT = os.path.join(ROOT, "data", "index")
    print("\nwrote", bp.write("exploratory_variants.csv",
                              ["variant", "training_quarters", "backtest_mean_abs_error_pct", "backtest_worst_pct", "last_5_quarters_pct",
                               "est_2026Q2", "error_2026Q2_pct", "est_2026Q3", "error_2026Q3_pct", "holdout_mean_abs_error_pct",
                               "coefficients_from_training", "backtest_errors_by_quarter"], rows))
    frows = [[q, "hold-out" if q in HOLDOUT else "training", sold[q], F["index_days"][q][0]] + [f"{X[k][q]:.3f}" for k in F]
             + [f"{sold[q] / X[k][q]:.4f}" for k in ("index_days", "load", "running")]
             + [f"{100 * X['large'][q] / (X['small'][q] + X['large'][q]):.1f}"]
             + [f"{level[(s, q)] / scales[s]:.3f}" for s in stacks] for q in allq]
    print("wrote", bp.write("exploratory_features.csv",
                            ["quarter", "role", "sold_100m_kwh", "counted_days"] + [f"feature_{k}" for k in F]
                            + ["sold_per_index_day", "sold_per_load_GWh", "sold_per_running_GWh", "share_of_gas_from_600MW_stacks_pct"]
                            + [f"full_load_level_stack_{no[s]}_vs_training" for s in stacks], frows))
    print()
    for r in frows:
        print(" ", r[0], "sold/index", r[10], "sold/load", r[11], "sold/running", r[12], "600MW share", r[13] + "%", "levels", r[14:])


if __name__ == "__main__":
    main()

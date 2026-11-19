#!/usr/bin/env python
"""Phase 5: quarterly index for Huaneng in Gansu and a back-test of candidate rules on TRAINING quarters only.

Huaneng's coal capacity in Gansu is one plant (Pingliang), so the "company index" for Gansu is the plant index.
The target is Huaneng's coal-fired electricity sold in Gansu (100 million kWh) from
data/company/huaneng_gansu_coal_quarterly.csv, which holds training quarters only. Hold-out quarters
(2026 Q2 and Q3) get an index value here, from stack readings, but no company figure is loaded for them.

Quarter activity = mean daily index over the days that count x days in the quarter ("index-days").
Nothing is filled in: a quarter's missing days simply take the mean of its counted days.

Candidate rules, each tested by leaving out the quarter being estimated (or, for the growth rule, using only
earlier quarters):
  ratio        sold = a x index-days                                  (a fitted without the tested quarter)
  line         sold = a + b x index-days                              (fitted without the tested quarter)
  growth       sold = sold one year earlier x (index-days / index-days one year earlier)
Simple forecasts that use no stack data:
  same_last_year      the same quarter one year earlier
  growth_carried      the same quarter one year earlier x last quarter's year-on-year growth

Two stack sets: all six, and stacks 1, 2 and 5 only (leaving out 3, 4 and 6, whose meters change level, A63).

  python src/build_rule.py     # writes data/index/company_index_monthly.csv, company_index_quarterly.csv,
                               #        phase5_backtest.csv
"""
import calendar
import collections
import csv
import datetime
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import build_plant_index as bp  # noqa: E402

HOLDOUT = {"2026 Q2", "2026 Q3"}
SETS = {"all_six_stacks": ("1", "2", "3", "4", "5", "6"), "stacks_1_2_5": ("1", "2", "5")}
VERSIONS = ("outage_zero", "as_written")


def qname(d):
    return f"{d.year} Q{(d.month - 1) // 3 + 1}"


def quarter_days(q):
    y, k = int(q[:4]), int(q[-1])
    return sum(calendar.monthrange(y, m)[1] for m in range(3 * k - 2, 3 * k + 1))


def indices():
    """{(set, version): {date: index or None}} from the Phase 4 code, unchanged."""
    by, _ = bp.load()
    hours = [bp.WINDOW_START + i * bp.H for i in range(int((bp.WINDOW_END - bp.WINDOW_START) / bp.H) + 1)]
    cells = bp.classify(by, hours)
    bp.classify_runs(cells, hours, bp.stack_scales(cells))
    out = {}
    for name, stacks in SETS.items():
        sub = {s: c for s, c in cells.items() if s.split(":")[1] in stacks}
        for v in VERSIONS:
            _, idx = bp.to_index(bp.daily_volumes(sub, hours, v))
            out[(name, v)] = {d: x[2] for d, x in idx.items()}
    return out


def by_period(daily, key):
    acc = collections.OrderedDict()
    for d in sorted(daily):
        a = acc.setdefault(key(d), [0, 0, 0.0])
        a[0] += 1
        if daily[d] is not None:
            a[1] += 1
            a[2] += daily[d]
    return acc


def fit_line(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return my - b * mx, b


def prev_year(q):
    return f"{int(q[:4]) - 1} {q[5:]}"


def prev_quarter(q):
    y, k = int(q[:4]), int(q[-1])
    return f"{y} Q{k - 1}" if k > 1 else f"{y - 1} Q4"


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sold = {}
    for r in csv.DictReader(open(os.path.join(ROOT, "data", "company", "huaneng_gansu_coal_quarterly.csv"), encoding="utf-8-sig")):
        if r["quarter"] in HOLDOUT:
            raise SystemExit("a hold-out quarter is in the company file; stop")
        sold[r["quarter"]] = float(r["electricity_sold_100m_kwh"])
    idx = indices()

    # ---- monthly company index with month-on-month change
    rows = []
    for (name, v), daily in idx.items():
        prev = None
        for m, (days, valid, tot) in by_period(daily, lambda d: d.strftime("%Y-%m")).items():
            val = tot / valid if valid else None
            sparse = valid / days < bp.SPARSE_BELOW
            mom = (val / prev - 1) if (val is not None and prev) else None
            rows.append(["Huaneng Power International 华能国际", "Gansu 甘肃", name, v, m, days, valid,
                         "sparse" if sparse else "", bp.fmt(val), "" if mom is None else f"{100 * mom:.1f}"])
            prev = val
    bp.OUT = os.path.join(ROOT, "data", "index")
    print("wrote", bp.write("company_index_monthly.csv",
                            ["company", "province", "stack_set", "version", "month", "days", "valid_days", "sparse",
                             "index", "change_on_previous_month_pct"], rows))

    # ---- quarterly
    quarters = {}
    rows = []
    for (name, v), daily in idx.items():
        for q, (days, valid, tot) in by_period(daily, qname).items():
            full = days == quarter_days(q)
            mean = tot / valid if valid else None
            act = mean * quarter_days(q) if (mean is not None and full) else None
            quarters[(name, v, q)] = {"days": days, "valid": valid, "mean": mean, "activity": act, "full": full}
            rows.append(["Huaneng Power International 华能国际", "Gansu 甘肃", name, v, q, quarter_days(q), days, valid,
                         bp.fmt(mean), bp.fmt(act, 2), "hold-out" if q in HOLDOUT else "training" if q in sold else "",
                         "" if q in HOLDOUT or q not in sold else sold[q]])
    print("wrote", bp.write("company_index_quarterly.csv",
                            ["company", "province", "stack_set", "version", "quarter", "days_in_quarter", "days_in_window",
                             "valid_days", "mean_daily_index", "index_days", "role", "coal_electricity_sold_100m_kwh"], rows))

    # ---- back-test on training quarters
    out = []
    print()
    for (name, v) in idx:
        train = [q for q in sorted(sold) if (name, v, q) in quarters and quarters[(name, v, q)]["activity"] is not None
                 and q not in HOLDOUT]
        x = {q: quarters[(name, v, q)]["activity"] for q in train}
        est = collections.defaultdict(dict)
        for q in train:
            others = [p for p in train if p != q]
            a = sum(sold[p] for p in others) / sum(x[p] for p in others)
            est["ratio"][q] = a * x[q]
            if len(others) >= 3:
                c, b = fit_line([x[p] for p in others], [sold[p] for p in others])
                est["line"][q] = c + b * x[q]
            py = prev_year(q)
            if py in x and py in sold:
                est["growth"][q] = sold[py] * x[q] / x[py]
            if py in sold:
                est["same_last_year"][q] = sold[py]
                pq = prev_quarter(q)
                if pq in sold and prev_year(pq) in sold:
                    est["growth_carried"][q] = sold[py] * sold[pq] / sold[prev_year(pq)]
        print(f"== {name} / {v}: {len(train)} training quarters {train[0]} .. {train[-1]}")
        all_a = sum(sold[p] for p in train) / sum(x[p] for p in train)
        c, b = fit_line([x[p] for p in train], [sold[p] for p in train])
        n = len(train)
        mx, my = sum(x.values()) / n, sum(sold[p] for p in train) / n
        r = (sum((x[p] - mx) * (sold[p] - my) for p in train)
             / (sum((x[p] - mx) ** 2 for p in train) * sum((sold[p] - my) ** 2 for p in train)) ** 0.5)
        print(f"   fitted on all training quarters: ratio a = {all_a:.4f}; line = {c:.2f} + {b:.4f} x index-days; correlation {r:.3f}")
        common = [q for q in train if all(q in est[k] for k in ("ratio", "line", "growth", "same_last_year", "growth_carried"))]
        for k in ("ratio", "line", "growth", "same_last_year", "growth_carried"):
            qs = sorted(est[k])
            ape = [abs(est[k][q] / sold[q] - 1) for q in qs]
            ape_c = [abs(est[k][q] / sold[q] - 1) for q in common]
            print(f"   {k:15s} quarters {len(qs)}  mean abs error {100 * sum(ape) / len(ape):5.1f}%  worst {100 * max(ape):5.1f}%"
                  f"   | on the {len(common)} quarters every method covers: {100 * sum(ape_c) / len(ape_c):5.1f}%")
            for q in qs:
                out.append([name, v, k, q, quarters[(name, v, q)]["valid"], bp.fmt(x[q], 2), sold[q], f"{est[k][q]:.2f}",
                            f"{100 * (est[k][q] / sold[q] - 1):.1f}"])
        # year-on-year direction
        hit = [(q, (x[q] / x[prev_year(q)] - 1), (sold[q] / sold[prev_year(q)] - 1)) for q in train if prev_year(q) in x]
        print("   year-on-year change, index vs sold:", ", ".join(f"{q} {100 * a:+.1f}% vs {100 * s:+.1f}%" for q, a, s in hit))
    print("\nwrote", bp.write("phase5_backtest.csv",
                              ["stack_set", "version", "method", "quarter", "valid_days", "index_days",
                               "sold_100m_kwh", "estimate_100m_kwh", "error_pct"], out))
    print("\nquarter table (all six stacks, outage_zero):")
    for q in sorted({k[2] for k in quarters}):
        d = quarters[("all_six_stacks", "outage_zero", q)]
        print(f"  {q}  days {d['days']:>2}/{quarter_days(q)}  valid {d['valid']:>2}  mean index {bp.fmt(d['mean'], 3)}  "
              f"index-days {bp.fmt(d['activity'], 1):>6}  sold {'(hold-out, not loaded)' if q in HOLDOUT else sold.get(q, '')}")


if __name__ == "__main__":
    main()

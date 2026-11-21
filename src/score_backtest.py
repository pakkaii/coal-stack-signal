#!/usr/bin/env python
"""Backward test of the second rule (rules2_backtest.md), part 2 of 2: read the company figures and score.

Refuses to run unless data/index/rules2_backtest_frozen.csv (part 1, src/backtest_freeze.py) is committed.
Reads the "Coal-fired" row under "Gansu Province" from the 20 releases in
sources/company_filings/huaneng_backtest_unread/ (2018 Q4 to 2023 Q3) by word position (pdfplumber), and
2023 Q4 from data/company/huaneng_gansu_coal_quarterly.csv (read in Phase 5).

Target: coal-fired electricity sold in Gansu in the quarter, 100 million kWh. Releases print billion kWh except
January 2022 and January 2023 (100 million kWh); billion kWh x 10 = 100 million kWh.

Simple forecasts, as rules2_backtest.md fixes them:
  same_last_year   the same quarter a year earlier = this quarter's figure / (1 + its printed year-on-year change)
  growth_carried   same_last_year x (1 + the previous quarter's printed year-on-year change)

  python src/score_backtest.py   # writes data/company/backtest/huaneng_gansu_coal_2018_2023.csv,
                                 #        data/index/rules2_backtest_scores.csv
"""
import csv
import logging
import math
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL_DIR = os.path.join(ROOT, "sources", "company_filings", "huaneng_backtest_unread")
FROZEN = os.path.join(ROOT, "data", "index", "rules2_backtest_frozen.csv")
FIG_OUT = os.path.join(ROOT, "data", "company", "backtest", "huaneng_gansu_coal_2018_2023.csv")
SCORE_OUT = os.path.join(ROOT, "data", "index", "rules2_backtest_scores.csv")
UNSEEN = [f"{y} Q{k}" for y in range(2019, 2023) for k in range(1, 5)][:-1]   # 2019 Q1 .. 2022 Q3

# quarter -> (file, layout). Layouts, from the column headings of each table:
#   gen_sold_q_ytd  power generation (quarter, change, year to date, change) then electricity sold (same four)
#   gen_sold_ytd    first quarter: power generation (year to date, change) then electricity sold (same two)
#   sold_q          first quarter: electricity sold (quarter, change)
#   sold_q_ytd      electricity sold (quarter, change, year to date, change)
RELEASES = {
    "2018 Q4": ("ltn20190118743.pdf", "gen_sold_q_ytd"), "2019 Q1": ("ltn20190416779.pdf", "gen_sold_ytd"),
    "2019 Q2": ("ltn20190716365.pdf", "gen_sold_q_ytd"), "2019 Q3": ("2019101600348.pdf", "gen_sold_q_ytd"),
    "2019 Q4": ("2020011500820.pdf", "gen_sold_q_ytd"), "2020 Q1": ("2020041501231.pdf", "gen_sold_ytd"),
    "2020 Q2": ("2020071401242.pdf", "gen_sold_q_ytd"), "2020 Q3": ("2020101900962.pdf", "gen_sold_q_ytd"),
    "2020 Q4": ("2021011501191.pdf", "gen_sold_q_ytd"), "2021 Q1": ("2021041501238.pdf", "sold_q"),
    "2021 Q2": ("2021071201044.pdf", "sold_q_ytd"), "2021 Q3": ("2021101800813.pdf", "sold_q_ytd"),
    "2021 Q4": ("2022011400879.pdf", "sold_q_ytd"), "2022 Q1": ("2022041401615.pdf", "sold_q"),
    "2022 Q2": ("2022071501440.pdf", "sold_q_ytd"), "2022 Q3": ("2022101700855.pdf", "sold_q_ytd"),
    "2022 Q4": ("2023011600837.pdf", "sold_q_ytd"), "2023 Q1": ("2023041401142.pdf", "sold_q"),
    "2023 Q2": ("2023071401080.pdf", "sold_q_ytd"), "2023 Q3": ("2023101600851.pdf", "sold_q_ytd"),
}
N_NUMBERS = {"gen_sold_q_ytd": 8, "gen_sold_ytd": 4, "sold_q": 2, "sold_q_ytd": 4}
SOLD_AT = {"gen_sold_q_ytd": 4, "gen_sold_ytd": 2, "sold_q": 0, "sold_q_ytd": 0}   # index of the quarter's sold figure
UNIT_100M = {"2021 Q4", "2022 Q4"}                                                  # tables in 100 million kWh


def committed(path):
    rel = os.path.relpath(path, ROOT)
    st = subprocess.run(["git", "status", "--porcelain", "--", rel], cwd=ROOT, capture_output=True, text=True).stdout
    known = subprocess.run(["git", "ls-files", "--", rel], cwd=ROOT, capture_output=True, text=True).stdout
    return bool(known.strip()) and not st.strip()


def num(s):
    s = s.replace(",", "").replace("%", "")
    return float(s)


def doc_text(pdf):
    import pdfplumber
    logging.disable(logging.CRITICAL)
    with pdfplumber.open(pdf) as doc:
        return "\n".join(p.extract_text() or "" for p in doc.pages)


def page_text_and_row(pdf):
    """(full text of the table page, Gansu line, Coal-fired line under it), read by position."""
    import pdfplumber
    logging.disable(logging.CRITICAL)
    with pdfplumber.open(pdf) as doc:
        for page in doc.pages:
            words = page.extract_words(x_tolerance=2, y_tolerance=2)
            for g in (w for w in words if w["text"] == "Gansu" and w["x0"] < 150):
                below = sorted((w for w in words if w["text"].startswith("Coal-fired") and 0 < w["top"] - g["top"] < 40
                                and w["x0"] < 150), key=lambda w: w["top"])
                if not below:
                    continue
                line = lambda top: " ".join(w["text"] for w in sorted((w for w in words if abs(w["top"] - top) < 3),
                                                                     key=lambda w: w["x0"]))
                return page.extract_text() or "", line(g["top"]), line(below[0]["top"])
    raise SystemExit(f"{os.path.basename(pdf)}: no Coal-fired row under Gansu Province found")


def read_releases():
    out = {}
    for q, (f, layout) in RELEASES.items():
        text, gline, cline = page_text_and_row(os.path.join(REL_DIR, f))
        nums = re.findall(r"-?[\d,]+\.\d+%?", cline)
        if len(nums) != N_NUMBERS[layout]:
            raise SystemExit(f"{q} {f}: expected {N_NUMBERS[layout]} numbers on the Coal-fired line, got {cline!r}")
        # the layout must match the numbers: values and percentages alternate
        if any(n.endswith("%") != (i % 2 == 1) for i, n in enumerate(nums)):
            raise SystemExit(f"{q} {f}: values and changes do not alternate: {cline!r}")
        flat = "".join(text.split()).lower()          # pdfplumber sometimes drops spaces in headings
        if layout.startswith("gen") and not ("powergeneration" in flat and "electricitysold" in flat):
            raise SystemExit(f"{q} {f}: expected both power generation and electricity sold headings")
        if layout.startswith("sold") and not ("electricitysold" in flat or "on-gridelectricity" in flat):
            raise SystemExit(f"{q} {f}: expected an electricity sold / on-grid heading")
        # the table's unit is stated in brackets in the sentence that introduces it, e.g. "(in 100 million kWh)"
        doc = "".join(doc_text(os.path.join(REL_DIR, f)).split()).lower()
        units = set(re.findall(r"\(in([^)]*)\)", doc))
        is_100m = any("100million" in u for u in units)
        is_bn = any("billion" in u for u in units)
        if is_100m == is_bn or (q in UNIT_100M) != is_100m:
            raise SystemExit(f"{q} {f}: unit check failed, bracketed units {units}")
        k = SOLD_AT[layout]
        v, yoy = num(nums[k]), num(nums[k + 1])
        if not (1 <= v <= 6 if not is_100m else 10 <= v <= 60):    # Gansu coal sold is 1.5 to 4.5 billion kWh a quarter
            raise SystemExit(f"{q} {f}: value {v} out of the expected range for its unit")
        out[q] = {"quarter": q, "sold_100m_kwh": round(v * (1 if q in UNIT_100M else 10), 3), "yoy_pct": yoy,
                  "printed": nums[k], "unit": "100 million kWh" if q in UNIT_100M else "billion kWh",
                  "layout": layout, "file": f, "coal_line": cline, "gansu_line": gline}
    with open(os.path.join(ROOT, "data", "company", "huaneng_gansu_coal_quarterly.csv"), encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            if r["quarter"] == "2023 Q4":
                out["2023 Q4"] = {"quarter": "2023 Q4", "sold_100m_kwh": float(r["electricity_sold_100m_kwh"]),
                                  "yoy_pct": float(r["yoy_change_pct"]), "printed": r["electricity_sold_100m_kwh"],
                                  "unit": "100 million kWh", "layout": "Phase 5 table", "file": r["source_url"],
                                  "coal_line": "", "gansu_line": ""}
    return out


def prev_q(q):
    y, k = int(q[:4]), int(q[-1])
    return f"{y - 1} Q4" if k == 1 else f"{y} Q{k - 1}"


def pct(a, b):
    return 100 * (a / b - 1)


def corr(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    syy = sum((y - my) ** 2 for y in ys)
    return sxy / math.sqrt(sxx * syy)


def p_at_least(k, n):
    """Chance that a method with no skill (each quarter a coin toss) wins k or more of n."""
    return sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n


def verdict(wins, n):
    if n == 0:
        return "no clean quarters"
    if wins >= 0.75 * n:
        return "supported"
    if wins < 0.5 * n:
        return "not supported"
    return "between: neither supported nor rejected"


def summary(name, rows, est_key):
    rows = [r for r in rows if r.get(est_key) is not None]
    n = len(rows)
    if not n:
        print(f"\n{name}: no quarters")
        return {}
    # a win: beats both simple forecasts AND misses by under 10% (rules2.md: a miss of 10% or more is a loss)
    wins = sum(r[est_key + "_win"] for r in rows)
    beat = sum(r[est_key + "_beats_both"] for r in rows)
    mae = lambda k: sum(abs(r[k]) for r in rows) / n
    bias = sum(r[est_key + "_err"] for r in rows) / n
    big = sum(abs(r[est_key + "_err"]) >= 10 for r in rows)
    yy = [r for r in rows if r.get(est_key + "_yoy") is not None]
    same_dir = sum((r[est_key + "_yoy"] > 0) == (r["yoy_pct"] > 0) for r in yy)
    c = corr([r[est_key + "_yoy"] for r in yy], [r["yoy_pct"] for r in yy]) if len(yy) > 2 else float("nan")
    lvl = corr([r[est_key] for r in rows], [r["actual"] for r in rows])
    s = {"set": name, "quarters": n, "wins_beat_both": wins, "share": wins / n, "chance_p": p_at_least(wins, n),
         "verdict": verdict(wins, n), "beats_both_ignoring_10pct_rule": beat, "mae_rule": mae(est_key + "_err"),
         "mae_same_last_year": mae("same_last_year_err"), "mae_growth_carried": mae("growth_carried_err"),
         "bias_rule": bias, "misses_10pct_or_more": big, "yoy_same_direction": f"{same_dir} of {len(yy)}",
         "yoy_correlation": c, "level_correlation": lvl}
    print(f"\n{name} ({n} quarters)")
    print(f"  wins (beats both simple forecasts and misses by under 10%): {wins} of {n} ({100 * wins / n:.0f}%); chance of "
          f"this many or more with no skill: {100 * s['chance_p']:.1f}%  ->  {s['verdict']}")
    print(f"  beats both, ignoring the 10% rule: {beat} of {n}")
    print(f"  mean absolute error: rule {s['mae_rule']:.1f}%, same quarter last year {s['mae_same_last_year']:.1f}%, "
          f"last year x last quarter's growth {s['mae_growth_carried']:.1f}%")
    print(f"  mean error with sign (bias): {bias:+.1f}%;  misses of 10% or more: {big}")
    print(f"  year-on-year direction right (rule's estimate against its own a year earlier): {s['yoy_same_direction']};  correlation of year-on-year changes: {c:.2f};"
          f"  correlation of levels: {lvl:.2f}")
    return s


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if not committed(FROZEN):
        raise SystemExit("data/index/rules2_backtest_frozen.csv is not committed: run src/backtest_freeze.py and commit first")
    figs = read_releases()
    os.makedirs(os.path.dirname(FIG_OUT), exist_ok=True)
    with open(FIG_OUT, "w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["company", "province", "measure", "quarter", "electricity_sold_100m_kwh", "yoy_change_pct",
                    "printed_value", "printed_unit", "table_layout", "source", "coal_fired_line_as_read"])
        for q in sorted(figs):
            f = figs[q]
            w.writerow(["Huaneng Power International 华能国际", "Gansu 甘肃", "coal-fired electricity sold", q,
                        f["sold_100m_kwh"], f["yoy_pct"], f["printed"], f["unit"], f["layout"], f["file"], f["coal_line"]])

    frozen = {r["quarter"]: r for r in csv.DictReader(open(FROZEN, encoding="utf-8"))}
    rows = []
    print(f"{'quarter':8s} {'actual':>7s} {'yoy':>7s} {'rule':>7s} {'err':>6s} {'trail':>7s} {'err':>6s} "
          f"{'lastyr':>7s} {'err':>6s} {'growth':>7s} {'err':>6s}  win  as-of")
    for q in sorted(frozen):
        fr, f = frozen[q], figs[q]
        actual, yoy = f["sold_100m_kwh"], f["yoy_pct"]
        last = actual / (1 + yoy / 100)
        growth = last * (1 + figs[prev_q(q)]["yoy_pct"] / 100)
        r = {"quarter": q, "status": fr["status"], "actual": actual, "yoy_pct": yoy, "same_last_year": last,
             "growth_carried": growth, "same_last_year_err": pct(last, actual), "growth_carried_err": pct(growth, actual),
             "unseen": q in UNSEEN}
        # rule estimates: headline, side check, and as-of (clean as of the cutoff only)
        cands = {"rule": fr["estimate"], "trailing": fr["trailing90_estimate"],
                 "asof": fr["as_of_estimate"] if fr["as_of_status"] == "clean" else ""}
        for k, v in cands.items():
            if v and fr["status"] == "clean":
                e = float(v)
                r[k] = e
                r[k + "_err"] = pct(e, actual)
                r[k + "_beats_both"] = abs(r[k + "_err"]) < abs(r["same_last_year_err"]) and abs(r[k + "_err"]) < abs(r["growth_carried_err"])
                r[k + "_win"] = r[k + "_beats_both"] and abs(r[k + "_err"]) < 10
            else:
                r[k] = None
        rows.append(r)
    # the rule's own year-on-year change: its estimate against its estimate a year earlier (2020 Q1 onward)
    by = {r["quarter"]: r for r in rows}
    for r in rows:
        y, k = int(r["quarter"][:4]), r["quarter"][-2:]
        p = by.get(f"{y - 1} {k}")
        for key in ("rule", "trailing", "asof"):
            r[key + "_yoy"] = pct(r[key], p[key]) if p and r.get(key) is not None and p.get(key) is not None else None
    for r in rows:
        f = lambda k: f"{r[k]:7.2f}" if r.get(k) is not None else "      -"
        e = lambda k: f"{r[k + '_err']:+6.1f}" if r.get(k) is not None else "     -"
        print(f"{r['quarter']:8s} {r['actual']:7.2f} {r['yoy_pct']:+6.1f}% {f('rule')} {e('rule')} {f('trailing')} {e('trailing')} "
              f"{r['same_last_year']:7.2f} {r['same_last_year_err']:+6.1f} {r['growth_carried']:7.2f} {r['growth_carried_err']:+6.1f}  "
              f"{'YES' if r.get('rule_win') else 'no ':3s}  " + (f"{r['asof']:.2f} ({r['asof_err']:+.1f}%)" if r.get("asof") is not None else "-"))

    sums = [summary("Headline: calendar-quarter rule, all clean quarters 2019 Q1 to 2023 Q4", rows, "rule"),
            summary("Side check: trailing 90-day level", rows, "trailing"),
            summary("Headline rule, the 15 quarters never read before (2019 Q1 to 2022 Q3)", [r for r in rows if r["unseen"]], "rule"),
            summary("As of the day before the release (quarters clean by then)", rows, "asof")]

    with open(SCORE_OUT, "w", encoding="utf-8", newline="") as fh:
        cols = ["quarter", "status", "actual", "yoy_pct", "rule", "rule_err", "rule_beats_both", "rule_win", "rule_yoy", "trailing",
                "trailing_err", "trailing_beats_both", "trailing_win", "asof", "asof_err", "asof_beats_both", "asof_win", "same_last_year",
                "same_last_year_err", "growth_carried", "growth_carried_err", "unseen"]
        w = csv.writer(fh)
        w.writerow(cols)
        for r in rows:
            w.writerow([("" if r.get(c) is None else (f"{r[c]:.3f}" if isinstance(r[c], float) else r[c])) for c in cols])
        w.writerow([])
        keys = [k for k in sums[0]]
        w.writerow(keys)
        for s in sums:
            if s:
                w.writerow([f"{s[k]:.4f}" if isinstance(s[k], float) else s[k] for k in keys])
    print("\nwrote", os.path.relpath(FIG_OUT, ROOT), "and", os.path.relpath(SCORE_OUT, ROOT))


if __name__ == "__main__":
    main()

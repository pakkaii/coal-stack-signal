#!/usr/bin/env python
"""Phase 6: chart the hold-out test. One panel per held-out quarter: the three forecasts as bars, the
published figure as a vertical line, each bar labelled with its value and error.

  python src/chart_holdout.py            # reads data/index/phase6_holdout_test.csv, writes charts/phase6_holdout_test.png
"""
import csv
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#b9b8b2"
METHODS = [("index_rule", "Index rule (stack readings)", BLUE),
           ("same_quarter_last_year", "Same quarter last year", GRAY),
           ("last_year_x_last_quarter_growth", "Last year × last quarter's growth", GRAY)]


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    rows = list(csv.DictReader(open(os.path.join(ROOT, "data", "index", "phase6_holdout_test.csv"), encoding="utf-8-sig")))
    quarters = sorted({r["quarter"] for r in rows})
    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.2), dpi=160, sharex=True, gridspec_kw={"wspace": 0.08})
    fig.patch.set_facecolor(SURFACE)
    for ax, q in zip(axes, quarters):
        d = {r["method"]: r for r in rows if r["quarter"] == q}
        actual = float(d["index_rule"]["published_100m_kwh"])
        for i, (key, label, color) in enumerate(METHODS):
            v, e = float(d[key]["estimate_100m_kwh"]), float(d[key]["error_pct"])
            ax.barh(i, v, height=0.5, color=color, zorder=2)
            ax.text(0.4, i, label, va="center", ha="left", fontsize=9, color="#ffffff" if color == BLUE else INK, zorder=4)
            ax.text(max(v, actual) + 0.7, i, f"{v:.2f}   {e:+.1f}%", va="center", ha="left", fontsize=9.5, color=INK,
                    fontweight="bold" if key == "index_rule" else "normal")
        ax.axvline(actual, color=INK, linewidth=1.6, zorder=3)
        ax.text(actual + 0.7, -0.62, f"published {actual:.2f}", ha="left", va="bottom", fontsize=9, color=INK)
        ax.set_ylim(2.5, -0.95)
        ax.set_xlim(0, 37)
        ax.set_yticks([])
        ax.set_facecolor(SURFACE)
        ax.grid(True, axis="x", color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
        ax.text(0, 1.03, q + ("  ·  estimate flagged as impaired (10 days missing)" if q == "2026 Q3" else ""),
                transform=ax.transAxes, fontsize=10, color=INK2)
        ax.set_xlabel("Coal-fired electricity sold in Gansu, 100 million kWh", fontsize=9, color=INK2)
    fig.suptitle("Huaneng in Gansu 甘肃: the hold-out test. The index lost in Q2 and won in Q3", x=0.03, ha="left",
                 fontsize=12, color=INK, fontweight="bold")
    fig.text(0.03, 0.015, "Estimates were frozen in rules.md before the published figures were opened. Percentages are errors against "
             "the published figure.\nSources: Gansu public monitoring platform; Huaneng electricity-sold releases of 15 July and "
             "14 October 2026 (hkexnews.hk).", fontsize=8.5, color=INK2, va="bottom")
    fig.subplots_adjust(left=0.03, right=0.985, top=0.82, bottom=0.26)
    out = os.path.join(ROOT, "charts", "phase6_holdout_test.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()

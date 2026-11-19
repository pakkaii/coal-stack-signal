#!/usr/bin/env python
"""Phase 5: chart the back-test of the proposed rule on training quarters (no hold-out figure is read).

Left: each training quarter's index-days against Huaneng's coal-fired electricity sold in Gansu, with the
rule's line through the origin. Right: published figure and the leave-one-out estimate, quarter by quarter.

  python src/chart_rule.py            # writes charts/phase5_rule_backtest.png
"""
import csv
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#8d8c86"


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    rows = [r for r in csv.DictReader(open(os.path.join(ROOT, "data", "index", "phase5_backtest.csv"), encoding="utf-8-sig"))
            if r["stack_set"] == "all_six_stacks" and r["version"] == "outage_zero" and r["method"] == "ratio"]
    q = [r["quarter"] for r in rows]
    x = [float(r["index_days"]) for r in rows]
    y = [float(r["sold_100m_kwh"]) for r in rows]
    est = [float(r["estimate_100m_kwh"]) for r in rows]
    a = sum(y) / sum(x)

    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 5.2), dpi=160, gridspec_kw={"width_ratios": [1, 1.35], "wspace": 0.2})
    fig.patch.set_facecolor(SURFACE)
    a1.plot([0, 80], [0, 80 * a], color=GRAY, linewidth=1.4, zorder=2)
    a1.plot(x, y, linestyle="none", marker="o", markersize=7, markerfacecolor=BLUE, markeredgecolor=SURFACE,
            markeredgewidth=1.5, zorder=3)
    for qi, xi, yi in zip(q, x, y):
        if qi in ("2024 Q2", "2026 Q1", "2025 Q3"):
            a1.annotate(qi, (xi, yi), textcoords="offset points", xytext=(8, -4), fontsize=8.5, color=INK2)
    a1.text(79, 80 * a + 0.8, f"rule: sold = {a:.4f} × index-days", ha="right", va="bottom", fontsize=8.5, color=INK2)
    a1.set_xlim(0, 80)
    a1.set_ylim(0, 35)
    a1.set_xlabel("Index-days in the quarter (from stack readings)", fontsize=9, color=INK2)
    pos = range(len(q))
    a2.plot(pos, y, color=GRAY, linewidth=1.6, marker="o", markersize=5.5, label="Published by Huaneng", zorder=3)
    a2.plot(pos, est, color=BLUE, linewidth=2, marker="o", markersize=5.5, label="Estimate, quarter left out of the fit", zorder=4)
    a2.set_xticks(list(pos))
    a2.set_xticklabels([s.replace(" ", "\n") for s in q])
    a2.set_ylim(0, 35)
    a2.legend(loc="lower left", frameon=False, fontsize=8.5, labelcolor=INK2)
    for ax, title in ((a1, "Coal-fired electricity sold in Gansu, 100 million kWh"),
                      (a2, "Published against estimated, 100 million kWh")):
        ax.set_facecolor(SURFACE)
        ax.grid(True, axis="y", color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
        ax.text(0, 1.04, title, transform=ax.transAxes, fontsize=9.5, color=INK2)
    fig.suptitle("Huaneng in Gansu 甘肃: the rule on the nine training quarters", x=0.06, ha="left", fontsize=12,
                 color=INK, fontweight="bold")
    fig.text(0.06, 0.015, "Sources: Gansu public monitoring platform (index); Huaneng electricity-sold releases on hkexnews.hk. "
             "Hold-out quarters are not shown or loaded.", fontsize=8.5, color=INK2)
    fig.subplots_adjust(left=0.06, right=0.985, top=0.85, bottom=0.16)
    out = os.path.join(ROOT, "charts", "phase5_rule_backtest.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()

#!/usr/bin/env python
"""Backward test of the second rule: chart the 20 quarters 2019 Q1 to 2023 Q4.

Top: published coal-fired electricity sold in Gansu and the rule's estimate (frozen before the releases were opened).
Bottom: each quarter's error, the rule as bars, the two simple forecasts as markers.

  python src/chart_backtest.py     # reads data/index/rules2_backtest_scores.csv, writes charts/rules2_backtest.png
"""
import csv
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#8f8e88"


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    rows = []
    with open(os.path.join(ROOT, "data", "index", "rules2_backtest_scores.csv"), encoding="utf-8") as f:
        for r in csv.reader(f):
            if not r:
                break
            rows.append(r)
    head, body = rows[0], [dict(zip(rows[0], r)) for r in rows[1:]]
    qs = [r["quarter"] for r in body]
    x = list(range(len(qs)))
    g = lambda k: [float(r[k]) for r in body]
    wins = sum(r["rule_win"] == "True" for r in body)

    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(11, 6.6), dpi=160, sharex=True,
                                 gridspec_kw={"height_ratios": [1.25, 1], "hspace": 0.18})
    fig.patch.set_facecolor(SURFACE)

    a1.plot(x, g("actual"), color=INK, linewidth=2, marker="o", markersize=5, zorder=3)
    a1.plot(x, g("rule"), color=BLUE, linewidth=2, marker="o", markersize=5, zorder=4,
            markeredgecolor=SURFACE, markeredgewidth=1.5)
    a1.text(x[-1] + 0.3, g("actual")[-1] - 1.2, "Published", color=INK, fontsize=9, va="center")
    a1.text(x[-1] + 0.3, g("rule")[-1] + 1.4, "Rule estimate", color=INK, fontsize=9, va="center", fontweight="bold")
    a1.set_ylim(0, 42)
    a1.set_ylabel("100 million kWh", fontsize=9, color=INK2)
    a1.text(0, 1.03, "Coal-fired electricity sold in Gansu per quarter", transform=a1.transAxes, fontsize=10, color=INK2)

    w = 0.36
    a2.bar(x, g("rule_err"), width=w, color=BLUE, zorder=3)
    a2.scatter(x, g("same_last_year_err"), color=GRAY, marker="o", s=30, zorder=4, edgecolors=SURFACE, linewidths=1.2)
    a2.scatter(x, g("growth_carried_err"), color=GRAY, marker="^", s=34, zorder=4, edgecolors=SURFACE, linewidths=1.2)
    a2.axhline(0, color=INK, linewidth=0.9, zorder=2)
    a2.axhspan(-10, 10, color=GRID, alpha=0.45, zorder=1, linewidth=0)
    a2.set_ylim(-60, 100)
    a2.set_ylabel("error, %", fontsize=9, color=INK2)
    a2.text(0, 1.03, "Error against the published figure. Bars: the rule. ● same quarter last year  ▲ last year × last "
            "quarter's growth. Shaded: within 10%", transform=a2.transAxes, fontsize=9, color=INK2)
    for i, r in enumerate(body):
        if r["rule_win"] != "True":
            a2.text(i, -57, "lost", ha="center", fontsize=8, color=INK2)

    for ax in (a1, a2):
        ax.set_facecolor(SURFACE)
        ax.grid(True, axis="y", color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
    a2.set_xticks(x)
    a2.set_xticklabels([q.replace(" ", "\n") for q in qs])
    a1.set_xlim(-0.6, len(qs) + 1.6)

    fig.suptitle(f"Backward test of the second rule on 2019 to 2023: it won {wins} of {len(qs)} quarters "
                 "(beat both simple forecasts, missed by under 10%)", x=0.03, ha="left", fontsize=12, color=INK, fontweight="bold")
    fig.text(0.03, 0.012, "Huaneng Power International, Pingliang 华能平凉 plant. Estimates frozen and committed before the releases "
             "were opened (rules2_backtest.md, ASSUMPTIONS A98).\nSources: Gansu public monitoring platform; Huaneng quarterly "
             "electricity releases, January 2019 to January 2024 (hkexnews.hk).", fontsize=8.5, color=INK2, va="bottom")
    fig.subplots_adjust(left=0.07, right=0.985, top=0.88, bottom=0.16)
    out = os.path.join(ROOT, "charts", "rules2_backtest.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()
